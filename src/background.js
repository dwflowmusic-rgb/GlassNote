'use strict';
import { app, protocol, BrowserWindow, ipcMain, screen } from 'electron';
import { createProtocol } from 'vue-cli-plugin-electron-builder/lib';
import fs from 'fs';
import path from 'path';

const isDevelopment = process.env.NODE_ENV !== 'production';
let win;

// Caminho do arquivo de dados: %APPDATA%/GlassNote/data.json
const DATA_FILE = path.join(app.getPath('userData'), 'data.json');

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { secure: true } }]);

function createWindow() {
  const { width } = screen.getPrimaryDisplay().workAreaSize;
  const windowWidth = 360;
  const windowHeight = 600;

  win = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    x: width - windowWidth - 30, // 30px da borda direita
    y: 30, // 30px do topo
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

// IPC Handlers
ipcMain.on('app-close', () => app.quit());
ipcMain.on('app-minimize', () => win.minimize());

// Persistência via Sistema de Arquivos
ipcMain.on('save-data', (event, content) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ content }));
    // console.log('Dados salvos em:', DATA_FILE);
  } catch (e) {
    console.error('Erro ao salvar dados:', e);
  }
});

ipcMain.on('load-data', (event) => {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      event.reply('data-loaded', parsed.content || '');
    } else {
      event.reply('data-loaded', '');
    }
  } catch (e) {
    console.error('Erro ao carregar dados:', e);
    event.reply('data-loaded', '');
  }
});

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
