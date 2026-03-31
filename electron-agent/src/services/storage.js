const Store = require('electron-store');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

class StorageService {
  static init() {
    this.store = new Store({
      name: 'burnout-detector-agent',
      cwd: path.join(require('os').homedir(), '.burnout-detector'),
    });

    // Initialize device ID if not present
    if (!this.store.get('deviceId')) {
      this.store.set('deviceId', uuidv4());
    }

    return Promise.resolve();
  }

  static getDeviceId() {
    return this.store.get('deviceId');
  }

  static setAuthToken(token) {
    this.store.set('authToken', token);
    this.store.set('tokenExpiresAt', Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  }

  static getAuthToken() {
    const token = this.store.get('authToken');
    const expiresAt = this.store.get('tokenExpiresAt');

    // Check if token is expired
    if (token && expiresAt && Date.now() < expiresAt) {
      return token;
    }

    return null;
  }

  static clearAuthToken() {
    this.store.delete('authToken');
    this.store.delete('tokenExpiresAt');
  }

  static setUserInfo(user) {
    this.store.set('userInfo', user);
  }

  static getUserInfo() {
    return this.store.get('userInfo');
  }

  static setLastSync(timestamp) {
    this.store.set('lastSync', timestamp);
  }

  static getLastSync() {
    return this.store.get('lastSync', null);
  }

  static addPendingActivity(activity) {
    const pending = this.store.get('pendingActivities', []);
    pending.push(activity);
    this.store.set('pendingActivities', pending);
  }

  static getPendingActivities() {
    return this.store.get('pendingActivities', []);
  }

  static clearPendingActivities() {
    this.store.set('pendingActivities', []);
  }

  static setAppSettings(settings) {
    this.store.set('appSettings', {
      ...this.store.get('appSettings', {}),
      ...settings,
    });
  }

  static getAppSettings() {
    return this.store.get('appSettings', {
      autoStart: false,
      monitoringEnabled: true,
      breakReminderInterval: 30, // minutes
      uploadInterval: 5, // minutes
    });
  }
}

module.exports = StorageService;
