// Desktop app: runs the MVR Presets server inside the app and shows its page in
// a window. Companion buttons and iPads keep using http://<this computer>:3000,
// so the app has to stay open for them to work. Closing the window quits it.

const fs = require('fs');
const path = require('path');
const { app, BrowserWindow, Menu, dialog, shell, clipboard } = require('electron');
const { startServer, describeAddresses } = require('../server');

const DEFAULT_PORT = 3000;
let win = null;
let port = DEFAULT_PORT;

// Presets and settings live outside the app, so updating the app keeps them.
//   Mac:     ~/Library/Application Support/MVR Presets
//   Windows: %APPDATA%\MVR Presets
const dataDir = () => app.getPath('userData');
const presetsFile = () => path.join(dataDir(), 'presets.json');

// Optional app.json in the data folder: { "port": 3001 } to use another port.
function readAppConfig() {
  try {
    return JSON.parse(fs.readFileSync(path.join(dataDir(), 'app.json'), 'utf8'));
  } catch {
    return {};
  }
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 800,
    minHeight: 560,
    title: 'MVR Presets',
    backgroundColor: '#15171c',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  // Links that leave the app (e.g. "buy me a coffee") open in the normal browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(`http://localhost:${port}`)) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });
  win.loadURL(`http://localhost:${port}`);
  win.on('closed', () => (win = null));
}

async function importPresets() {
  const pick = await dialog.showOpenDialog(win, {
    title: 'Import presets',
    message: 'Pick a presets.json (from the old version, it is in its "data" folder).',
    properties: ['openFile'],
    filters: [{ name: 'Presets', extensions: ['json'] }],
  });
  if (pick.canceled || !pick.filePaths[0]) return;
  let incoming;
  try {
    incoming = JSON.parse(fs.readFileSync(pick.filePaths[0], 'utf8'));
    if (!Array.isArray(incoming) || incoming.some((p) => !p || !p.id || !p.cells)) throw new Error('not a presets file');
  } catch (err) {
    dialog.showErrorBox('Import presets', `That file isn't a presets file (${err.message}).`);
    return;
  }
  let current = [];
  try {
    current = JSON.parse(fs.readFileSync(presetsFile(), 'utf8'));
  } catch {}
  const clashes = incoming.filter((p) => current.some((c) => c.id === p.id));
  if (clashes.length) {
    const { response } = await dialog.showMessageBox(win, {
      type: 'question',
      buttons: ['Replace them', 'Keep mine', 'Cancel'],
      defaultId: 0,
      cancelId: 2,
      message: `${clashes.length} preset(s) already exist with the same name.`,
      detail: clashes.map((p) => p.name || p.id).join(', '),
    });
    if (response === 2) return;
    if (response === 1) incoming = incoming.filter((p) => !current.some((c) => c.id === p.id));
  }
  const merged = [...current.filter((c) => !incoming.some((p) => p.id === c.id)), ...incoming];
  fs.mkdirSync(dataDir(), { recursive: true });
  fs.writeFileSync(presetsFile() + '.tmp', JSON.stringify(merged, null, 2));
  fs.renameSync(presetsFile() + '.tmp', presetsFile());
  win?.reload();
  dialog.showMessageBox(win, { message: `Imported ${incoming.length} preset(s).` });
}

function buildMenu() {
  const addrs = describeAddresses(port);
  const copyItems = [addrs.local, ...addrs.lan].map((url) => ({ label: url, click: () => clipboard.writeText(url) }));
  const isMac = process.platform === 'darwin';
  const template = [
    ...(isMac ? [{ role: 'appMenu' }] : []),
    {
      label: 'File',
      submenu: [
        { label: 'Open in Browser', click: () => shell.openExternal(addrs.local) },
        { label: 'Copy Address (for iPad / Companion)', submenu: copyItems },
        { type: 'separator' },
        { label: 'Import Presets…', click: importPresets },
        { label: 'Show Presets Folder', click: () => shell.openPath(dataDir()) },
        { type: 'separator' },
        isMac ? { role: 'close' } : { role: 'quit' },
      ],
    },
    { role: 'editMenu' },
    {
      label: 'View',
      submenu: [{ role: 'reload' }, { role: 'toggleDevTools' }, { type: 'separator' }, { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'togglefullscreen' }],
    },
    { role: 'windowMenu' },
    {
      role: 'help',
      submenu: [{ label: 'Instructions (GitHub)', click: () => shell.openExternal('https://github.com/m2kb87/pixelflow-mvpresets#readme') }],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// Only one copy: a second launch just brings the window forward.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!win) return createWindow();
    if (win.isMinimized()) win.restore();
    win.focus();
  });

  app.whenReady().then(async () => {
    port = Number(process.env.PORT || readAppConfig().port || DEFAULT_PORT);
    try {
      await startServer({ port, dataDir: dataDir() });
    } catch (err) {
      const msg =
        err.code === 'EADDRINUSE'
          ? `Port ${port} is already in use.\n\nThe old version of MVR Presets (the Terminal / command window) is probably still running. Close it, then open this app again.`
          : `The app could not start: ${err.message}`;
      dialog.showErrorBox('MVR Presets', msg);
      app.quit();
      return;
    }
    buildMenu();
    createWindow();
  });

  app.on('activate', () => {
    if (!win && app.isReady()) createWindow();
  });

  // Closing the window stops the app (and Companion recalls) on Mac and Windows alike.
  app.on('window-all-closed', () => app.quit());
}
