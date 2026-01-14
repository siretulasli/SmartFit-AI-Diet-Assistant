"""
SmartFit User Progress Tracking & Feedback Loop
Handles progress submissions and triggers recommendation adjustments
"""

from datetime import datetime, timedelta
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field

from database import get_db
from models import UserProgress, UserProfile, User, DietRecommendation
from ml_recommender import get_hybrid_recommendation, adjust_recommendation_from_progress, save_recommendation_to_db

router = APIRouter(prefix="/api/progress", tags=["Progress Tracking"])


# ============== Schemas ==============

class ProgressCreate(BaseModel):
    """Schema for submitting user progress"""
    weight: float = Field(..., ge=30, le=300, description="Current weight in kg")
    energy_level: str = Field(..., pattern="^(low|normal|high)$", description="Energy level: low, normal, or high")
    adherence: int = Field(..., ge=0, le=100, description="Diet adherence percentage (0-100)")


class ProgressResponse(BaseModel):
    """Schema for progress submission response"""
    id: int
    weight: float
    energy_level: str
    adherence: int
    weight_change: Optional[float]
    week_number: int
    message: str
    adjustments: Optional[List[str]] = None


class ProgressHistoryItem(BaseModel):
    """Schema for progress history item"""
    id: int
    weight: float
    energy_level: str
    adherence: int
    weight_change: Optional[float]
    week_number: int
    timestamp: datetime


# ============== Endpoints ==============

@router.post("/{user_id}", response_model=ProgressResponse)
async def submit_progress(
    user_id: int,
    progress: ProgressCreate,
    lang: str = 'en',
    db: Session = Depends(get_db)
):
    """
    Submit weekly progress report.
    This triggers the feedback loop to potentially adjust recommendations.
    """
    # Verify user exists
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get last progress entry
    last_progress = db.query(UserProgress).filter(
        UserProgress.user_id == user_id
    ).order_by(UserProgress.timestamp.desc()).first()
    
    # Calculate weight change
    weight_change = None
    if last_progress:
        weight_change = round(progress.weight - last_progress.weight, 2)
    
    # Calculate week number
    first_progress = db.query(UserProgress).filter(
        UserProgress.user_id == user_id
    ).order_by(UserProgress.timestamp.asc()).first()
    
    if first_progress:
        days_since_start = (datetime.utcnow() - first_progress.timestamp).days
        week_number = (days_since_start // 7) + 1
    else:
        week_number = 1
    
    # Create progress entry
    new_progress = UserProgress(
        user_id=user_id,
        weight=progress.weight,
        energy_level=progress.energy_level,
        adherence=progress.adherence,
        weight_change=weight_change,
        week_number=week_number
    )
    
    db.add(new_progress)
    db.commit()
    db.refresh(new_progress)
    
    # Check if we need to adjust recommendation
    adjustments = []
    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    
    if profile:
        # Get current recommendation
        current_rec = get_hybrid_recommendation(db, profile, lang)
        
        # Check for adjustments based on progress
        adjusted_rec = adjust_recommendation_from_progress(db, user_id, current_rec, lang)
        
        if 'adjustments' in adjusted_rec:
            adjustments = adjusted_rec['adjustments']
    
    # Generate feedback message
    if lang == 'tr':
        if weight_change is not None and weight_change < 0:
            message = f"Harika! {abs(weight_change)} kg verdiniz. Devam edin!"
        elif weight_change is not None and weight_change > 0:
            message = f"Bu hafta {weight_change} kg aldınız. Motivasyonunuzu kaybetmeyin!"
        else:
            message = "İlerlemeniz kaydedildi. İlk haftanız!"
    else:
        if weight_change is not None and weight_change < 0:
            message = f"Great! You lost {abs(weight_change)} kg. Keep it up!"
        elif weight_change is not None and weight_change > 0:
            message = f"You gained {weight_change} kg this week. Stay motivated!"
        else:
            message = "Progress recorded. This is your first week!"
    
    return ProgressResponse(
        id=new_progress.id,
        weight=new_progress.weight,
        energy_level=new_progress.energy_level,
        adherence=new_progress.adherence,
        weight_change=weight_change,
        week_number=week_number,
        message=message,
        adjustments=adjustments if adjustments else None
    )


@router.get("/{user_id}/history", response_model=List[ProgressHistoryItem])
async def get_progress_history(
    user_id: int,
    limit: int = 12,
    db: Session = Depends(get_db)
):
    """
    Get user's progress history.
    """
    progress_logs = db.query(UserProgress).filter(
        UserProgress.user_id == user_id
    ).order_by(UserProgress.timestamp.desc()).limit(limit).all()
    
    return [
        ProgressHistoryItem(
            id=p.id,
            weight=p.weight,
            energy_level=p.energy_level,
            adherence=p.adherence,
            weight_change=p.weight_change,
            week_number=p.week_number or 1,
            timestamp=p.timestamp
        )
        for p in progress_logs
    ]


@router.get("/{user_id}/summary")
async def get_progress_summary(
    user_id: int,
    lang: str = 'en',
    db: Session = Depends(get_db)
):
    """
    Get summary of user's progress with insights.
    """
    # Get all progress logs
    progress_logs = db.query(UserProgress).filter(
        UserProgress.user_id == user_id
    ).order_by(UserProgress.timestamp.asc()).all()
    
    if not progress_logs:
        return {
            "total_weeks": 0,
            "message": "No progress data yet" if lang == 'en' else "Henüz ilerleme verisi yok"
        }
    
    total_weeks = progress_logs[-1].week_number or len(progress_logs)
    starting_weight = progress_logs[0].weight
    current_weight = progress_logs[-1].weight
    total_change = round(current_weight - starting_weight, 2)
    
    avg_adherence = sum(p.adherence for p in progress_logs) / len(progress_logs)
    
    # Count energy levels
    energy_counts = {'low': 0, 'normal': 0, 'high': 0}
    for p in progress_logs:
        energy_counts[p.energy_level] = energy_counts.get(p.energy_level, 0) + 1
    
    dominant_energy = max(energy_counts, key=energy_counts.get)
    
    # Generate insight
    if lang == 'tr':
        if total_change < 0:
            insight = f"Tebrikler! {total_weeks} haftada {abs(total_change)} kg verdiniz."
        elif total_change > 0:
            insight = f"{total_weeks} haftada {total_change} kg aldınız."
        else:
            insight = f"{total_weeks} haftadır kilonuzu koruyorsunuz."
    else:
        if total_change < 0:
            insight = f"Congratulations! You lost {abs(total_change)} kg in {total_weeks} weeks."
        elif total_change > 0:
            insight = f"You gained {total_change} kg in {total_weeks} weeks."
        else:
            insight = f"You've maintained your weight for {total_weeks} weeks."
    
    return {
        "total_weeks": total_weeks,
        "starting_weight": starting_weight,
        "current_weight": current_weight,
        "total_change": total_change,
        "average_adherence": round(avg_adherence, 1),
        "dominant_energy": dominant_energy,
        "insight": insight,
        "entries": len(progress_logs)
    }
