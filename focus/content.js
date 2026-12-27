(() => {
  const keys = ['shorts', 'home', 'related', 'comments'];
  let prefs = {};
  function render() {
    const root = document.documentElement;
    if (!root) return;
    for (const key of keys) {
      const active = prefs.enabled && prefs[key] && (key !== 'home' || location.pathname === '/');
      root.toggleAttribute('data-ft-' + key, Boolean(active));
    }
  }
  let changed = false;
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes.focusTube) return;
    changed = true;
    prefs = changes.focusTube.newValue || {};
    render();
  });
  chrome.storage.local.get('focusTube').then(result => {
    if (!changed) prefs = result.focusTube || {};
    render();
  });
  for (const event of ['DOMContentLoaded','yt-navigate-finish','yt-page-data-updated','popstate','pageshow'])
    window.addEventListener(event, render, true);
  window.navigation?.addEventListener('currententrychange', render);
})();
