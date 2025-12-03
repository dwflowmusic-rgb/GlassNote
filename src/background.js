'use strict';
import { app, protocol, BrowserWindow, ipcMain } from 'electron';
import { createProtocol } from 'vue-cli-plugin-electron-builder/lib';

const isDevelopment = process.env.NODE_ENV !== 'production';
let win;

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { secure: true } }]);

function createWindow() {
  win = new BrowserWindow({
    width: 320,
    height: 400,
    center: true,
    frame: false,
    transparent: true,
    vibrancy: 'dark',
    opacity: 0.95,
    backgroundColor: '#00000000',
    hasShadow: true,
    skipTaskbar: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  if (process.env.WEBPACK_DEV_SERVER_URL) {
    win.loadURL(process.env.WEBPACK_DEV_SERVER_URL);
  } else {
    createProtocol('app');
    win.loadURL('app://./index.html');
  }

  win.on('closed', () => {
    win = null;
  });
}

ipcMain.on('app-close', () => app.quit());
ipcMain.on('app-minimize', () => win.minimize());

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (win === null) {
    createWindow();
  }
});

// Tratamento de erros de saída
if (isDevelopment) {
  if (process.platform === 'win32') {
    process.on('message', data => {
      if (data === 'graceful-exit') app.quit();
    });
  } else {
    process.on('SIGTERM', () => {
      app.quit();
    });
  }
}
