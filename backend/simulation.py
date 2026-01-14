"""
SmartFit Diet Simulation Module
Allows creating virtual users for testing and demo purposes
"""

from typing import Optional, List, Dict
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field

from database import get_db
from ml_recommender import rule_based_recommendation, calculate_bmi, get_bmi_category, DIET_TYPES

router = APIRouter(prefix="/api/simulate", tags=["Simulation Mode"])


# ============== Schemas ==============

class VirtualUserProfile(BaseModel):
    """Schema for virtual user simulation - no login required"""
    height: float = Field(..., ge=100, le=250, description="Height in cm")
    weight: float = Field(..., ge=30, le=300, description="Weight in kg")
    age: int = Field(..., ge=10, le=120, description="Age in years")
    gender: str = Field(..., pattern="^(male|female|other)$")
    activity_level: str = Field(..., pattern="^(sedentary|light|moderate|active|very_active)$")
    goal: str = Field(..., pattern="^(lose_weight|maintain|gain_muscle|healthy_eating)$")
    smoking: bool = False


class SimulationResult(BaseModel):
    """Result of a diet simulation"""
    # Input summary
    profile_summary: Dict
    
    # Calculated values
    bmi: float
    bmi_category: str
    
    # Recommendation
    diet_type: str
    diet_name: str
    description: str
    
    # Macros
    protein_ratio: int
    carb_ratio: int
    fat_ratio: int
    
    # Explanation
    factors: List[Dict]
    explanation: str


class ComparisonResult(BaseModel):
    """Result comparing multiple virtual profiles"""
    profiles: List[SimulationResult]
    comparison_insight: str


# ============== Endpoints ==============

@router.post("/user", response_model=SimulationResult)
async def simulate_user(
    profile: VirtualUserProfile,
    lang: str = 'en'
):
    """
    Simulate diet recommendation for a virtual user.
    No authentication required - for demo and testing purposes.
    """
    # Create a mock profile object for the recommendation engine
    class MockProfile:
        def __init__(self, data):
            self.height = data.height
            self.weight = data.weight
            self.age = data.age
            self.gender = data.gender
            self.activity_level = data.activity_level
            self.goal = data.goal
            self.smoking = data.smoking
    
    mock = MockProfile(profile)
    
    # Get recommendation using rule-based engine (no DB needed)
    recommendation = rule_based_recommendation(mock, lang)
    
    # Calculate BMI
    bmi = calculate_bmi(profile.height, profile.weight)
    bmi_category = get_bmi_category(bmi)
    
    # Build profile summary
    profile_summary = {
        "height": profile.height,
        "weight": profile.weight,
        "age": profile.age,
        "gender": profile.gender,
        "activity_level": profile.activity_level,
        "goal": profile.goal,
        "smoking": profile.smoking
    }
    
    return SimulationResult(
        profile_summary=profile_summary,
        bmi=bmi,
        bmi_category=bmi_category,
        diet_type=recommendation['diet_type'],
        diet_name=recommendation['diet_name'],
        description=recommendation['description'],
        protein_ratio=recommendation['protein_ratio'],
        carb_ratio=recommendation['carb_ratio'],
        fat_ratio=recommendation['fat_ratio'],
        factors=recommendation['factors'],
        explanation=recommendation['explanation']
    )


