// 앱 진입 모듈을 받기 전부터 원본 SVG와 오류 처리를 제공한다.
;(() => {
  const first = document.querySelector('#site-loader')
  if (!first || typeof first.showModal !== 'function') return

  const template = first.cloneNode(true)
  const labels = JSON.parse(first.dataset.labels)

  const installPaint = (face, signal) => {
    const element = (name) => document.createElementNS(face.namespaceURI, name)
    const original = face.querySelector(':scope > g')
    const silhouette = element('use')
    silhouette.setAttribute('href', `#${original.id}`)
    silhouette.classList.add('entrance-silhouette')
    // WebKit은 SVG 요소에 CSS filter 함수를 적용하지 않으므로, 원본 투명도를 지킨 채
    // 색만 검정으로 바꾸는 SVG 필터로 실루엣을 만든다.
    const inkFilter = element('filter')
    inkFilter.id = 'entrance-ink'
    const toBlack = element('feColorMatrix')
    toBlack.setAttribute('type', 'matrix')
    toBlack.setAttribute('values', '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0')
    inkFilter.append(toBlack)
    face.querySelector('defs').append(inkFilter)
    silhouette.setAttribute('filter', 'url(#entrance-ink)')
    const paint = element('g')
    paint.classList.add('entrance-paint')
    original.replaceWith(silhouette, paint)
    paint.append(original)

    // 검정 실루엣을 제외한 채색 범위를 원본 회전과 Y축 반전 바깥에서 측정한다.
    const ink = original.querySelectorAll('path[style*="fill:#000000"]')
    ink.forEach((path) => (path.style.display = 'none'))
    const bounds = paint.getBBox()
    ink.forEach((path) => path.style.removeProperty('display'))

    const clip = element('clipPath')
    clip.id = 'entrance-waterline'
    clip.setAttribute(
      'transform',
      `translate(${bounds.x} ${bounds.y}) scale(${bounds.width} ${bounds.height})`,
    )
    const surface = element('path')
    clip.append(surface)
    face.querySelector('defs').append(clip)
    paint.setAttribute('clip-path', 'url(#entrance-waterline)')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let shown = 0
    let goal = 0
    let previous = 0
    let finished
    let resolveFinished

    const stop = () => {
      cancelAnimationFrame(frame)
      resolveFinished?.()
      finished = undefined
      resolveFinished = undefined
    }
    signal.addEventListener('abort', stop, { once: true })

    const draw = (fraction, bend) => {
      shown = fraction
      const level = 1 - fraction
      surface.setAttribute(
        'd',
        `M0 ${level} Q0.25 ${level + bend} 0.5 ${level} T1 ${level} V1 H0 Z`,
      )
      paint.style.clipPath = fraction === 1 ? 'none' : ''
      silhouette.style.visibility = fraction === 1 ? 'hidden' : 'visible'
    }
    draw(0, 0)

    const advance = () => {
      const now = performance.now()
      const step = Math.min(80, Math.max(1, now - previous)) / 900
      previous = now
      const remaining = goal - shown
      if (reduced.matches || Math.abs(remaining) <= step) {
        draw(goal, 0)
        stop()
        return
      }
      const next = shown + Math.sign(remaining) * step
      const amplitude = Math.min(0.05, next, 1 - next, Math.abs(goal - next))
      draw(next, amplitude * Math.sin(now / 85))
      frame = requestAnimationFrame(advance)
    }

    return (target) => {
      goal = target
      if (reduced.matches || goal === shown) {
        draw(goal, 0)
        stop()
        return
      }
      if (!finished) {
        previous = performance.now()
        finished = new Promise((resolve) => {
          resolveFinished = resolve
        })
        frame = requestAnimationFrame(advance)
      }
      return finished
    }
  }
  const openEntrance = (dialog, opener) => {
    const savedLocale = document.cookie.match(/(?:^|;\s*)kz\.lang=(ko|en)(?:;|$)/)?.[1]
    dialog.lang = savedLocale ?? (navigator.language.toLowerCase().startsWith('en') ? 'en' : 'ko')
    const copy = labels[dialog.lang]
    const face = dialog.querySelector('.entrance-face svg')
    const count = dialog.querySelector('.entrance-count')
    const meter = dialog.querySelector('.entrance-meter')
    const status = dialog.querySelector('#site-loader-label')
    const button = dialog.querySelector('.entrance-control')
    const listeners = new AbortController()
    const options = { signal: listeners.signal }
    let retry
    let finishTimer
    let painted

    if (opener) dialog.dataset.phase = 'replay'
    dialog.showModal()
    const renderPaint = installPaint(face, listeners.signal)

    const close = () => {
      listeners.abort()
      clearTimeout(finishTimer)
      dialog.close()
      dialog.remove()
      if (opener?.isConnected) opener.focus({ preventScroll: true })
    }
    const leave = () => {
      if (listeners.signal.aborted || dialog.dataset.phase === 'failed') return
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return close()
      dialog.dataset.phase = 'leaving'
      finishTimer = setTimeout(close, 160)
    }
    const showFill = (completed, total, fraction = completed / total) => {
      const value = fraction === 1 ? 100 : Math.min(99.9, Math.round(fraction * 1000) / 10)
      painted = renderPaint(fraction)
      meter.setAttribute('aria-valuenow', String(value))
      meter.setAttribute('aria-valuetext', `${value}% (${completed} / ${total})`)
      count.textContent = `${completed} / ${total}`
    }
    dialog.addEventListener(
      'cancel',
      (event) => {
        event.preventDefault()
        if (opener) close()
      },
      options,
    )

    if (opener) {
      status.textContent = copy.replay
      meter.hidden = true
      button.hidden = false
      button.querySelector('.entrance-symbol').textContent = '×'
      button.querySelector('.entrance-action').textContent = copy.close
      button.addEventListener('click', close, options)
      button.focus({ preventScroll: true })
      finishTimer = setTimeout(async () => {
        await renderPaint(1)
        if (!listeners.signal.aborted) finishTimer = setTimeout(leave, 360)
      }, 160)
    } else {
      meter.setAttribute('aria-label', copy.progress)
      status.textContent = copy.opening
      const failed = (again) => {
        clearTimeout(finishTimer)
        retry = again
        dialog.dataset.phase = 'failed'
        status.textContent = copy.failed
        button.querySelector('.entrance-symbol').textContent = '↻'
        button.querySelector('.entrance-action').textContent = copy.retry
        button.hidden = false
        button.focus({ preventScroll: true })
      }
      button.addEventListener(
        'click',
        () => {
          button.hidden = true
          status.textContent = copy.opening
          dialog.dataset.phase = 'content'
          retry()
        },
        options,
      )
      window.addEventListener(
        'kz:load-progress',
        ({ detail: { completed, total, fraction } }) => {
          showFill(completed, total, fraction)
        },
        options,
      )
      const initial = window.kzSiteData?.progress() ?? {
        completed: 0,
        total: Number(dialog.dataset.total),
      }
      showFill(initial.completed, initial.total, initial.fraction)
      window.addEventListener(
        'error',
        (event) => {
          if (event.target instanceof HTMLScriptElement && event.target.type === 'module') {
            failed(() => location.reload())
          }
        },
        { ...options, capture: true },
      )
      dialog.addEventListener(
        'entrance:content',
        ({ detail }) => {
          if (dialog.dataset.phase !== 'boot') return
          dialog.dataset.phase = 'content'
          status.textContent = detail
        },
        options,
      )
      dialog.addEventListener('entrance:error', ({ detail }) => failed(detail), options)
      dialog.addEventListener(
        'entrance:ready',
        async () => {
          await painted
          if (listeners.signal.aborted || dialog.dataset.phase === 'failed') return
          if (matchMedia('(prefers-reduced-motion: reduce)').matches) return close()
          // 최종 채색이 한 프레임 그려진 뒤 화면을 연다.
          requestAnimationFrame(leave)
        },
        options,
      )
    }
  }

  document.addEventListener('entrance:replay', ({ detail: opener }) => {
    if (document.getElementById('site-loader')) return
    const dialog = template.cloneNode(true)
    document.body.prepend(dialog)
    openEntrance(dialog, opener)
  })
  openEntrance(first)
})()
