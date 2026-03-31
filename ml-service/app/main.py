from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from contextlib import asynccontextmanager
from apscheduler.schedulers.background import BackgroundScheduler
from datetime import datetime
from typing import Dict
import logging
from app.config.settings import (
    ENV, DEBUG, LOG_LEVEL, PORT, APSCHEDULER_ENABLED, JOB_SCHEDULES
)
from app.models.burnout_scorer import BurnoutScorer

# Configure logging
logging.basicConfig(level=LOG_LEVEL)
logger = logging.getLogger(__name__)

# Background scheduler
scheduler = BackgroundScheduler()

# Request/Response models
class ActivityDataRequest(BaseModel):
    work_hours: float = 8
    stress_level: float = 5
    sleep_hours: float = 7
    sleep_quality: float = 5
    breaks_taken: int = 0
    keyboard_events: int = 0
    mouse_events: int = 0
    active_duration_mins: int = 480
    activity_intensity: float = 50

class ScoreResponse(BaseModel):
    overall_score: float
    risk_level: str
    factors: Dict
    timestamp: str

# Background job functions
def hourly_scoring_job():
    logger.info("[JOB] Hourly scoring calculation started")
    # TODO: Query activity logs from past hour, calculate scores, save to DB

def daily_aggregation_job():
    logger.info("[JOB] Daily aggregation started")
    # TODO: Aggregate hourly scores into daily summary

def trend_calculation_job():
    logger.info("[JOB] Trend calculation started")
    # TODO: Calculate 7-day trends with velocity analysis

def forecast_update_job():
    logger.info("[JOB] Forecast update started")
    # TODO: Run ARIMA/Prophet models for 30-day forecast

def alert_generation_job():
    logger.info("[JOB] Alert generation started")
    # TODO: Generate alerts for high/critical risk users

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    if APSCHEDULER_ENABLED:
        logger.info("[STARTUP] Configuring background job scheduler...")
        
        try:
            scheduler.add_job(
                hourly_scoring_job,
                'cron',
                hour='*',
                minute='0',
                id='hourly_scoring',
                name='Hourly Burnout Score Calculation'
            )
            
            scheduler.add_job(
                daily_aggregation_job,
                'cron',
                hour='23',
                minute='59',
                id='daily_aggregation',
                name='Daily Metrics Aggregation'
            )
            
            scheduler.add_job(
                trend_calculation_job,
                'cron',
                hour='1',
                minute='0',
                day_of_week='6',
                id='trend_calculation',
                name='Trend Analysis'
            )
            
            scheduler.add_job(
                forecast_update_job,
                'cron',
                hour='2',
                minute='0',
                day_of_month='1',
                id='forecast_update',
                name='30-Day Burnout Forecast'
            )
            
            scheduler.add_job(
                alert_generation_job,
                'cron',
                hour='*/6',
                minute='0',
                id='alert_generation',
                name='Alert Generation'
            )
            
            scheduler.start()
            logger.info("[STARTUP] Background job scheduler started with 5 jobs")
        except Exception as e:
            logger.error(f"[SCHEDULER ERROR] {str(e)}")
    
    logger.info(f"[STARTUP] ML Service running on port {PORT} ({ENV} mode)")
    
    yield
    
    # Shutdown
    if scheduler.running:
        scheduler.shutdown()
    logger.info("[SHUTDOWN] ML Service stopped")

# Create FastAPI app
app = FastAPI(
    title="Burnout Detector ML Service",
    description="Real-time burnout scoring, monitoring, and forecasting",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health check endpoint
@app.get("/health")
async def health_check():
    """Service health check"""
    return {
        "status": "ok",
        "service": "burnout-detector-ml",
        "environment": ENV,
        "scheduler_running": scheduler.running if APSCHEDULER_ENABLED else False
    }

# Scoring endpoints
@app.post("/ml/calculate-burnout", response_model=ScoreResponse)
async def calculate_burnout(data: ActivityDataRequest):
    """
    Calculate burnout score from activity data
    
    Returns:
        - overall_score: 0-100 burnout score
        - risk_level: low, moderate, high, critical
        - factors: Individual factor scores (0-10 each)
        - timestamp: UTC timestamp of calculation
    """
    try:
        activity_dict = data.dict()
        score, factors, risk_level = BurnoutScorer.calculate_burnout_score(activity_dict)
        
        return ScoreResponse(
            overall_score=score,
            risk_level=risk_level,
            factors={k: round(float(v), 2) for k, v in factors.items()},
            timestamp=datetime.utcnow().isoformat()
        )
    except Exception as e:
        logger.error(f"[Scoring Error] {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ml/batch-score")
async def batch_score(scores_data: list[ActivityDataRequest]):
    """Calculate scores for multiple activity data points"""
    try:
        results = []
        for data in scores_data:
            activity_dict = data.dict()
            score, factors, risk_level = BurnoutScorer.calculate_burnout_score(activity_dict)
            results.append({
                "overall_score": round(score, 2),
                "risk_level": risk_level,
                "factors": {k: round(float(v), 2) for k, v in factors.items()},
                "timestamp": datetime.utcnow().isoformat()
            })
        return {"results": results, "count": len(results)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Status endpoint
@app.get("/status/jobs")
async def job_status():
    """Get background job status"""
    if not scheduler.running:
        return {"status": "scheduler_not_running"}
    
    jobs = []
    for job in scheduler.get_jobs():
        jobs.append({
            "id": job.id,
            "name": job.name,
            "next_run_time": str(job.next_run_time) if job.next_run_time else None,
            "trigger": str(job.trigger)
        })
    
    return {"jobs": jobs, "total": len(jobs)}

# Algorithm info
@app.get("/ml/algorithm-info")
async def algorithm_info():
    """Get information about the burnout scoring algorithm"""
    return {
        "version": "1.0.0",
        "model": "5-Factor Burnout Detector",
        "factors": {
            "work_hours": {"weight": 0.20, "description": "Daily work hours (optimal: 8)"},
            "stress_level": {"weight": 0.25, "description": "User-reported stress + activity intensity"},
            "sleep_quality": {"weight": 0.25, "description": "Sleep hours and quality"},
            "break_frequency": {"weight": 0.15, "description": "Breaks taken per work duration"},
            "focus_score": {"weight": 0.15, "description": "Concentration level from activity metrics"}
        },
        "risk_levels": {
            "low": "0-30",
            "moderate": "30-60",
            "high": "60-80",
            "critical": "80-100"
        },
        "last_updated": "2026-03-30"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=PORT,
        reload=DEBUG,
        log_level=LOG_LEVEL.lower()
    )
