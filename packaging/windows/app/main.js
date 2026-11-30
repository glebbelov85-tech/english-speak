const { app, BrowserWindow, protocol, net, shell, session, ipcMain, Menu } = require('electron');
const path = require('path'), url = require('url');
const lic = require('./license');
const BUY_URL = 'https://glebbelov85.gitverse.site/soft/english-speak.html';

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();

const WEB = app.isPackaged ? path.join(process.resourcesPath, 'web') : path.join(__dirname, '..', '..', 'build', 'web-windows');
let win;

function open() {
  const st = lic.status(app.getPath('userData'));
  if (st.pro || st.trial) win.loadURL('app://es/index.html');
  else win.loadFile(path.join(__dirname, 'lock.html'));
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  protocol.handle('app', req => {
    let p = decodeURIComponent(new URL(req.url).pathname); if (p === '/') p = '/index.html';
    const f = path.normalize(path.join(WEB, p));
    if (!f.startsWith(WEB)) return new Response('no', { status: 403 });
    return net.fetch(url.pathToFileURL(f).toString());
  });
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(perm === 'media' || perm === 'clipboard-sanitized-write'));
  session.defaultSession.setPermissionCheckHandler((wc, perm) => perm === 'media' || perm === 'clipboard-sanitized-write');
  win = new BrowserWindow({
    width: 1200, height: 820, minWidth: 380, minHeight: 600, backgroundColor: '#121130', title: 'English Speak',
    icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: false, spellcheck: false }
  });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, u) => { if (/^https?:/.test(u)) { e.preventDefault(); shell.openExternal(u); } });
  open();
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());

ipcMain.handle('lic:status', () => lic.status(app.getPath('userData')));
ipcMain.handle('lic:activate', (e, key) => { const r = lic.activate(app.getPath('userData'), key); if (r.ok) setTimeout(open, 900); return r; });
ipcMain.handle('lic:buy', () => shell.openExternal(BUY_URL));
ipcMain.handle('lic:open', () => open());
