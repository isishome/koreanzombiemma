export const loadingContent = (message: string) => {
  document
    .getElementById('site-loader')
    ?.dispatchEvent(new CustomEvent('entrance:content', { detail: message }))
}

export const finishEntrance = () => {
  const dialog = document.querySelector<HTMLDialogElement>('#site-loader')
  if (!dialog?.open || dialog.dataset.phase === 'replay') return Promise.resolve()
  return new Promise<void>((resolve) => {
    dialog.addEventListener('close', () => resolve(), { once: true })
    dialog.dispatchEvent(new Event('entrance:ready'))
  })
}

export const failEntrance = (retry: () => void) =>
  document
    .getElementById('site-loader')
    ?.dispatchEvent(new CustomEvent('entrance:error', { detail: retry }))
