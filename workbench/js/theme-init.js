(function () {
  'use strict'

  var theme = null
  try {
    var raw = localStorage.getItem('workbench.theme.v1')
    if (raw) {
      var parsed = JSON.parse(raw)
      if (parsed === 'light' || parsed === 'dark') theme = parsed
    }
  } catch (err) {
    theme = null
  }

  if (!theme) {
    theme =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
  }

  document.documentElement.dataset.theme = theme
})()
