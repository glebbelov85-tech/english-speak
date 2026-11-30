// Мостик к проверке ключа + плашка "пробный период" поверх приложения
const { contextBridge, ipcRenderer } = require('electron');
const api = {
  status: () => ipcRenderer.invoke('lic:status'),
  activate: k => ipcRenderer.invoke('lic:activate', k),
  buy: () => ipcRenderer.invoke('lic:buy')
};
contextBridge.exposeInMainWorld('esLicense', api);

function plural(n) { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? 'день' : (m >= 2 && m <= 4 && (h < 12 || h > 14) ? 'дня' : 'дней'); }
window.addEventListener('DOMContentLoaded', async () => {
  if (location.protocol !== 'app:') return;
  const st = await api.status(); if (st.pro || !st.trial) return;
  const css = document.createElement('style');
  css.textContent = `#esTrial{position:fixed;left:12px;bottom:12px;z-index:9999;display:flex;gap:8px;align-items:center;padding:8px 10px 8px 14px;border-radius:999px;background:rgba(18,17,48,.92);color:#fff;font:600 13px Nunito,system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.3)}
  #esTrial button{border:0;border-radius:999px;padding:6px 12px;font:800 13px Nunito,system-ui,sans-serif;cursor:pointer;background:linear-gradient(135deg,#FF8A3D,#FF4E7A);color:#fff}
  #esTrial .x{background:transparent;padding:4px 6px;opacity:.6}
  #esKey{position:fixed;inset:0;z-index:10000;background:rgba(10,10,30,.6);display:grid;place-items:center}
  #esKey .card{background:#1c1b45;color:#fff;padding:24px;border-radius:20px;width:min(520px,92vw);font:15px Nunito,system-ui,sans-serif}
  #esKey textarea{width:100%;box-sizing:border-box;height:90px;margin:12px 0;border-radius:12px;border:1px solid #444;background:#121130;color:#fff;padding:10px;font:14px monospace}
  #esKey .row{display:flex;gap:8px;justify-content:flex-end}#esKey .row button{border:0;border-radius:12px;padding:10px 16px;font:800 14px Nunito,system-ui,sans-serif;cursor:pointer}
  #esKey .ok{background:linear-gradient(135deg,#FF8A3D,#FF4E7A);color:#fff}#esKey .msg{min-height:20px;color:#ffb4c4}`;
  document.head.appendChild(css);
  const bar = document.createElement('div'); bar.id = 'esTrial';
  bar.innerHTML = `<span>Пробный период: ${st.daysLeft} ${plural(st.daysLeft)}</span><button class="k">Ввести ключ</button><button class="b">Купить</button><button class="x" title="Скрыть">✕</button>`;
  document.body.appendChild(bar);
  bar.querySelector('.x').onclick = () => bar.remove();
  bar.querySelector('.b').onclick = () => api.buy();
  bar.querySelector('.k').onclick = () => {
    const m = document.createElement('div'); m.id = 'esKey';
    m.innerHTML = `<div class="card"><b>Ключ English Speak Pro</b><div>Вставьте ключ из письма после оплаты.</div><textarea spellcheck="false" placeholder="ESPK-..."></textarea><div class="msg"></div><div class="row"><button class="c">Отмена</button><button class="ok">Активировать</button></div></div>`;
    document.body.appendChild(m);
    m.querySelector('.c').onclick = () => m.remove();
    m.querySelector('.ok').onclick = async () => {
      const r = await api.activate(m.querySelector('textarea').value);
      m.querySelector('.msg').textContent = r.ok ? 'Готово! Pro активирован.' : 'Ключ не подошёл. Проверьте, что скопирован целиком.';
      if (r.ok) m.querySelector('.msg').style.color = '#9ff0c0';
    };
  };
});
