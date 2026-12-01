// HTML을 읽는 동안 요청을 시작하고, Vue는 여기서 읽은 응답을 이어받는다.
;(() => {
  const { base, plan: encodedPlan } = document.currentScript.dataset
  const plan = JSON.parse(encodedPlan)
  const names = Object.keys(plan.data)
  const requests = new Map()
  const completed = new Set()
  const failed = new Set()
  const resourceUrl = (path) => new URL(base + path, location.origin).href
  const weights = new Map(Object.entries(plan.data))
  const assets = [...plan.modules, plan.header, plan.scenes, plan.font].filter(Boolean)
  const filesByUrl = new Map(assets.map((asset) => [resourceUrl(asset.path), asset.path]))
  for (const asset of assets) weights.set(asset.path, asset.bytes)
  const heroCandidates = new Map(plan.hero.map((asset) => [resourceUrl(asset.path), asset.bytes]))
  const pixelWidth = innerWidth * devicePixelRatio
  const heroSizes = plan.hero
    .filter((asset) => asset.path.endsWith('.webp'))
    .sort((a, b) => a.width - b.width)
  const candidate = heroSizes.find((asset) => asset.width >= pixelWidth) ?? heroSizes.at(-1)
  weights.set('hero', candidate.bytes)
  // 진입 위치로 이동했을 때 보일 사진의 디코딩과 화면 준비도 완료 조건이다.
  weights.set('first-view', 0)
  let styleFailed = false
  const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
  const bilingual = (value) =>
    isObject(value) && typeof value.ko === 'string' && typeof value.en === 'string'
  const valid = {
    main: (value) =>
      [
        'name',
        'title',
        'address',
        'phone',
        'email',
        'koreanzombie',
        'gymDesc',
        'trainerDesc',
        'programDesc',
        'scheduleDesc',
      ].every((key) => bilingual(value[key])),
    master: (value) => Array.isArray(value.gallery),
    gym: (value) => Array.isArray(value.gallery),
    trainer: (value) => Array.isArray(value.gallery),
    awards: (value) => Array.isArray(value.awards),
    program: (value) => Array.isArray(value.program),
    notice: (value) => Array.isArray(value.notice),
    schedule: (value) => Array.isArray(value.span) && isObject(value.schedule),
    zfn: (value) =>
      typeof value.status === 'string' &&
      (value.status !== 'scheduled' ||
        (bilingual(value.title) &&
          bilingual(value.venue) &&
          typeof value.day === 'string' &&
          Array.isArray(value.ticketLinks))),
  }
  const progress = () => {
    let readyBytes = 0
    let totalBytes = 0
    for (const [key, weight] of weights) {
      totalBytes += weight
      if (completed.has(key)) readyBytes += weight
    }
    const fraction = Math.min(readyBytes / totalBytes, completed.size / weights.size)
    return { completed: completed.size, total: weights.size, fraction }
  }
  const mark = (key) => {
    if (completed.has(key)) return
    completed.add(key)
    window.dispatchEvent(new CustomEvent('kz:load-progress', { detail: progress() }))
  }
  const observe = (entry) => {
    if (entry.responseStatus >= 400 || !entry.responseEnd) return
    const path = filesByUrl.get(entry.name)
    if (path) mark(path)
    const size = heroCandidates.get(entry.name)
    if (size && !completed.has('hero')) {
      weights.set('hero', size)
      mark('hero')
    }
  }
  let observer
  if (
    typeof PerformanceObserver !== 'undefined' &&
    PerformanceObserver.supportedEntryTypes.includes('resource')
  ) {
    observer = new PerformanceObserver((list) => list.getEntries().forEach(observe))
    observer.observe({ type: 'resource', buffered: true })
  }
  window.addEventListener(
    'error',
    (event) => {
      if (
        event.target instanceof HTMLLinkElement &&
        event.target.hasAttribute('data-entry-style')
      ) {
        styleFailed = true
        document
          .getElementById('site-loader')
          ?.dispatchEvent(new CustomEvent('entrance:error', { detail: () => location.reload() }))
      }
    },
    true,
  )
  const waitForStyles = async () => {
    if (document.readyState !== 'complete') {
      await new Promise((resolve) => window.addEventListener('load', resolve, { once: true }))
    }
    if (styleFailed) throw new Error('첫 화면 스타일을 읽지 못했습니다.')
    for (const link of document.querySelectorAll('link[data-entry-style]')) {
      if (!link.sheet) {
        await new Promise((resolve, reject) => {
          link.addEventListener('load', resolve, { once: true })
          link.addEventListener('error', reject, { once: true })
        })
      }
    }
  }
  const decode = async (image, key) => {
    if (!image) throw new Error(key)
    await image.decode()
    mark(key)
  }
  const prepareShell = async () => {
    await waitForStyles()
    // Vue와 경로 컴포넌트가 마운트되고 스타일이 적용된 시점이다.
    plan.modules.forEach((file) => mark(file.path))
    const scenes = new Image()
    scenes.src = resourceUrl(plan.scenes.path)
    await Promise.all([
      decode(document.querySelector('.hero-frame img'), 'hero'),
      decode(document.querySelector('.site-title img'), plan.header.path),
      decode(scenes, plan.scenes.path),
      document.fonts.load('800 16px "Barlow Condensed"', 'MMA').then((faces) => {
        if (!plan.font) return
        if (!faces.length || faces.some((face) => face.status !== 'loaded')) {
          throw new Error('첫 화면 글꼴을 읽지 못했습니다.')
        }
        mark(plan.font.path)
      }),
    ])
  }
  const read = async (name) => {
    const response = await fetch(`${base}data/${name}.json`)
    if (!response.ok) throw new Error(`${name}.json: HTTP ${response.status}`)
    const data = await response.json()
    if (!isObject(data) || !valid[name](data)) throw new Error(`${name}.json`)
    mark(name)
    return [name, data]
  }
  const start = (name) => {
    const request = read(name)
    requests.set(name, request)
    // Vue가 시작되기 전에 실패한 요청도 이후의 재시도에 전달한다.
    request.catch(() => failed.add(name))
  }
  window.kzSiteData = {
    progress,
    prepareShell,
    finishView: () => {
      mark('first-view')
      observer?.disconnect()
    },
    readAll: async () => Object.fromEntries(await Promise.all(requests.values())),
    retryFailed: () => {
      const missing = [...failed]
      failed.clear()
      missing.forEach(start)
    },
  }
  names.forEach(start)
})()
