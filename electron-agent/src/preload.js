const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('burnoutAPI', {
  // Device
  getDeviceInfo: () => ipcRenderer.invoke('get-device-info'),
  
  // Activity
  getActivityData: () => ipcRenderer.invoke('get-activity-data'),
  submitActivity: (data) => ipcRenderer.invoke('submit-activity', data),
  
  // Status
  getStatus: () => ipcRenderer.invoke('get-status'),
  setMonitoring: (enabled) => ipcRenderer.invoke('set-monitoring', enabled),
  
  // Auth
  logout: () => ipcRenderer.invoke('logout'),
  
  // Events
  onActivityUpdate: (callback) => {
    ipcRenderer.on('activity-update', (event, data) => callback(data));
  },
  onStatusChange: (callback) => {
    ipcRenderer.on('status-change', (event, data) => callback(data));
  },
  onError: (callback) => {
    ipcRenderer.on('error', (event, error) => callback(error));
  },
});
