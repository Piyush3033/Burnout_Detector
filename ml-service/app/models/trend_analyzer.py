import numpy as np
from datetime import datetime, timedelta
from app.config.settings import RISK_THRESHOLDS

class TrendAnalyzer:
    """
    Analyze burnout trends over 7-day and 30-day periods
    """
    
    @staticmethod
    def calculate_trend(scores: list) -> dict:
        """
        Calculate trend metrics
        - Velocity: rate of change
        - Direction: improving/stable/worsening
        """
        if not scores or len(scores) < 2:
            return {
                'scoreHistory': scores,
                'trend': 'stable',
                'velocity': 0,
                'avgScore': np.mean(scores) if scores else 0
            }
        
        scores_array = np.array(scores, dtype=float)
        
        # Calculate slope (velocity)
        x = np.arange(len(scores_array))
        if len(scores_array) > 1:
            coefficients = np.polyfit(x, scores_array, 1)
            velocity = float(coefficients[0])
        else:
            velocity = 0
        
        # Determine trend direction
        if velocity < -5:
            trend = 'improving'
        elif velocity > 5:
            trend = 'worsening'
        else:
            trend = 'stable'
        
        return {
            'scoreHistory': [float(s) for s in scores_array],
            'trend': trend,
            'velocity': round(velocity, 3),
            'avgScore': round(float(np.mean(scores_array)), 2)
        }
    
    @staticmethod
    def get_7_day_trend(scores_7_day: list) -> dict:
        """
        Get 7-day trend analysis
        """
        return TrendAnalyzer.calculate_trend(scores_7_day)
    
    @staticmethod
    def get_30_day_trend(scores_30_day: list) -> dict:
        """
        Get 30-day trend analysis
        """
        return TrendAnalyzer.calculate_trend(scores_30_day)
    
    @staticmethod
    def get_daily_breakdown(activity_logs: list) -> dict:
        """
        Get breakdown of metrics by day of week
        """
        daily_metrics = {
            'monday': [],
            'tuesday': [],
            'wednesday': [],
            'thursday': [],
            'friday': [],
            'saturday': [],
            'sunday': []
        }
        
        day_names = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
        
        for log in activity_logs:
            if 'timestamp' in log:
                day_of_week = day_names[log['timestamp'].weekday()]
                if 'overallBurnoutScore' in log:
                    daily_metrics[day_of_week].append(log['overallBurnoutScore'])
        
        # Calculate averages
        daily_averages = {
            day: round(np.mean(scores), 2) if scores else 0
            for day, scores in daily_metrics.items()
        }
        
        return daily_averages
    
    @staticmethod
    def identify_peak_stress_times(activity_logs: list) -> str:
        """
        Identify time of day with highest stress
        """
        hourly_stress = {}
        
        for log in activity_logs:
            if 'timestamp' in log and 'stressLevelScore' in log:
                hour = log['timestamp'].hour
                if hour not in hourly_stress:
                    hourly_stress[hour] = []
                hourly_stress[hour].append(log['stressLevelScore'])
        
        if not hourly_stress:
            return '09:00'
        
        avg_stress = {hour: np.mean(scores) for hour, scores in hourly_stress.items()}
        peak_hour = max(avg_stress, key=avg_stress.get)
        
        return f"{peak_hour:02d}:00"
    
    @staticmethod
    def get_top_contributing_factors(score_data: dict) -> list:
        """
        Identify top contributing factors to burnout
        """
        factors = [
            ('work_hours', score_data.get('workHoursScore', 0), 0.2),
            ('stress', score_data.get('stressLevelScore', 0), 0.25),
            ('sleep', score_data.get('sleepQualityScore', 0), 0.25),
            ('breaks', score_data.get('breakFrequencyScore', 0), 0.15),
            ('focus', score_data.get('focusScore', 0) / 10, 0.15)  # Normalize focus
        ]
        
        contributions = [
            {
                'factor': name,
                'contribution': round(score * weight * 100, 1),
                'trend': 'high' if score > 7 else 'moderate' if score > 4 else 'low'
            }
            for name, score, weight in factors
        ]
        
        # Sort by contribution descending
        contributions.sort(key=lambda x: x['contribution'], reverse=True)
        
        return contributions[:2]  # Return top 2
