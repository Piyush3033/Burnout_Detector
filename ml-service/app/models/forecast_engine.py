import numpy as np
from datetime import datetime, timedelta
from sklearn.linear_model import LinearRegression
from app.config.settings import RISK_THRESHOLDS

class ForecastEngine:
    """
    30-day burnout forecast using linear regression
    """
    
    @staticmethod
    def forecast_30_days(scores_history: list, days_to_forecast: int = 30) -> dict:
        """
        Generate 30-day burnout forecast using linear regression
        """
        if not scores_history or len(scores_history) < 3:
            return {
                'predictedScores': [],
                'predictedRiskLevel': 'unknown',
                'confidenceScore': 0,
                'regressionModel': 'insufficient_data',
                'predictionDate': datetime.now().isoformat()
            }
        
        try:
            scores_array = np.array(scores_history, dtype=float)
            
            # Create X (days) and y (scores)
            x = np.arange(len(scores_array)).reshape(-1, 1)
            y = scores_array
            
            # Fit linear regression
            model = LinearRegression()
            model.fit(x, y)
            
            # Generate predictions for next 30 days
            future_x = np.arange(len(scores_array), len(scores_array) + days_to_forecast).reshape(-1, 1)
            predictions = model.predict(future_x)
            
            # Clamp predictions to 0-100 range
            predictions = np.clip(predictions, 0, 100)
            
            # Determine predicted risk level (using last predicted day)
            final_predicted_score = float(predictions[-1])
            predicted_risk_level = ForecastEngine.get_risk_level(final_predicted_score)
            
            # Calculate R² score (confidence)
            r_squared = model.score(x, y)
            confidence = max(0, min(100, float(r_squared * 100)))
            
            return {
                'predictedScores': [round(float(p), 2) for p in predictions],
                'predictedRiskLevel': predicted_risk_level,
                'confidenceScore': round(confidence, 2),
                'regressionModel': 'linear',
                'predictionDate': datetime.now().isoformat(),
                'slope': round(float(model.coef_[0]), 4),
                'intercept': round(float(model.intercept_), 2)
            }
        
        except Exception as e:
            print(f"[FORECAST ERROR] {str(e)}")
            return {
                'predictedScores': [],
                'predictedRiskLevel': 'error',
                'confidenceScore': 0,
                'regressionModel': 'error',
                'predictionDate': datetime.now().isoformat()
            }
    
    @staticmethod
    def get_risk_level(score: float) -> str:
        """
        Get risk level for a given score
        """
        for level, (min_score, max_score) in RISK_THRESHOLDS.items():
            if min_score <= score <= max_score:
                return level
        return 'unknown'
    
    @staticmethod
    def predict_intervention_day(scores_history: list, critical_threshold: float = 76) -> int:
        """
        Predict when burnout will reach critical level
        Returns day number or -1 if not predicted to reach threshold
        """
        if not scores_history or len(scores_history) < 3:
            return -1
        
        try:
            scores_array = np.array(scores_history, dtype=float)
            x = np.arange(len(scores_array)).reshape(-1, 1)
            y = scores_array
            
            model = LinearRegression()
            model.fit(x, y)
            
            # Check next 30 days
            for day in range(1, 31):
                predicted = model.predict([[len(scores_array) + day - 1]])[0]
                if predicted >= critical_threshold:
                    return day
            
            return -1
        
        except Exception as e:
            print(f"[INTERVENTION PREDICTION ERROR] {str(e)}")
            return -1
    
    @staticmethod
    def get_forecast_summary(scores_history: list) -> dict:
        """
        Get comprehensive forecast summary
        """
        forecast = ForecastEngine.forecast_30_days(scores_history)
        intervention_day = ForecastEngine.predict_intervention_day(scores_history)
        
        current_score = scores_history[-1] if scores_history else 0
        final_predicted = forecast['predictedScores'][-1] if forecast['predictedScores'] else current_score
        score_change = final_predicted - current_score
        
        return {
            'currentScore': round(current_score, 2),
            'finalPredictedScore': round(final_predicted, 2),
            'scoreChange': round(score_change, 2),
            'trend': 'improving' if score_change < -5 else 'worsening' if score_change > 5 else 'stable',
            'predictedRiskLevel': forecast['predictedRiskLevel'],
            'confidenceScore': forecast['confidenceScore'],
            'interventionNeededDay': intervention_day,
            'forecast': forecast['predictedScores']
        }