@router.post("/compare", response_model=ComparisonResult)
async def compare_profiles(
    profiles: List[VirtualUserProfile],
    lang: str = 'en'
):
    """
    Compare diet recommendations for multiple virtual profiles.
    Useful for demonstrating how different factors affect recommendations.
    """
    if len(profiles) > 5:
        profiles = profiles[:5]  # Limit to 5 profiles
    
    results = []
    
    for profile in profiles:
        # Create mock profile
        class MockProfile:
            def __init__(self, data):
                self.height = data.height
                self.weight = data.weight
                self.age = data.age
                self.gender = data.gender
                self.activity_level = data.activity_level
                self.goal = data.goal
                self.smoking = data.smoking
        
        mock = MockProfile(profile)
        recommendation = rule_based_recommendation(mock, lang)
        
        bmi = calculate_bmi(profile.height, profile.weight)
        bmi_category = get_bmi_category(bmi)
        
        results.append(SimulationResult(
            profile_summary={
                "height": profile.height,
                "weight": profile.weight,
                "age": profile.age,
                "gender": profile.gender,
                "activity_level": profile.activity_level,
                "goal": profile.goal,
                "smoking": profile.smoking
            },
            bmi=bmi,
            bmi_category=bmi_category,
            diet_type=recommendation['diet_type'],
            diet_name=recommendation['diet_name'],
            description=recommendation['description'],
            protein_ratio=recommendation['protein_ratio'],
            carb_ratio=recommendation['carb_ratio'],
            fat_ratio=recommendation['fat_ratio'],
            factors=recommendation['factors'],
            explanation=recommendation['explanation']
        ))
    
    # Generate comparison insight
    diet_types = [r.diet_type for r in results]
    unique_diets = set(diet_types)
    
    if lang == 'tr':
        if len(unique_diets) == 1:
            insight = f"Tüm profiller için aynı diyet ({results[0].diet_name}) önerilmektedir."
        else:
            insight = f"{len(unique_diets)} farklı diyet türü önerilmektedir. Bu, profil parametrelerinin diyet seçimini nasıl etkilediğini göstermektedir."
    else:
        if len(unique_diets) == 1:
            insight = f"All profiles received the same diet recommendation ({results[0].diet_name})."
        else:
            insight = f"{len(unique_diets)} different diet types were recommended. This demonstrates how profile parameters affect diet selection."
    
    return ComparisonResult(
        profiles=results,
        comparison_insight=insight
    )


@router.get("/presets")
async def get_simulation_presets(lang: str = 'en'):
    """
    Get preset profiles for quick simulation testing.
    """
    presets = [
        {
            "name": "Obese Weight Loss" if lang == 'en' else "Obez Kilo Verme",
            "profile": {
                "height": 170,
                "weight": 100,
                "age": 35,
                "gender": "male",
                "activity_level": "sedentary",
                "goal": "lose_weight",
                "smoking": False
            }
        },
        {
            "name": "Athlete Muscle Gain" if lang == 'en' else "Sporcu Kas Kazanma",
            "profile": {
                "height": 180,
                "weight": 75,
                "age": 25,
                "gender": "male",
                "activity_level": "very_active",
                "goal": "gain_muscle",
                "smoking": False
            }
        },
        {
            "name": "Office Worker Maintain" if lang == 'en' else "Ofis Çalışanı Koruma",
            "profile": {
                "height": 165,
                "weight": 62,
                "age": 30,
                "gender": "female",
                "activity_level": "light",
                "goal": "maintain",
                "smoking": False
            }
        },
        {
            "name": "Overweight Active" if lang == 'en' else "Fazla Kilolu Aktif",
            "profile": {
                "height": 175,
                "weight": 85,
                "age": 40,
                "gender": "male",
                "activity_level": "active",
                "goal": "lose_weight",
                "smoking": True
            }
        }
    ]
    
    return {
        "presets": presets,
        "description": "Use these presets to quickly test the recommendation system" if lang == 'en' else "Öneri sistemini hızlıca test etmek için bu hazır profilleri kullanın"
    }


@router.get("/diets")
async def get_all_diet_types(lang: str = 'en'):
    """
    Get all available diet types with their characteristics.
    """
    diets = []
    for key, info in DIET_TYPES.items():
        diets.append({
            "id": key,
            "name": info[f'name_{lang}'],
            "description": info[f'description_{lang}'],
            "macros": {
                "protein": info['protein_ratio'],
                "carbs": info['carb_ratio'],
                "fat": info['fat_ratio']
            }
        })
    
    return {"diets": diets}
