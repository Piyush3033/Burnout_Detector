import os
from dotenv import load_dotenv

load_dotenv()

# Environment
ENV = os.getenv('ENV', 'development')
DEBUG = os.getenv('DEBUG', 'true').lower() == 'true'
LOG_LEVEL = os.getenv('LOG_LEVEL', 'INFO')

# Server
PORT = int(os.getenv('PORT', 3002))
HOST = '0.0.0.0'

# MongoDB
MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017/burnout_db')
DATABASE_NAME = 'burnout_db'

# Node API
NODE_API_URL = os.getenv('NODE_API_URL', 'http://localhost:3001')

# APScheduler
APSCHEDULER_ENABLED = os.getenv('APSCHEDULER_ENABLED', 'true').lower() == 'true'
ACTIVITY_MONITOR_ENABLED = os.getenv('ACTIVITY_MONITOR_ENABLED', 'true').lower() == 'true'
JOB_STORE_URL = os.getenv('JOB_STORE_URL', MONGODB_URI)

# Monitoring
KEYBOARD_MONITOR_ENABLED = os.getenv('KEYBOARD_MONITOR_ENABLED', 'true').lower() == 'true'
MOUSE_MONITOR_ENABLED = os.getenv('MOUSE_MONITOR_ENABLED', 'true').lower() == 'true'
CPU_MONITOR_INTERVAL = int(os.getenv('CPU_MONITOR_INTERVAL', 300))  # 5 minutes

# Burnout Algorithm Weights
BURNOUT_WEIGHTS = {
    'work_hours': float(os.getenv('BURNOUT_WEIGHTS_WORK_HOURS', 0.2)),
    'stress': float(os.getenv('BURNOUT_WEIGHTS_STRESS', 0.25)),
    'sleep': float(os.getenv('BURNOUT_WEIGHTS_SLEEP', 0.25)),
    'breaks': float(os.getenv('BURNOUT_WEIGHTS_BREAKS', 0.15)),
    'focus': float(os.getenv('BURNOUT_WEIGHTS_FOCUS', 0.15))
}

# Risk Level Thresholds
RISK_THRESHOLDS = {
    'low': (0, 25),
    'moderate': (26, 50),
    'high': (51, 75),
    'critical': (76, 100)
}

# Job Schedules
JOB_SCHEDULES = {
    'hourly_scoring': '0 * * * *',  # Every hour at :00
    'daily_aggregation': '59 23 * * *',  # Every day at 23:59
    'trend_calculation': '0 1 * * *',  # Daily at 1 AM
    'forecast_update': '0 2 * * *',  # Daily at 2 AM
    'alert_generation': '0 */6 * * *'  # Every 6 hours
}
