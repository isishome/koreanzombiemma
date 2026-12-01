export const loadingContent = (message: string) => {
  const loader = document.getElementById('site-loader')
  const label = document.getElementById('site-loader-label')
  if (loader && label) {
    loader.dataset.phase = 'content'
    label.textContent = message
  }
}

export const dismissLoader = () => {
  document.getElementById('site-loader')?.remove()
}
