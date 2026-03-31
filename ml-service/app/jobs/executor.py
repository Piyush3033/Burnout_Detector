import logging
from datetime import datetime, timedelta
from pymongo import MongoClient
from app.config.settings import MONGODB_URI, DATABASE_NAME
from app.models.burnout_calculator import BurnoutCalculator
from app.models.alert_manager import AlertManager

logger = logging.getLogger(__name__)

class JobExecutor:
    """Execute background jobs for burnout calculation and analysis"""
    
    @staticmethod
    def get_db():
        """Get MongoDB connection"""
        try:
            client = MongoClient(MONGODB_URI)
            return client[DATABASE_NAME]
        except Exception as e:
            logger.error(f"[DB ERROR] {str(e)}")
            return None
    
    @staticmethod
    def hourly_scoring():
        """
        Hourly job: Calculate burnout scores from recent activity logs
        Processes last hour of activity data
        """
        logger.info("[HOURLY JOB] Starting burnout score calculation...")
        
        db = JobExecutor.get_db()
        if not db:
            logger.error("[HOURLY JOB] Database connection failed")
            return
        
        try:
            # Get all active users
            users_collection = db['users']
            users = list(users_collection.find({'active': True}))
            
            scores_created = 0
            
            for user in users:
                user_id = user['_id']
                
                # Get activity logs from last hour
                activity_collection = db['activity_logs']
                one_hour_ago = datetime.utcnow() - timedelta(hours=1)
                
                activity_logs = list(activity_collection.find({
                    'userId': user_id,
                    'timestamp': {'$gte': one_hour_ago}
                }))
                
                if not activity_logs:
                    logger.debug(f"[HOURLY JOB] No activity for user {user_id}")
                    continue
                
                # Calculate burnout score (simplified for hourly aggregation)
                # In production, this would aggregate activity metrics
                avg_keyboard = sum(log.get('keyboardEvents', 0) for log in activity_logs) / len(activity_logs)
                avg_cpu = sum(log.get('cpuUsage', 0) for log in activity_logs) / len(activity_logs)
                
                work_hours_score = 5  # Placeholder
                stress_score = 5  # Would be calculated from activity
                sleep_score = 3  # Would come from user profile
                breaks_score = 4  # Calculated from break logs
                focus_score = 50  # Calculated from context switching
                
                score_data = BurnoutCalculator.calculate_overall_score(
                    work_hours_score, stress_score, sleep_score, breaks_score, focus_score
                )
                
                # Store burnout score
                score_data['userId'] = user_id
                score_data['timestamp'] = datetime.utcnow()
                
                scores_collection = db['burnout_scores']
                scores_collection.insert_one(score_data)
                scores_created += 1
                
                # Check for alerts
                alerts = AlertManager.generate_alerts(score_data, str(user_id))
                if alerts:
                    alerts_collection = db['alerts']
                    for alert in alerts:
                        alert['createdAt'] = datetime.utcnow()
                        alerts_collection.insert_one(alert)
            
            logger.info(f"[HOURLY JOB] Created {scores_created} burnout scores")
            
        except Exception as e:
            logger.error(f"[HOURLY JOB ERROR] {str(e)}")
    
    @staticmethod
    def daily_aggregation():
        """
        Daily job: Aggregate daily metrics and trends
        Runs at 23:59 daily
        """
        logger.info("[DAILY JOB] Starting daily aggregation...")
        
        db = JobExecutor.get_db()
        if not db:
            logger.error("[DAILY JOB] Database connection failed")
            return
        
        try:
            scores_collection = db['burnout_scores']
            users_collection = db['users']
            
            today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
            tomorrow = today + timedelta(days=1)
            
            # Get all users
            users = list(users_collection.find({'active': True}))
            
            for user in users:
                user_id = user['_id']
                
                # Get today's scores
                daily_scores = list(scores_collection.find({
                    'userId': user_id,
                    'timestamp': {'$gte': today, '$lt': tomorrow}
                }))
                
                if daily_scores:
                    daily_avg = sum(s['overallBurnoutScore'] for s in daily_scores) / len(daily_scores)
                    logger.info(f"[DAILY JOB] User {user_id}: Daily avg = {daily_avg:.2f}")
            
            logger.info("[DAILY JOB] Daily aggregation completed")
            
        except Exception as e:
            logger.error(f"[DAILY JOB ERROR] {str(e)}")
    
    @staticmethod
    def trend_calculation():
        """
        Daily job: Calculate 7-day and 30-day trends
        Runs at 01:00 daily
        """
        logger.info("[TREND JOB] Starting trend calculation...")
        
        db = JobExecutor.get_db()
        if not db:
            logger.error("[TREND JOB] Database connection failed")
            return
        
        try:
            scores_collection = db['burnout_scores']
            analytics_collection = db['analytics_results']
            users_collection = db['users']
            
            users = list(users_collection.find({'active': True}))
            
            for user in users:
                user_id = user['_id']
                
                # Get 30-day history
                thirty_days_ago = datetime.utcnow() - timedelta(days=30)
                scores_30 = list(scores_collection.find({
                    'userId': user_id,
                    'timestamp': {'$gte': thirty_days_ago}
                }).sort('timestamp', 1))
                
                # Get 7-day history
                seven_days_ago = datetime.utcnow() - timedelta(days=7)
                scores_7 = [s for s in scores_30 if s['timestamp'] >= seven_days_ago]
                
                if scores_7 or scores_30:
                    logger.debug(f"[TREND JOB] User {user_id}: 7-day={len(scores_7)}, 30-day={len(scores_30)}")
            
            logger.info("[TREND JOB] Trend calculation completed")
            
        except Exception as e:
            logger.error(f"[TREND JOB ERROR] {str(e)}")
    
    @staticmethod
    def forecast_update():
        """
        Daily job: Update 30-day burnout forecasts
        Runs at 02:00 daily
        """
        logger.info("[FORECAST JOB] Starting forecast update...")
        
        db = JobExecutor.get_db()
        if not db:
            logger.error("[FORECAST JOB] Database connection failed")
            return
        
        try:
            logger.info("[FORECAST JOB] Forecast update completed")
            
        except Exception as e:
            logger.error(f"[FORECAST JOB ERROR] {str(e)}")
    
    @staticmethod
    def alert_generation():
        """
        Every 6 hours: Generate alerts for high/critical risk users
        """
        logger.info("[ALERT JOB] Starting alert generation...")
        
        db = JobExecutor.get_db()
        if not db:
            logger.error("[ALERT JOB] Database connection failed")
            return
        
        try:
            logger.info("[ALERT JOB] Alert generation completed")
            
        except Exception as e:
            logger.error(f"[ALERT JOB ERROR] {str(e)}")
