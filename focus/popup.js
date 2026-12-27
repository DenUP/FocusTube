const controls = [...document.querySelectorAll('input')];
const statusLine = document.querySelector('#status');
const group = document.querySelector('fieldset');
const defaults = {enabled:false,shorts:true,home:true,related:true,comments:false};
function refresh() {
  group.disabled = !document.querySelector('#enabled').checked;
  statusLine.textContent = group.disabled ? 'Фильтры выключены. DeArrow работает отдельно.' : 'Поиск и подписки остаются доступны.';
}
document.querySelector('#options').onclick = () => chrome.runtime.openOptionsPage();
document.querySelector('#enabled').disabled = true;
chrome.storage.local.get('focusTube').then(({focusTube}) => {
  const values = {...defaults,...focusTube};
  for (const input of controls) {
    input.checked = values[input.id];
    input.onchange = async () => {
      refresh();
      const prefs = Object.fromEntries(controls.map(el=>[el.id,el.checked]));
      try { await chrome.storage.local.set({focusTube:prefs}); }
      catch { statusLine.textContent = 'Не удалось сохранить настройки.'; }
    };
  }
  document.querySelector('#enabled').disabled = false;
  refresh();
}).catch(()=>statusLine.textContent='Не удалось загрузить настройки.');
