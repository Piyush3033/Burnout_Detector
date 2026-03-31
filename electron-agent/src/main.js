const { app, BrowserWindow, Menu, Tray, ipcMain } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');
const ActivityMonitor = require('./src/services/activityMonitor');
const StorageService = require('./src/services/storage');

let mainWindow;
let tray;
let activityMonitor;

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 400,
    minHeight: 300,
    webPreferences: {
      preload: path.join(__dirname, 'src/preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
    },
  });

  const startUrl = isDev
    ? 'http://localhost:3000'
    : `file://${path.join(__dirname, '../build/index.html')}`;

  mainWindow.loadURL(startUrl);

  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
};

const createTray = () => {
  const iconPath = path.join(__dirname, 'assets/icon-tray.png');
  tray = new Tray(iconPath);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
        }
      },
    },
    {
      label: 'Status',
      submenu: [
        { label: 'Connected', enabled: false },
        { type: 'separator' },
        { label: 'Last Sync: Just now', enabled: false },
      ],
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    if (mainWindow) {
      mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
    }
  });
};

app.on('ready', async () => {
  // Initialize services
  await StorageService.init();
  activityMonitor = new ActivityMonitor();
  
  createWindow();
  createTray();

  // Start monitoring activities
  activityMonitor.start();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// IPC Handlers
ipcMain.handle('get-device-info', async () => {
  return {
    deviceId: StorageService.getDeviceId(),
    deviceName: require('os').hostname(),
    deviceType: process.platform === 'win32' ? 'desktop_windows' : 'desktop_mac',
    agentVersion: app.getVersion(),
  };
});

ipcMain.handle('get-activity-data', async () => {
  return activityMonitor.getActivityData();
});

ipcMain.handle('submit-activity', async (event, data) => {
  // Submit to backend
  return await activityMonitor.submitActivity(data);
});

ipcMain.handle('get-status', async () => {
  return {
    isMonitoring: activityMonitor.isRunning(),
    isConnected: StorageService.getAuthToken() !== null,
    lastSync: StorageService.getLastSync(),
    pendingActivities: activityMonitor.getPendingCount(),
  };
});

ipcMain.handle('set-monitoring', async (event, enabled) => {
  if (enabled) {
    activityMonitor.start();
  } else {
    activityMonitor.stop();
  }
  return { success: true };
});

ipcMain.handle('logout', async () => {
  StorageService.clearAuthToken();
  activityMonitor.stop();
  mainWindow.loadURL('about:blank');
  return { success: true };
});

module.exports = { app };
