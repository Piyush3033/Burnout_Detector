from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class ActivityLogSchema(BaseModel):
    userId: str
    keyboardEvents: int = Field(ge=0)
    mouseEvents: int = Field(ge=0)
    activeWindow: Optional[str] = None
    cpuUsage: float = Field(ge=0, le=100)
    memoryUsage: float = Field(ge=0, le=100)
    isBreakTime: bool = False
    breakDuration: int = Field(ge=0)
    activityIntensity: int = Field(ge=0, le=10)

class BurnoutScoreSchema(BaseModel):
    userId: str
    workHoursScore: float = Field(ge=0, le=10)
    stressLevelScore: float = Field(ge=0, le=10)
    sleepQualityScore: float = Field(ge=0, le=10)
    breakFrequencyScore: float = Field(ge=0, le=10)
    focusScore: float = Field(ge=0, le=100)
    overallBurnoutScore: float = Field(ge=0, le=100)
    riskLevel: str

class AlertSchema(BaseModel):
    userId: str
    riskLevel: str
    message: str
    factorContributing: str
    recommendedAction: str
    severity: int = Field(ge=1, le=3)

class TrendSchema(BaseModel):
    scoreHistory: List[float]
    trend: str
    velocity: float
    avgScore: float

class ForecastSchema(BaseModel):
    predictedScores: List[float]
    predictedRiskLevel: str
    confidenceScore: float
    regressionModel: str
