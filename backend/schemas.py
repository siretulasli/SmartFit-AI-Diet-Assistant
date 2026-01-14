"""
Pydantic schemas for request/response validation
"""

from datetime import datetime
from typing import List, Optional, Any
from pydantic import BaseModel, Field


# ============== User Schemas ==============

class UserBase(BaseModel):
    email: str = Field(..., min_length=5, max_length=100)
    full_name: str = Field(..., min_length=2, max_length=100)


class UserCreate(UserBase):
    password: str = Field(..., min_length=6, max_length=100)


class UserLogin(BaseModel):
    email: str = Field(..., min_length=5, max_length=100)
    password: str = Field(..., min_length=1)


class UserResponse(UserBase):
    id: int
    created_at: datetime
    profile_completed: bool = False

    class Config:
        orm_mode = True


class PasswordChange(BaseModel):
    current_password: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=6, max_length=100)


# ============== Profile Schemas ==============

class ProfileCreate(BaseModel):
    height: Optional[float] = Field(None, gt=0, le=300)  # cm
    weight: Optional[float] = Field(None, gt=0, le=500)  # kg
    age: Optional[int] = Field(None, gt=0, le=150)
    gender: Optional[str] = None  # male, female, other
    smoking: bool = False
    activity_level: Optional[str] = None  # sedentary, light, moderate, active, very_active
    lifestyle: Optional[str] = None
    diet_type: Optional[str] = None  # normal, vegetarian, vegan, keto
    allergies: Optional[str] = None
    medications: Optional[str] = None
    health_conditions: Optional[str] = None
    goal: Optional[str] = None  # lose_weight, gain_muscle, maintain


class ProfileResponse(ProfileCreate):
    id: int
    user_id: int
    daily_calorie_target: Optional[int] = None
    created_at: datetime

    class Config:
        orm_mode = True


class ProfileWithRecommendation(ProfileResponse):
    bmi: Optional[float] = None
    bmi_category: Optional[str] = None
    bmr: Optional[int] = None  # Basal Metabolic Rate
    recommended_calories: Optional[int] = None
    diet_recommendation: Optional[str] = None
    diet_method: Optional[str] = None  # The diet type name
    advanced_suggestions: Optional[dict] = None  # Includes meal_plan, macros, exercise_plan, lifestyle_tips, weekly_goals


# ============== Food Schemas ==============

class FoodBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    calories: float = Field(..., gt=0)
    portion: str = Field(..., min_length=1, max_length=50)


class FoodCreate(FoodBase):
    pass


class FoodResponse(FoodBase):
    id: int

    class Config:
        orm_mode = True


# ============== Meal Schemas ==============

class MealBase(BaseModel):
    food_name: str = Field(..., min_length=1, max_length=100)
    calories: float = Field(..., gt=0)


class MealCreate(BaseModel):
    food_name: str = Field(..., min_length=1, max_length=100)
    calories: float = Field(..., gt=0)


class MealResponse(MealBase):
    id: int
    user_id: int
    timestamp: datetime

    class Config:
        orm_mode = True


# ============== Water Schemas ==============

class WaterBase(BaseModel):
    ml: int = Field(..., gt=0, le=5000)


class WaterCreate(WaterBase):
    pass


class WaterResponse(WaterBase):
    id: int
    user_id: int
    timestamp: datetime

    class Config:
        orm_mode = True


# ============== Chat Schemas ==============

class ChatMessage(BaseModel):
    message: str = Field(..., min_length=1, max_length=500)


class ChatResponse(BaseModel):
    response: str
    detected_foods: List[Any] = []
    total_calories: float = 0
    meals_saved: bool = False


# ============== Dashboard Schemas ==============

class DashboardStats(BaseModel):
    user_name: str
    total_calories_today: float
    total_water_today: int
    meals_today: List[MealResponse]
    water_logs_today: List[WaterResponse]


# ============== Vision Schemas ==============

class VisionCategoryResponse(BaseModel):
    """
    Response for food category classification.
    
    Academic Note: Image processing provides category detection only.
    Calorie estimation relies on NLP input via chat interface.
    """
    detected_category: str  # One of: beverage, pasta, protein_meal, egg_based_food, mixed_food, unknown
    confidence: float  # 0.0 to 1.0
    image_used_as_support: bool = True
    message: str  # Guidance message for user
    filename: Optional[str] = None


# Legacy schema for backward compatibility
class VisionResponse(BaseModel):
    success: bool
    message: str
    detected_category: Optional[str] = None
    confidence: Optional[float] = None
    image_used_as_support: bool = True
    detected_items: List[str] = []
    filename: Optional[str] = None



# ============== Analytics Schemas ==============

class DaySummary(BaseModel):
    date: str
    total_calories: float
    total_water: int
    meal_count: int


class AnalyticsResponse(BaseModel):
    today: DaySummary
    yesterday: Optional[DaySummary] = None
    this_week: List[DaySummary] = []
    last_week: List[DaySummary] = []
    
    # Comparisons
    calorie_change_vs_yesterday: Optional[float] = None  # percentage
    calorie_change_vs_last_week: Optional[float] = None  # percentage
    water_change_vs_yesterday: Optional[float] = None
    water_change_vs_last_week: Optional[float] = None
    
    # Insights
    insights: List[str] = []


