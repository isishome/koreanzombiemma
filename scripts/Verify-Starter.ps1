#requires -Version 7.0
[CmdletBinding()]
param([string]$Root = (Split-Path -Parent $PSScriptRoot))

$ErrorActionPreference = 'Stop'
$rootPath = (Resolve-Path -LiteralPath $Root).Path
$problems = [System.Collections.Generic.List[string]]::new()
$required = @(
    'AGENTS.md', 'CLAUDE.md', 'README.md', 'FIRST_STEPS.md',
    'docs/PROJECT.md', 'docs/ARCHITECTURE.md', 'docs/HARNESS.md',
    'docs/tasks/README.md', 'docs/decisions/README.md', '.claude/rules/README.md',
    'prompts/FEATURE.md', 'prompts/PLAN.md', 'prompts/BUGFIX.md',
    'prompts/REVIEW.md', 'prompts/RESUME.md',
    'templates/skills/harness-readiness/SKILL.md'
)
foreach ($relative in $required) {
    if (-not (Test-Path -LiteralPath (Join-Path $rootPath $relative) -PathType Leaf)) {
        $problems.Add("Missing required file: $relative")
    }
}

$claudePath = Join-Path $rootPath 'CLAUDE.md'
if (Test-Path -LiteralPath $claudePath -PathType Leaf) {
    $entry = Get-Content -LiteralPath $claudePath -Raw
    if ($null -eq $entry -or $entry.Trim() -ne '@AGENTS.md') {
        $problems.Add('CLAUDE.md must contain only @AGENTS.md in this starter.')
    }
}

# Only starter-owned documentation trees; never scan application dependencies.
$documents = @(Get-ChildItem -LiteralPath $rootPath -File -Filter '*.md')
foreach ($directory in @('docs', 'prompts', 'templates', '.claude/rules')) {
    $path = Join-Path $rootPath $directory
    if (Test-Path -LiteralPath $path -PathType Container) {
        $documents += @(Get-ChildItem -LiteralPath $path -Recurse -File -Filter '*.md')
    }
}
foreach ($document in $documents) {
    $relative = [System.IO.Path]::GetRelativePath($rootPath, $document.FullName)
    $fence = $null
    $lineNumber = 0
    foreach ($line in (Get-Content -LiteralPath $document.FullName)) {
        $lineNumber++
        if ($line -match '^\s*(`{3,}|~{3,})(.*)$') {
            $marker = $Matches[1]
            $suffix = $Matches[2]
            if ($null -eq $fence) {
                $fence = $marker
            } elseif ($marker[0] -eq $fence[0] -and $marker.Length -ge $fence.Length -and $suffix.Trim() -eq '') {
                $fence = $null
            }
            continue
        }
        if ($null -ne $fence) { continue }
        # Inline links only; reference links and heading anchors are outside this check.
        foreach ($link in [regex]::Matches($line, '\[[^\]]*\]\(([^\s)]+)\)')) {
            $target = $link.Groups[1].Value
            if ($target -match '^(?:[a-zA-Z][a-zA-Z0-9+.-]*:|#|//)') { continue }
            $target = [Uri]::UnescapeDataString(($target -split '[#?]', 2)[0])
            if (-not (Test-Path -LiteralPath (Join-Path $document.DirectoryName $target))) {
                $problems.Add("${relative}:${lineNumber}: missing link target: $target")
            }
        }
    }
    if ($null -ne $fence) { $problems.Add("${relative}: unclosed code fence") }
    if ($document.Name -eq 'SKILL.md') {
        $body = Get-Content -LiteralPath $document.FullName -Raw
        if ($body -notmatch '(?s)\A---\r?\n(.*?)\r?\n---(?:\r?\n|\z)') {
            $problems.Add("${relative}: missing skill frontmatter")
            continue
        }
        $frontmatter = $Matches[1]
        if ($frontmatter -notmatch '(?m)^name: ([a-z0-9]+(?:-[a-z0-9]+)*)\r?$') {
            $problems.Add("${relative}: invalid skill name")
        } elseif ($Matches[1] -ne $document.Directory.Name -or $Matches[1].Length -gt 64) {
            $problems.Add("${relative}: skill name must match directory and be at most 64 characters")
        }
        if ($frontmatter -notmatch '(?m)^description: \S[^\r\n]*\r?$') {
            $problems.Add("${relative}: missing single-line skill description")
        }
    }
}

if ($problems.Count -gt 0) {
    throw ("Starter validation failed:`n" + ($problems -join "`n"))
}
Write-Output "PASS: $($documents.Count) Markdown files checked. Template TODOs are allowed; product readiness is not assessed."
