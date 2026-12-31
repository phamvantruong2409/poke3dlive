// Show maintenance immediately, even when the external app dependencies are unavailable.
(() => {
  const cfg = window.PKM_PORTAL_CONFIG || {};
  const local = ['localhost', '127.0.0.1'].includes(location.hostname.toLowerCase());
  let bypass = local;
  try {
    const key = String(cfg.maintenanceAdminKey || '').trim();
    if (key && new URLSearchParams(location.search).get('admin') === key) {
      sessionStorage.setItem('pkm_maint_admin', '1');
      bypass = true;
    }
    bypass ||= sessionStorage.getItem('pkm_maint_admin') === '1';
  } catch {}
  if (!cfg.maintenanceMode || bypass) return;
  document.body.classList.add('is-maintenance');
  document.documentElement.classList.remove('is-boot');
  document.getElementById('viewMaintenance').hidden = false;
  document.getElementById('maintTitle').textContent = cfg.maintenanceTitle;
  document.getElementById('maintDesc').textContent = cfg.maintenanceMessage;
  document.title = 'Web đang bảo trì · Poke3D Live';
  document.getElementById('maintRetry').addEventListener('click', () => {
    const url = new URL(location.href);
    url.searchParams.set('_r', Date.now());
    location.replace(url.toString());
  });
  // The existing version.json watcher reloads this page when maintenance ends.
})();
