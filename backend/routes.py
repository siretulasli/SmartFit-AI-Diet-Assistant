"""
API routes for SmartFit
Handles meals, water tracking, dashboard, and vision endpoints
"""

import os
import uuid
from datetime import datetime, timedelta
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import func

from database import get_db
from models import User, Food, Meal, Water
from schemas import (
    MealCreate, MealResponse, 
    WaterCreate, WaterResponse,
    DashboardStats, VisionResponse, FoodResponse,
    AnalyticsResponse, DaySummary
)

router = APIRouter(prefix="/api", tags=["API"])


# ============== Meal Endpoints ==============

@router.post("/meals/{user_id}", response_model=MealResponse, status_code=status.HTTP_201_CREATED)
def create_meal(user_id: int, meal_data: MealCreate, db: Session = Depends(get_db)):
    """Create a new meal entry for a user."""
    # Verify user exists
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    meal = Meal(
        user_id=user_id,
        food_name=meal_data.food_name,
        calories=meal_data.calories
    )
    db.add(meal)
    db.commit()
    db.refresh(meal)
    
    return meal


@router.get("/meals/{user_id}", response_model=List[MealResponse])
def get_meals(user_id: int, limit: int = 100, db: Session = Depends(get_db)):
    """Get all meals for a user, ordered by most recent."""
    meals = db.query(Meal)\
        .filter(Meal.user_id == user_id)\
        .order_by(Meal.timestamp.desc())\
        .limit(limit)\
        .all()
    return meals


@router.get("/meals/{user_id}/today", response_model=List[MealResponse])
def get_today_meals(user_id: int, db: Session = Depends(get_db)):
    """Get today's meals for a user."""
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    
    meals = db.query(Meal)\
        .filter(Meal.user_id == user_id)\
        .filter(Meal.timestamp >= today_start)\
        .order_by(Meal.timestamp.desc())\
        .all()
    return meals


