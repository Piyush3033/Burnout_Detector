import React, { useState, useEffect } from 'react';
import './App.css';

export default function App() {
  const [status, setStatus] = useState({
    isMonitoring: false,
    isConnected: false,
    lastSync: null,
    pendingActivities: 0,
  });
  const [activityData, setActivityData] = useState(null);
  const [deviceInfo, setDeviceInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initialize = async () => {
      try {
        const [statusData, activityInfo, device] = await Promise.all([
          window.burnoutAPI.getStatus(),
          window.burnoutAPI.getActivityData(),
          window.burnoutAPI.getDeviceInfo(),
        ]);

        setStatus(statusData);
        setActivityData(activityInfo);
        setDeviceInfo(device);
      } catch (error) {
        console.error('Initialization error:', error);
      } finally {
        setLoading(false);
      }
    };

    initialize();

    // Listen for updates
    window.burnoutAPI.onActivityUpdate((data) => {
      setActivityData(data);
    });

    window.burnoutAPI.onStatusChange((data) => {
      setStatus(data);
    });
  }, []);

  const handleToggleMonitoring = async () => {
    try {
      await window.burnoutAPI.setMonitoring(!status.isMonitoring);
      setStatus(prev => ({ ...prev, isMonitoring: !prev.isMonitoring }));
    } catch (error) {
      console.error('Error toggling monitoring:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await window.burnoutAPI.logout();
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <div className="app loading">
        <div className="spinner"></div>
        <p>Initializing agent...</p>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-title">
          <h1>Burnout Detector Agent</h1>
          <p className="header-subtitle">Real-time Activity Monitor</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-logout" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      {/* Main Content */}
      <main className="content">
        {/* Status Overview */}
        <div className="section">
          <h2>Agent Status</h2>
          <div className="status-grid">
            <div className="status-card">
              <div className="status-label">Monitoring</div>
              <div className={`status-value ${status.isMonitoring ? 'active' : 'inactive'}`}>
                {status.isMonitoring ? '🟢 Active' : '🔴 Inactive'}
              </div>
              <button 
                className={`btn ${status.isMonitoring ? 'btn-danger' : 'btn-primary'}`}
                onClick={handleToggleMonitoring}
              >
                {status.isMonitoring ? 'Stop' : 'Start'}
              </button>
            </div>

            <div className="status-card">
              <div className="status-label">Connection</div>
              <div className={`status-value ${status.isConnected ? 'active' : 'inactive'}`}>
                {status.isConnected ? '🟢 Connected' : '🔴 Offline'}
              </div>
            </div>

            <div className="status-card">
              <div className="status-label">Last Sync</div>
              <div className="status-value">
                {status.lastSync ? new Date(status.lastSync).toLocaleTimeString() : 'Never'}
              </div>
            </div>

            <div className="status-card">
              <div className="status-label">Pending Data</div>
              <div className="status-value">{status.pendingActivities}</div>
            </div>
          </div>
        </div>

        {/* Device Info */}
        {deviceInfo && (
          <div className="section">
            <h2>Device Information</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Device ID:</label>
                <code>{deviceInfo.deviceId.substring(0, 12)}...</code>
              </div>
              <div className="info-item">
                <label>Device Name:</label>
                <span>{deviceInfo.deviceName}</span>
              </div>
              <div className="info-item">
                <label>Type:</label>
                <span className="badge">{deviceInfo.deviceType}</span>
              </div>
              <div className="info-item">
                <label>Agent Version:</label>
                <span>{deviceInfo.agentVersion}</span>
              </div>
            </div>
          </div>
        )}

        {/* Activity Metrics */}
        {activityData && (
          <div className="section">
            <h2>Activity Metrics (This Session)</h2>
            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-label">Session Duration</div>
                <div className="metric-value">{activityData.activeHours}h</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Keyboard Events</div>
                <div className="metric-value">{activityData.keyboardEvents}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Mouse Events</div>
                <div className="metric-value">{activityData.mouseEvents}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Breaks Taken</div>
                <div className="metric-value">{activityData.breaks}</div>
              </div>
            </div>
          </div>
        )}

        {/* Recent Activity */}
        {activityData && activityData.recentActivities.length > 0 && (
          <div className="section">
            <h2>Recent Activity</h2>
            <div className="activity-log">
              {activityData.recentActivities.slice(-5).map((activity, idx) => (
                <div key={idx} className="activity-item">
                  <div className="activity-time">
                    {new Date(activity.timestamp).toLocaleTimeString()}
                  </div>
                  <div className="activity-details">
                    <span>Keyboard: {activity.keyboardEvents} | Mouse: 1 event</span>
                    <span className="activity-status">CPU: {activity.cpuUsage}% | Mem: {activity.memoryUsage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
