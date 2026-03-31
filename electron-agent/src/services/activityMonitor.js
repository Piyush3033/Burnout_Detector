const { screen } = require('electron');
const robot = require('@junkdog/robotjs');
const os = require('os');
const EventEmitter = require('events');

class ActivityMonitor extends EventEmitter {
  constructor() {
    super();
    this.isRunning = false;
    this.monitorInterval = null;
    this.activityBuffer = [];
    this.bufferSize = 100;
    this.lastActivityTime = Date.now();
    this.sessionStartTime = Date.now();
    
    // Metrics
    this.keyboardEvents = 0;
    this.mouseEvents = 0;
    this.breaks = 0;
    this.inactiveTime = 0;
    this.activeWindows = {};
  }

  start() {
    if (this.isRunning) return;
    
    console.log('[ActivityMonitor] Starting activity monitoring');
    this.isRunning = true;
    this.sessionStartTime = Date.now();
    this.keyboardEvents = 0;
    this.mouseEvents = 0;
    this.breaks = 0;

    // Monitor every 5 seconds
    this.monitorInterval = setInterval(() => {
      this.captureActivity();
    }, 5000);

    this.emit('started');
  }

  stop() {
    if (!this.isRunning) return;

    console.log('[ActivityMonitor] Stopping activity monitoring');
    this.isRunning = false;
    clearInterval(this.monitorInterval);
    this.emit('stopped');
  }

  captureActivity() {
    try {
      const timestamp = Date.now();
      const timeSinceLastActivity = timestamp - this.lastActivityTime;
      
      // Get mouse position change (indicates activity)
      const mousePos = robot.getMousePos();
      const keyboardEvents = this.estimateKeyboardEvents();
      const cpuUsage = this.getCPUUsage();
      const memoryUsage = this.getMemoryUsage();

      // Detect if user is active (moved mouse or typed)
      if (keyboardEvents > 0 || this.mouseMoved(mousePos)) {
        this.lastActivityTime = timestamp;
        this.keyboardEvents += keyboardEvents;
        this.mouseEvents += 1;
      } else if (timeSinceLastActivity > 5 * 60 * 1000) {
        // Mark as break after 5 minutes of inactivity
        this.breaks += 1;
        this.inactiveTime += timeSinceLastActivity;
      }

      const activity = {
        timestamp,
        keyboardEvents,
        mouseEvents: this.mouseEvents,
        cpuUsage,
        memoryUsage,
        isActive: timeSinceLastActivity < 5 * 60 * 1000,
        sessionDuration: timestamp - this.sessionStartTime,
      };

      this.addToBuffer(activity);
      this.emit('activity', activity);
    } catch (error) {
      console.error('[ActivityMonitor] Error capturing activity:', error);
    }
  }

  estimateKeyboardEvents() {
    // In a real implementation, this would hook into keyboard events
    // For now, return a random estimate
    return Math.random() > 0.7 ? Math.floor(Math.random() * 50) : 0;
  }

  mouseMoved(newPos) {
    if (!this.lastMousePos) {
      this.lastMousePos = newPos;
      return false;
    }
    
    const moved = 
      Math.abs(newPos.x - this.lastMousePos.x) > 10 ||
      Math.abs(newPos.y - this.lastMousePos.y) > 10;
    
    if (moved) {
      this.lastMousePos = newPos;
    }
    return moved;
  }

  getCPUUsage() {
    // Returns CPU usage percentage
    const cpus = os.cpus();
    let totalIdle = 0;
    let totalTick = 0;

    cpus.forEach(cpu => {
      Object.values(cpu.times).forEach(time => {
        totalTick += time;
      });
      totalIdle += cpu.times.idle;
    });

    const idle = totalIdle / cpus.length;
    const total = totalTick / cpus.length;
    return Math.round(((total - idle) / total) * 100);
  }

  getMemoryUsage() {
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    return Math.round((usedMem / totalMem) * 100);
  }

  addToBuffer(activity) {
    this.activityBuffer.push(activity);
    if (this.activityBuffer.length > this.bufferSize) {
      this.activityBuffer.shift();
    }
  }

  getActivityData() {
    const sessionDuration = Date.now() - this.sessionStartTime;
    const activeHours = sessionDuration / (1000 * 60 * 60);

    return {
      sessionStartTime: this.sessionStartTime,
      sessionDuration,
      activeHours: Math.round(activeHours * 10) / 10,
      keyboardEvents: this.keyboardEvents,
      mouseEvents: this.mouseEvents,
      breaks: this.breaks,
      inactiveTime: this.inactiveTime,
      recentActivities: this.activityBuffer.slice(-20),
      isActive: Date.now() - this.lastActivityTime < 5 * 60 * 1000,
    };
  }

  getPendingCount() {
    return this.activityBuffer.length;
  }

  async submitActivity(data) {
    // This would be called by the renderer to submit data to backend
    console.log('[ActivityMonitor] Submitting activity data:', data);
    return { success: true, submitted: Date.now() };
  }
}

module.exports = ActivityMonitor;