@router.delete("/meals/{meal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_meal(meal_id: int, db: Session = Depends(get_db)):
    """Delete a meal entry."""
    meal = db.query(Meal).filter(Meal.id == meal_id).first()
    if not meal:
        raise HTTPException(status_code=404, detail="Meal not found")
    
    db.delete(meal)
    db.commit()
    return None


# ============== Water Endpoints ==============

@router.post("/water/{user_id}", response_model=WaterResponse, status_code=status.HTTP_201_CREATED)
def add_water(user_id: int, water_data: WaterCreate, db: Session = Depends(get_db)):
    """Add water intake for a user."""
    # Verify user exists
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    water = Water(
        user_id=user_id,
        ml=water_data.ml
    )
    db.add(water)
    db.commit()
    db.refresh(water)
    
    return water


@router.get("/water/{user_id}", response_model=List[WaterResponse])
def get_water(user_id: int, limit: int = 100, db: Session = Depends(get_db)):
    """Get all water entries for a user."""
    water_logs = db.query(Water)\
        .filter(Water.user_id == user_id)\
        .order_by(Water.timestamp.desc())\
        .limit(limit)\
        .all()
    return water_logs


@router.get("/water/{user_id}/today", response_model=List[WaterResponse])
def get_today_water(user_id: int, db: Session = Depends(get_db)):
    """Get today's water intake for a user."""
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    
    water_logs = db.query(Water)\
        .filter(Water.user_id == user_id)\
        .filter(Water.timestamp >= today_start)\
        .order_by(Water.timestamp.desc())\
        .all()
    return water_logs


@router.get("/water/{user_id}/today/total")
def get_today_water_total(user_id: int, db: Session = Depends(get_db)):
    """Get total water intake for today."""
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    
    total = db.query(func.sum(Water.ml))\
        .filter(Water.user_id == user_id)\
        .filter(Water.timestamp >= today_start)\
        .scalar()
    
    return {"total_ml": total or 0}


@router.delete("/water/{water_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_water(water_id: int, db: Session = Depends(get_db)):
    """Delete a water entry."""
    water = db.query(Water).filter(Water.id == water_id).first()
    if not water:
        raise HTTPException(status_code=404, detail="Water entry not found")
    
    db.delete(water)
    db.commit()
    return None


# ============== Dashboard Endpoint ==============

@router.get("/dashboard/{user_id}", response_model=DashboardStats)
def get_dashboard(user_id: int, db: Session = Depends(get_db)):
    """Get dashboard statistics for a user."""
    # Verify user exists
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    
    # Get today's meals
    meals_today = db.query(Meal)\
        .filter(Meal.user_id == user_id)\
        .filter(Meal.timestamp >= today_start)\
        .order_by(Meal.timestamp.desc())\
        .all()
    
    # Get today's water logs
    water_today = db.query(Water)\
        .filter(Water.user_id == user_id)\
        .filter(Water.timestamp >= today_start)\
        .order_by(Water.timestamp.desc())\
        .all()
    
    # Calculate totals
    total_calories = sum(meal.calories for meal in meals_today)
    total_water = sum(w.ml for w in water_today)
    
    return DashboardStats(
        user_name=user.full_name,
        total_calories_today=total_calories,
        total_water_today=total_water,
        meals_today=meals_today,
        water_logs_today=water_today
    )


# ============== Analytics Endpoint ==============

def get_day_summary(db: Session, user_id: int, date: datetime) -> DaySummary:
    """Get summary for a specific day"""
    day_start = date.replace(hour=0, minute=0, second=0, microsecond=0)
    day_end = day_start + timedelta(days=1)
    
    meals = db.query(Meal).filter(
        Meal.user_id == user_id,
        Meal.timestamp >= day_start,
        Meal.timestamp < day_end
    ).all()
    
    water_logs = db.query(Water).filter(
        Water.user_id == user_id,
        Water.timestamp >= day_start,
        Water.timestamp < day_end
    ).all()
    
    return DaySummary(
        date=day_start.strftime("%Y-%m-%d"),
        total_calories=sum(m.calories for m in meals),
        total_water=sum(w.ml for w in water_logs),
        meal_count=len(meals)
    )


@router.get("/analytics/{user_id}", response_model=AnalyticsResponse)
def get_analytics(user_id: int, lang: str = "en", db: Session = Depends(get_db)):
    """
    Get analytics with daily/weekly summaries and comparisons.
    Provides insights like 'You consumed 10% fewer calories than last week'
    """
    # Verify user exists
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    now = datetime.utcnow()
    
    # Get today and yesterday
    today = get_day_summary(db, user_id, now)
    yesterday = get_day_summary(db, user_id, now - timedelta(days=1))
    
    # Get this week (last 7 days)
    this_week = []
    for i in range(7):
        day = get_day_summary(db, user_id, now - timedelta(days=i))
        this_week.append(day)
    
    # Get last week (days 7-14)
    last_week = []
    for i in range(7, 14):
        day = get_day_summary(db, user_id, now - timedelta(days=i))
        last_week.append(day)
    
    # Calculate comparisons
    calorie_change_vs_yesterday = None
    water_change_vs_yesterday = None
    if yesterday.total_calories > 0:
        calorie_change_vs_yesterday = ((today.total_calories - yesterday.total_calories) / yesterday.total_calories) * 100
    if yesterday.total_water > 0:
        water_change_vs_yesterday = ((today.total_water - yesterday.total_water) / yesterday.total_water) * 100
    
    # Week averages
    this_week_cal_avg = sum(d.total_calories for d in this_week) / 7 if this_week else 0
    last_week_cal_avg = sum(d.total_calories for d in last_week) / 7 if last_week else 0
    this_week_water_avg = sum(d.total_water for d in this_week) / 7 if this_week else 0
    last_week_water_avg = sum(d.total_water for d in last_week) / 7 if last_week else 0
    
    calorie_change_vs_last_week = None
    water_change_vs_last_week = None
    if last_week_cal_avg > 0:
        calorie_change_vs_last_week = ((this_week_cal_avg - last_week_cal_avg) / last_week_cal_avg) * 100
    if last_week_water_avg > 0:
        water_change_vs_last_week = ((this_week_water_avg - last_week_water_avg) / last_week_water_avg) * 100
    
    # Generate insights
    insights = []
    
    if calorie_change_vs_yesterday is not None:
        if calorie_change_vs_yesterday < -5:
            percent = abs(round(calorie_change_vs_yesterday))
            if lang == 'tr':
                insights.append(f"🔥 Bugün dünden %{percent} daha az kalori tükettin!")
            else:
                insights.append(f"🔥 You consumed {percent}% fewer calories than yesterday!")
        elif calorie_change_vs_yesterday > 10:
            percent = round(calorie_change_vs_yesterday)
            if lang == 'tr':
                insights.append(f"⚠️ Bugün dünden %{percent} daha fazla kalori tükettin.")
            else:
                insights.append(f"⚠️ You consumed {percent}% more calories than yesterday.")
    
    if water_change_vs_yesterday is not None:
        if water_change_vs_yesterday > 10:
            if lang == 'tr':
                insights.append("💧 Su tüketimin artıyor, harika!")
            else:
                insights.append("💧 Your water intake is improving, great job!")
        elif water_change_vs_yesterday < -20:
            if lang == 'tr':
                insights.append("💧 Bugün daha fazla su içmeyi unutma!")
            else:
                insights.append("💧 Don't forget to drink more water today!")
    
    if calorie_change_vs_last_week is not None:
        if calorie_change_vs_last_week < -5:
            percent = abs(round(calorie_change_vs_last_week))
            if lang == 'tr':
                insights.append(f"📊 Bu hafta geçen haftaya göre %{percent} daha az kalori tükettin.")
            else:
                insights.append(f"📊 You consumed {percent}% fewer calories this week compared to last week.")
    
    if today.meal_count == 0:
        if lang == 'tr':
            insights.append("🍽️ Bugün henüz öğün kaydetmedin. Kahvaltı yapmayı unutma!")
        else:
            insights.append("🍽️ No meals logged today yet. Don't forget to have breakfast!")
    elif today.meal_count >= 3:
        if lang == 'tr':
            insights.append("✅ Bugün düzenli öğün tükettin, aferin!")
        else:
            insights.append("✅ You've had regular meals today, well done!")
    
    return AnalyticsResponse(
        today=today,
        yesterday=yesterday,
        this_week=this_week,
        last_week=last_week,
        calorie_change_vs_yesterday=round(calorie_change_vs_yesterday, 1) if calorie_change_vs_yesterday else None,
        calorie_change_vs_last_week=round(calorie_change_vs_last_week, 1) if calorie_change_vs_last_week else None,
        water_change_vs_yesterday=round(water_change_vs_yesterday, 1) if water_change_vs_yesterday else None,
        water_change_vs_last_week=round(water_change_vs_last_week, 1) if water_change_vs_last_week else None,
        insights=insights
    )


# ============== Food Database Endpoints ==============

@router.get("/foods", response_model=List[FoodResponse])
def get_foods(search: str = None, limit: int = 50, db: Session = Depends(get_db)):
    """Get foods from the database, optionally filtered by search term."""
    query = db.query(Food)
    
    if search:
        query = query.filter(Food.name.contains(search.lower()))
    
    foods = query.order_by(Food.name).limit(limit).all()
    return foods


@router.get("/foods/{food_id}", response_model=FoodResponse)
def get_food(food_id: int, db: Session = Depends(get_db)):
    """Get a specific food by ID."""
    food = db.query(Food).filter(Food.id == food_id).first()
    if not food:
        raise HTTPException(status_code=404, detail="Food not found")
    return food


# ============== Vision Endpoint ==============

# Create uploads directory if it doesn't exist
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/vision", response_model=VisionResponse)
async def analyze_image(file: UploadFile = File(...)):
    """
    Vision endpoint for food image analysis.
    Analyzes uploaded image using color-based food detection.
    """
    from vision import save_and_analyze
    
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/jpg", "image/webp"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type. Allowed: {', '.join(allowed_types)}"
        )
    
    # Read and validate size
    contents = await file.read()
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large. Maximum 10MB")
    
    # Analyze using vision module
    result = save_and_analyze(contents, file.filename, UPLOAD_DIR)
    
    detected_names = [f"{f['name']} ({f['calories']} cal)" for f in result['detected_foods']]
    
    return VisionResponse(
        success=result['success'],
        message=result['message'],
        detected_items=detected_names,
        filename=os.path.basename(result.get('saved_path', ''))
    )


@router.post("/vision/analyze/{user_id}", response_model=VisionResponse)
async def analyze_and_classify(user_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    """
    Upload image and classify food category.
    """
    from vision import save_and_analyze
    
    print(f"📷 Vision API called for user {user_id}, file: {file.filename}")
    
    # Verify user exists
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/jpg", "image/webp"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail=f"Invalid file type: {file.content_type}")
    
    try:
        # Read and validate size
        contents = await file.read()
        print(f"📷 File size: {len(contents)} bytes")
        
        if len(contents) > 10 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="File too large. Maximum 10MB")
        
        # Classify food category
        result = save_and_analyze(contents, file.filename, UPLOAD_DIR)
        print(f"📷 Classification result: {result}")
        
        return VisionResponse(
            success=result.get('success', False),
            message=result.get('message', 'Analysis complete'),
            detected_category=result.get('detected_category', 'unknown'),
            confidence=result.get('confidence', 0.0),
            image_used_as_support=True,
            detected_items=[],
            filename=os.path.basename(result.get('saved_path', ''))
        )
    except Exception as e:
        print(f"❌ Vision API error: {e}")
        import traceback
        traceback.print_exc()
        return VisionResponse(
            success=False,
            message=f"Image analysis error: {str(e)}",
            detected_category="unknown",
            confidence=0.0,
            image_used_as_support=True,
            detected_items=[],
            filename=""
        )

