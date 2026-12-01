#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$sourceRoot = Split-Path -Parent $PSScriptRoot
$verify = Join-Path $PSScriptRoot 'Verify-Starter.ps1'
$fixtureRoot = Join-Path ([System.IO.Path]::GetTempPath()) ('harness-check-' + [guid]::NewGuid().ToString('N'))
$null = New-Item -ItemType Directory -Path $fixtureRoot

try {
    Get-ChildItem -LiteralPath $sourceRoot -File -Filter '*.md' | Copy-Item -Destination $fixtureRoot
    foreach ($directory in @('docs', 'prompts', 'templates', 'scripts', '.claude')) {
        Copy-Item -LiteralPath (Join-Path $sourceRoot $directory) -Destination $fixtureRoot -Recurse
    }
    & $verify -Root $fixtureRoot
    $cases = @(
        @{ Name = 'broken import'; File = 'CLAUDE.md'; Content = '@AGENTS'; Error = 'CLAUDE.md must contain' },
        @{ Name = 'empty import'; File = 'CLAUDE.md'; Content = ''; Error = 'CLAUDE.md must contain' },
        @{ Name = 'missing link'; File = 'README.md'; Content = '[broken](missing-file.md)'; Error = 'missing link target' },
        @{ Name = 'open fence'; File = 'README.md'; Content = '```text'; Error = 'unclosed code fence' },
        @{ Name = 'missing metadata'; File = 'templates/skills/harness-readiness/SKILL.md'; Content = '# No metadata'; Error = 'missing skill frontmatter' }
    )
    foreach ($case in $cases) {
        $path = Join-Path $fixtureRoot $case.File
        $original = [System.IO.File]::ReadAllText($path)
        try {
            [System.IO.File]::WriteAllText($path, $case.Content)
            $detected = $false
            try { & $verify -Root $fixtureRoot | Out-Null }
            catch {
                if ($_.Exception.Message.Contains($case.Error)) { $detected = $true }
                else { throw }
            }
            if (-not $detected) { throw "Did not detect: $($case.Name)" }
            Write-Output "PASS: rejects $($case.Name)"
        } finally {
            [System.IO.File]::WriteAllText($path, $original)
        }
    }
    $requiredFile = Join-Path $fixtureRoot 'AGENTS.md'
    Move-Item -LiteralPath $requiredFile -Destination "$requiredFile.saved"
    $detected = $false
    try { & $verify -Root $fixtureRoot | Out-Null }
    catch {
        if ($_.Exception.Message.Contains('Missing required file: AGENTS.md')) { $detected = $true }
        else { throw }
    }
    if (-not $detected) { throw 'Did not detect missing required file' }
    Write-Output 'PASS: rejects missing required file'
    Move-Item -LiteralPath "$requiredFile.saved" -Destination $requiredFile

    # Examples in fenced blocks and external URLs must not become local-path failures.
    Add-Content -LiteralPath (Join-Path $fixtureRoot 'README.md') -Value @'

```text
[example](not-a-real-file.md)
```
[external](https://example.invalid/never-fetched)
TODO: adoption-specific value
'@
    & $verify -Root $fixtureRoot
    Write-Output 'PASS: accepts examples, external URLs and template TODOs'
} finally {
    $resolvedFixture = [System.IO.Path]::GetFullPath($fixtureRoot)
    $tempParent = [System.IO.Path]::GetFullPath([System.IO.Path]::GetTempPath()).TrimEnd([System.IO.Path]::DirectorySeparatorChar)
    if ((Split-Path -Parent $resolvedFixture) -ne $tempParent -or
        (Split-Path -Leaf $resolvedFixture) -notmatch '^harness-check-[a-f0-9]{32}$') {
        throw "Refusing to clean unexpected fixture path: $resolvedFixture"
    }
    Remove-Item -LiteralPath $resolvedFixture -Recurse -Force
}
