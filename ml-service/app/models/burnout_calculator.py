import numpy as np
from datetime import datetime, timedelta
from app.config.settings import BURNOUT_WEIGHTS, RISK_THRESHOLDS

class BurnoutCalculator:
    """
    5-Factor Burnout Scoring Algorithm
    
    Score = (Work Hours × 0.20) + (Stress × 0.25) + (Sleep × 0.25) 
            + (Breaks × 0.15) + (Focus × 0.15)
    """
    
    @staticmethod
    def calculate_work_hours_score(daily_hours: float) -> float:
        """
        Calculate work hours factor (0-10 scale)
        - 0-4 hours: Score 0 (underutilized)
        - 4-8 hours: Score 2-5 (optimal)
        - 8-10 hours: Score 5-8 (extended)
        - 10+ hours: Score 10 (extreme overwork)
        """
        if daily_hours <= 0:
            return 0
        elif daily_hours <= 4:
            return 0
        elif daily_hours <= 8:
            return (daily_hours - 4) * (3 / 4)  # Linear 0-3 range
        elif daily_hours <= 10:
            return 5 + (daily_hours - 8) * 1.5  # Linear 5-8 range
        else:
            return min(10, 8 + (daily_hours - 10) * 0.5)  # Cap at 10
    
    @staticmethod
    def calculate_stress_score(
        user_reported_stress: float,
        rapid_switching: int = 0,
        continuous_work_hours: int = 0,
        off_hours_activity: bool = False
    ) -> float:
        """
        Calculate stress factor (0-10 scale)
        Components:
        - User-reported stress (1-10)
        - Rapid context switching (>20 switches/hour): +2
        - Continuous work without breaks: +3
        - Off-hours activity: +1
        """
        score = user_reported_stress
        
        if rapid_switching > 20:
            score += 2
        
        if continuous_work_hours >= 4:
            score += 3
        elif continuous_work_hours >= 2:
            score += 1.5
        
        if off_hours_activity:
            score += 1
        
        return min(10, score)
    
    @staticmethod
    def calculate_sleep_quality_score(sleep_hours: float) -> float:
        """
        Calculate sleep quality factor (0-10 scale, inverted)
        - 10 hours: Score 0 (excellent recovery)
        - 7-8 hours: Score 2-3 (good)
        - 6-7 hours: Score 4-6 (moderate)
        - 5-6 hours: Score 7-8 (poor)
        - <5 hours: Score 10 (critical)
        
        Inverted logic: Higher sleep = lower burnout contribution
        """
        if sleep_hours >= 10:
            return 0
        elif sleep_hours >= 8:
            return (10 - sleep_hours) * 1.5  # Linear 0-3
        elif sleep_hours >= 7:
            return 2 + (8 - sleep_hours) * 1  # Linear 2-3
        elif sleep_hours >= 6:
            return 4 + (7 - sleep_hours) * 2  # Linear 4-6
        elif sleep_hours >= 5:
            return 7 + (6 - sleep_hours) * 1  # Linear 7-8
        else:
            return 10  # Critical sleep deprivation
    
    @staticmethod
    def calculate_break_frequency_score(breaks_per_8_hours: int, total_break_minutes: int) -> float:
        """
        Calculate break frequency factor (0-10 scale)
        - 1+ break per hour: Score 0 (healthy)
        - 1 break per 2 hours: Score 3-4
        - 1 break per 3-4 hours: Score 6-7
        - No breaks for 4+ hours: Score 10 (break deprivation)
        """
        avg_hours_between_breaks = 8 / max(breaks_per_8_hours, 1)
        
        if breaks_per_8_hours >= 8:
            return 0
        elif breaks_per_8_hours >= 4:
            return 2 + (4 - breaks_per_8_hours) * 0.5
        elif breaks_per_8_hours >= 2:
            return 4 + (4 - breaks_per_8_hours)
        elif breaks_per_8_hours == 1:
            return 8
        else:
            return 10
    
    @staticmethod
    def calculate_focus_score(
        deep_work_sessions: int,
        context_switches: int,
        interruptions_per_hour: float
    ) -> float:
        """
        Calculate focus factor (0-100 scale)
        - Continuous focus >50 min: +20 points
        - Focus blocks 20-50 min: +10 points
        - Frequent interruptions (<5 min between tasks): -30 points
        - Multi-app switching: -10 to -20 points
        """
        score = 50  # Base score
        
        # Deep work sessions boost
        score += deep_work_sessions * 20
        
        # Context switches penalty
        score -= min(context_switches * 2, 30)
        
        # Interruption frequency penalty
        if interruptions_per_hour > 5:
            score -= 30
        elif interruptions_per_hour > 2:
            score -= 15
        
        # Cap at 0-100
        return max(0, min(100, score))
    
    @staticmethod
    def calculate_overall_score(
        work_hours_score: float,
        stress_score: float,
        sleep_score: float,
        breaks_score: float,
        focus_score: float
    ) -> dict:
        """
        Calculate overall burnout score (0-100)
        Formula: (Work Hours × 0.20) + (Stress × 0.25) + (Sleep × 0.25) 
                 + (Breaks × 0.15) + (Focus × 0.15)
        """
        # Normalize focus score to 0-10 range for calculation
        normalized_focus = (focus_score / 100) * 10
        
        overall_score = (
            (work_hours_score * BURNOUT_WEIGHTS['work_hours']) +
            (stress_score * BURNOUT_WEIGHTS['stress']) +
            (sleep_score * BURNOUT_WEIGHTS['sleep']) +
            (breaks_score * BURNOUT_WEIGHTS['breaks']) +
            (normalized_focus * BURNOUT_WEIGHTS['focus'])
        ) * 10  # Scale to 0-100
        
        # Determine risk level
        risk_level = 'low'
        for level, (min_score, max_score) in RISK_THRESHOLDS.items():
            if min_score <= overall_score <= max_score:
                risk_level = level
                break
        
        return {
            'work_hours_score': round(work_hours_score, 2),
            'stress_level_score': round(stress_score, 2),
            'sleep_quality_score': round(sleep_score, 2),
            'break_frequency_score': round(breaks_score, 2),
            'focus_score': round(focus_score, 2),
            'overall_burnout_score': round(overall_score, 2),
            'risk_level': risk_level,
            'calculation': {
                'formula': 'Weighted 5-factor model',
                'weights': BURNOUT_WEIGHTS
            }
        }
