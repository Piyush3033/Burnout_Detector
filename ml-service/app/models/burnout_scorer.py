import numpy as np
from typing import Dict, Tuple

class BurnoutScorer:
    """
    5-Factor Burnout Scoring Algorithm
    
    Factors:
    - Work Hours (20%): Hours worked per day
    - Stress Level (25%): User-reported or inferred stress
    - Sleep Quality (25%): Hours slept and quality
    - Break Frequency (15%): Breaks taken throughout day
    - Focus Score (15%): Concentration/productivity measure
    """
    
    WEIGHTS = {
        'work_hours': 0.20,
        'stress_level': 0.25,
        'sleep_quality': 0.25,
        'break_frequency': 0.15,
        'focus_score': 0.15
    }
    
    @staticmethod
    def normalize_score(value: float, min_val: float = 0, max_val: float = 10) -> float:
        """Normalize value to 0-10 scale"""
        if max_val == min_val:
            return 5.0
        normalized = ((value - min_val) / (max_val - min_val)) * 10
        return max(0, min(10, normalized))
    
    @staticmethod
    def calculate_work_hours_score(hours: float) -> float:
        """Calculate work hours factor (0-10)"""
        # Optimal: 8 hours, penalty for <6 or >12 hours
        if hours <= 0:
            return 0
        if hours < 6:
            return hours / 6 * 5  # 0-5 for underwork
        if 6 <= hours <= 9:
            return 2  # Sweet spot, low burnout
        if 9 < hours <= 12:
            return 2 + ((hours - 9) / 3) * 4  # 2-6 for moderate overwork
        return min(10, 2 + ((hours - 9) / 3) * 4)  # Cap at 10
    
    @staticmethod
    def calculate_stress_score(stress_level: float, activity_intensity: float) -> float:
        """Calculate stress factor (0-10)"""
        # stress_level: user-reported 1-10
        # activity_intensity: derived from keyboard/mouse/app usage intensity
        user_stress = BurnoutScorer.normalize_score(stress_level, 1, 10)
        derived_stress = BurnoutScorer.normalize_score(activity_intensity, 0, 100)
        return (user_stress * 0.6 + derived_stress * 0.4)
    
    @staticmethod
    def calculate_sleep_quality_score(hours_slept: float, sleep_quality: float) -> float:
        """Calculate sleep quality factor (0-10)"""
        # hours_slept: hours of sleep last night
        # sleep_quality: user-reported 1-10
        
        # Hours normalization: optimal 7-9 hours
        if hours_slept < 4:
            hours_score = 8 + (hours_slept / 4) * 2
        elif 4 <= hours_slept <= 7:
            hours_score = 8 - ((7 - hours_slept) / 3) * 6
        elif 7 <= hours_slept <= 9:
            hours_score = 2
        else:
            hours_score = 2 + ((hours_slept - 9) / 3) * 3
        
        quality_score = BurnoutScorer.normalize_score(sleep_quality, 1, 10)
        return max(0, min(10, (hours_score * 0.6 + quality_score * 0.4)))
    
    @staticmethod
    def calculate_break_frequency_score(breaks_taken: int, total_hours: float) -> float:
        """Calculate break frequency factor (0-10)"""
        if total_hours <= 0:
            return 5
        
        # Recommended: 1 break per 2 hours
        expected_breaks = total_hours / 2
        if breaks_taken >= expected_breaks:
            return 1  # Good break pattern
        elif breaks_taken == 0:
            return 10  # No breaks = high burnout
        else:
            ratio = breaks_taken / expected_breaks
            return 10 - (ratio * 9)  # Scale 1-10
    
    @staticmethod
    def calculate_focus_score(keyboard_events: int, mouse_events: int, breaks: int, duration_mins: int) -> float:
        """Calculate focus score (0-10)"""
        if duration_mins <= 0:
            return 5
        
        # Activity intensity: events per minute
        total_events = keyboard_events + mouse_events
        events_per_min = total_events / duration_mins if duration_mins > 0 else 0
        
        # Optimal: 5-15 events per minute, indicating focused work
        if events_per_min < 2:
            focus = 8  # Likely idle
        elif 2 <= events_per_min <= 15:
            focus = 2 + (events_per_min / 15) * 3  # 2-5 for active focus
        else:
            focus = 5 + ((events_per_min - 15) / 30) * 5  # 5-10 for excessive activity (unfocused)
        
        return min(10, max(1, focus))
    
    @classmethod
    def calculate_burnout_score(cls, activity_data: Dict) -> Tuple[float, Dict[str, float], str]:
        """
        Calculate overall burnout score from activity data
        
        Args:
            activity_data: {
                'work_hours': float,
                'stress_level': float (1-10),
                'sleep_hours': float,
                'sleep_quality': float (1-10),
                'breaks_taken': int,
                'keyboard_events': int,
                'mouse_events': int,
                'active_duration_mins': int,
                'activity_intensity': float (0-100)
            }
        
        Returns:
            (overall_score: float, factors: Dict, risk_level: str)
        """
        
        factors = {}
        
        # Calculate individual factors
        factors['work_hours'] = cls.calculate_work_hours_score(
            activity_data.get('work_hours', 8)
        )
        
        factors['stress_level'] = cls.calculate_stress_score(
            activity_data.get('stress_level', 5),
            activity_data.get('activity_intensity', 50)
        )
        
        factors['sleep_quality'] = cls.calculate_sleep_quality_score(
            activity_data.get('sleep_hours', 7),
            activity_data.get('sleep_quality', 5)
        )
        
        factors['break_frequency'] = cls.calculate_break_frequency_score(
            activity_data.get('breaks_taken', 0),
            activity_data.get('work_hours', 8)
        )
        
        factors['focus_score'] = cls.calculate_focus_score(
            activity_data.get('keyboard_events', 0),
            activity_data.get('mouse_events', 0),
            activity_data.get('breaks_taken', 0),
            activity_data.get('active_duration_mins', 480)
        )
        
        # Calculate weighted average (0-10 scale)
        weighted_score = (
            factors['work_hours'] * cls.WEIGHTS['work_hours'] +
            factors['stress_level'] * cls.WEIGHTS['stress_level'] +
            factors['sleep_quality'] * cls.WEIGHTS['sleep_quality'] +
            factors['break_frequency'] * cls.WEIGHTS['break_frequency'] +
            factors['focus_score'] * cls.WEIGHTS['focus_score']
        )
        
        # Convert to 0-100 scale
        overall_score = weighted_score * 10
        
        # Determine risk level
        if overall_score < 30:
            risk_level = 'low'
        elif overall_score < 60:
            risk_level = 'moderate'
        elif overall_score < 80:
            risk_level = 'high'
        else:
            risk_level = 'critical'
        
        return overall_score, factors, risk_level
