from datetime import datetime
from app.config.settings import RISK_THRESHOLDS

class AlertManager:
    """
    Generate and manage burnout alerts based on risk levels
    """
    
    ALERT_TEMPLATES = {
        'high_work_hours': {
            'message': 'Extended work hours detected - consider taking breaks',
            'recommendation': 'Set working hour limits and take regular breaks throughout the day'
        },
        'high_stress': {
            'message': 'High stress levels detected - recommend stress management',
            'recommendation': 'Try stress-reduction techniques like meditation or exercise'
        },
        'poor_sleep': {
            'message': 'Sleep quality is impacting wellbeing - prioritize rest',
            'recommendation': 'Establish a consistent sleep schedule and optimize sleep environment'
        },
        'lack_of_breaks': {
            'message': 'Insufficient break time detected',
            'recommendation': 'Take at least one 5-10 minute break every hour'
        },
        'low_focus': {
            'message': 'Focus score is declining - too many distractions',
            'recommendation': 'Minimize context switching and create focused work blocks'
        },
        'critical_burnout': {
            'message': 'CRITICAL: Burnout levels are critical - immediate intervention needed',
            'recommendation': 'Consult with management or HR for support and workload adjustment'
        }
    }
    
    @staticmethod
    def generate_alerts(score_data: dict, user_id: str, previous_risk_level: str = None) -> list:
        """
        Generate alerts based on score data and contributing factors
        """
        alerts = []
        risk_level = score_data.get('risk_level', 'low')
        overall_score = score_data.get('overall_burnout_score', 0)
        
        # Check for critical burnout
        if risk_level == 'critical':
            alerts.append({
                'userId': user_id,
                'riskLevel': 'critical',
                'severity': 3,  # Emergency
                'message': AlertManager.ALERT_TEMPLATES['critical_burnout']['message'],
                'factorContributing': AlertManager.get_primary_factor(score_data),
                'recommendedAction': AlertManager.ALERT_TEMPLATES['critical_burnout']['recommendation']
            })
        
        # Check for high risk
        elif risk_level == 'high':
            primary_factor = AlertManager.get_primary_factor(score_data)
            
            if primary_factor:
                template = AlertManager.ALERT_TEMPLATES.get(
                    f'high_{primary_factor}',
                    AlertManager.ALERT_TEMPLATES['high_stress']
                )
            else:
                template = AlertManager.ALERT_TEMPLATES['high_stress']
            
            alerts.append({
                'userId': user_id,
                'riskLevel': 'high',
                'severity': 2,  # High
                'message': template['message'],
                'factorContributing': primary_factor,
                'recommendedAction': template['recommendation']
            })
        
        # Check for risk level changes
        if previous_risk_level and previous_risk_level != risk_level:
            alerts.append(AlertManager.create_transition_alert(
                user_id, previous_risk_level, risk_level, overall_score
            ))
        
        return alerts
    
    @staticmethod
    def get_primary_factor(score_data: dict) -> str:
        """
        Identify the primary contributing factor
        """
        factors = [
            ('work_hours', score_data.get('work_hours_score', 0)),
            ('stress', score_data.get('stress_level_score', 0)),
            ('sleep', score_data.get('sleep_quality_score', 0)),
            ('breaks', score_data.get('break_frequency_score', 0)),
            ('focus', score_data.get('focus_score', 0) / 10)
        ]
        
        # Find highest factor
        if factors:
            primary = max(factors, key=lambda x: x[1])
            if primary[1] > 5:  # Only flag if significantly high
                return primary[0]
        
        return 'stress'  # Default
    
    @staticmethod
    def create_transition_alert(user_id: str, old_level: str, new_level: str, score: float) -> dict:
        """
        Create alert for risk level transitions
        """
        if old_level == 'low' and new_level == 'moderate':
            message = 'Burnout risk has increased to MODERATE - monitor carefully'
        elif old_level == 'moderate' and new_level == 'high':
            message = 'Burnout risk has escalated to HIGH - intervention recommended'
        elif old_level == 'high' and new_level == 'critical':
            message = 'Burnout risk has reached CRITICAL - immediate action required'
        elif new_level == 'low':
            message = 'Great news! Burnout risk has decreased - continue healthy practices'
        else:
            message = f'Burnout risk has changed from {old_level} to {new_level}'
        
        return {
            'userId': user_id,
            'riskLevel': new_level if new_level in ['high', 'critical'] else 'high',
            'severity': 2 if new_level == 'high' else 3 if new_level == 'critical' else 1,
            'message': message,
            'factorContributing': 'overall_trend',
            'recommendedAction': 'Review your recent activity and consider workload adjustments'
        }
    
    @staticmethod
    def should_escalate_to_manager(risk_level: str, velocity: float) -> bool:
        """
        Determine if alert should be escalated to manager
        """
        # Escalate if critical
        if risk_level == 'critical':
            return True
        
        # Escalate if rapidly worsening
        if velocity > 10:  # Score increasing by >10 per day
            return True
        
        return False
    
    @staticmethod
    def get_personalized_recommendation(score_data: dict) -> str:
        """
        Get personalized recommendation based on top factors
        """
        work_hours = score_data.get('work_hours_score', 0)
        stress = score_data.get('stress_level_score', 0)
        sleep = score_data.get('sleep_quality_score', 0)
        breaks = score_data.get('break_frequency_score', 0)
        focus = score_data.get('focus_score', 0)
        
        if work_hours > 8:
            return 'Reduce daily work hours and take more frequent breaks'
        elif stress > 7:
            return 'Practice stress management techniques like meditation or deep breathing'
        elif sleep > 6:
            return 'Prioritize 7-8 hours of quality sleep each night'
        elif breaks > 7:
            return 'Take a 5-10 minute break every hour to improve work-life balance'
        elif focus < 30:
            return 'Minimize distractions and practice focused work blocks'
        else:
            return 'Maintain current healthy habits and monitor trends'
