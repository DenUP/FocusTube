export function integrate(m) {
  if (m.manifest_version !== 3 || m.action?.default_popup !== 'popup.html' ||
      !m.permissions.includes('storage')) throw Error('Check DeArrow manifest compatibility');
  m.name = m.short_name = m.action.default_title = 'FocusTube';
  m.homepage_url = 'https://github.com/DenUP/FocusTube';
  m.description = 'Учебный режим YouTube и замена заголовков и обложек с помощью DeArrow.';
  m.action.default_popup = 'focus/index.html';
  m.content_scripts.push({
    matches: ['https://www.youtube.com/*'],
    js: ['focus/content.js'], css: ['focus/style.css'], run_at: 'document_start'
  });
  return m;
}
