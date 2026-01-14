"""
SmartFit - Profile API endpoints
Handles user health profile CRUD and diet recommendations
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models import User, UserProfile
from schemas import ProfileCreate, ProfileResponse, ProfileWithRecommendation

router = APIRouter(prefix="/api/profile", tags=["Profile"])


def calculate_bmi(height_cm: float, weight_kg: float) -> tuple:
    """Calculate BMI and category"""
    if not height_cm or not weight_kg:
        return None, None
    height_m = height_cm / 100
    bmi = weight_kg / (height_m ** 2)
    if bmi < 18.5:
        category = "underweight"
    elif bmi < 25:
        category = "normal"
    elif bmi < 30:
        category = "overweight"
    else:
        category = "obese"
    return round(bmi, 1), category


def calculate_bmr(profile: UserProfile) -> int:
    """Calculate Basal Metabolic Rate using Mifflin-St Jeor equation"""
    if not profile.weight or not profile.height or not profile.age or not profile.gender:
        return 1500  # Default
    
    if profile.gender == 'male':
        bmr = 10 * profile.weight + 6.25 * profile.height - 5 * profile.age + 5
    else:
        bmr = 10 * profile.weight + 6.25 * profile.height - 5 * profile.age - 161
    
    return int(bmr)


def calculate_daily_calories(profile: UserProfile) -> int:
    """Calculate recommended daily calories using BMR and activity multiplier"""
    bmr = calculate_bmr(profile)
    
    # Activity multiplier
    multipliers = {
        'sedentary': 1.2,
        'light': 1.375,
        'moderate': 1.55,
        'active': 1.725,
        'very_active': 1.9
    }
    multiplier = multipliers.get(profile.activity_level, 1.4)
    
    tdee = bmr * multiplier
    
    # Adjust for goal
    if profile.goal == 'lose_weight':
        tdee -= 500
    elif profile.goal == 'gain_muscle':
        tdee += 300
    
    # Smoking adjustment
    if profile.smoking:
        tdee += 100
    
    return int(max(1200, tdee))


def select_diet_method(profile: UserProfile, bmi_category: str, lang: str = 'en') -> tuple:
    """
    Select the best diet method based on user profile.
    Returns (diet_name, explanation)
    """
    # Diet selection logic based on profile
    
    # Keto: Obese + lose weight goal
    if bmi_category == 'obese' and profile.goal == 'lose_weight':
        if lang == 'tr':
            return (
                "Ketojenik Diyet",
                "Vücut kitle indeksiniz ve kilo verme hedefinize göre, ketojenik diyet vücudunuzu ketozise sokarak yağ yakımını etkili bir şekilde sağlayabilir. Yüksek yağlı, düşük karbonhidratlı yiyeceklere odaklanın."
            )
        return (
            "Ketogenic Diet",
            "Based on your BMI and weight loss goal, a ketogenic diet can help burn fat efficiently by putting your body in ketosis. Focus on high-fat, low-carb foods."
        )
    
    # High-Protein: Gain muscle goal
    if profile.goal == 'gain_muscle':
        if lang == 'tr':
            return (
                "Yüksek Proteinli Diyet",
                "Kas kazanımı için vücut ağırlığınızın kg başına 1.6-2.2g proteine ihtiyacınız var. Her öğünde yağsız et, yumurta, balık ve baklagillere odaklanın."
            )
        return (
            "High-Protein Diet",
            "For muscle gain, you need 1.6-2.2g of protein per kg body weight. Focus on lean meats, eggs, fish, and legumes with each meal."
        )
    
    # Calorie-Deficit: Lose weight + active or moderate
    if profile.goal == 'lose_weight' and profile.activity_level in ['moderate', 'active', 'very_active']:
        if lang == 'tr':
            return (
                "Kalori Açığı Diyeti",
                "Zaten aktif olduğunuz için, günlük 500 kalori açığı ile kombine edilen egzersiz rutininiz sürdürülebilir kilo kaybına yol açacaktır."
            )
        return (
            "Calorie-Deficit Diet",
            "As you're already active, a moderate calorie deficit (500 cal/day) combined with your exercise routine will lead to sustainable weight loss."
        )
    
    # Low-Carb: Overweight + sedentary or lose weight + light activity
    if (bmi_category in ['overweight', 'obese'] and profile.activity_level in ['sedentary', 'light']) or \
       (profile.goal == 'lose_weight' and profile.activity_level in ['sedentary', 'light']):
        if lang == 'tr':
            return (
                "Düşük Karbonhidratlı Diyet",
                "Sınırlı fiziksel aktivite ile karbonhidrat alımını azaltmak kan şekerini kontrol etmeye ve yoğun egzersiz gerektirmeden yağ kaybını teşvik etmeye yardımcı olur."
            )
        return (
            "Low-Carb Diet",
            "With limited physical activity, reducing carbohydrate intake helps control blood sugar and promotes fat loss without requiring intense exercise."
        )
    
    # Mediterranean: Healthy lifestyle maintenance or smoker
    if bmi_category == 'normal' and profile.smoking:
        if lang == 'tr':
            return (
                "Akdeniz Diyeti",
                "Akdeniz diyeti, sigara içiminden kaynaklanan oksidatif stresi azaltmaya yardımcı olan antioksidanlar ve sağlıklı yağlar açısından zengindir."
            )
        return (
            "Mediterranean Diet",
            "The Mediterranean diet is rich in antioxidants and healthy fats that help combat oxidative stress from smoking while maintaining your healthy weight."
        )
    
    # Default: Balanced Diet
    if lang == 'tr':
        return (
            "Dengeli Beslenme",
            "Protein, karbonhidrat ve sağlıklı yağların uygun porsiyonlarıyla dengeli bir diyet, mevcut sağlık durumunuzu korumak için idealdir. Tam gıdalara ve çeşitliliğe odaklanın."
        )
    return (
        "Balanced Diet",
        "A balanced diet with proper portions of protein, carbs, and healthy fats is ideal for maintaining your current health status. Focus on whole foods and variety."
    )


def generate_diet_recommendation(profile: UserProfile, bmi_category: str, lang: str = 'en') -> tuple:
    """Generate personalized diet recommendation with diet method. Returns (diet_name, recommendation_text)"""
    diet_name, explanation = select_diet_method(profile, bmi_category, lang)
    
    if lang == 'tr':
        recommendations = [f"**Önerilen: {diet_name}**", explanation]
    else:
        recommendations = [f"**Recommended: {diet_name}**", explanation]
    
    # Additional tips based on profile
    tips = []
    
    if profile.smoking:
        if lang == 'tr':
            tips.append("Oksidatif stresi azaltmak için antioksidan açısından zengin yiyecekler (böğürtlen, yeşil çay, koyu yapraklı yeşillikler) tüketin.")
        else:
            tips.append("Include more antioxidant-rich foods (berries, green tea, dark leafy greens) to combat oxidative stress.")
    
    if profile.activity_level in ['active', 'very_active']:
        if lang == 'tr':
            tips.append("Antrenman sonrası kas iyileşmesi için yeterli protein (1.2-1.6g/kg) aldığınızdan emin olun.")
        else:
            tips.append("Ensure adequate protein (1.2-1.6g/kg) for muscle recovery after workouts.")
    
    if profile.diet_type == 'vegetarian':
        if lang == 'tr':
            tips.append("B12, demir ve çinko alımınıza dikkat edin. Gerekirse takviye almayı düşünün.")
        else:
            tips.append("Pay attention to B12, iron, and zinc. Consider supplements if needed.")
    elif profile.diet_type == 'vegan':
        if lang == 'tr':
            tips.append("B12 takviyesi alın ve baklagilleri tahıllarla birleştirerek tam protein alımını sağlayın.")
        else:
            tips.append("Supplement B12 and ensure complete protein by combining legumes with grains.")
    
    if bmi_category == 'underweight':
        if lang == 'tr':
            tips.append("Fındık, avokado ve tam tahıllar gibi besin yoğunluğu yüksek, kalori açısından zengin yiyeceklere odaklanın.")
        else:
            tips.append("Focus on nutrient-dense, calorie-rich foods like nuts, avocados, and whole grains.")
    
    if tips:
        if lang == 'tr':
            recommendations.append("**Ek İpuçları:** " + " ".join(tips))
        else:
            recommendations.append("**Additional Tips:** " + " ".join(tips))
    
    return (diet_name, " ".join(recommendations))



@router.post("/{user_id}", response_model=ProfileWithRecommendation, status_code=status.HTTP_201_CREATED)
def create_profile(user_id: int, profile_data: ProfileCreate, db: Session = Depends(get_db)):
    """Create or update user health profile"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check if profile exists
    existing = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    
    if existing:
        # Update existing
        for key, value in profile_data.dict(exclude_unset=True).items():
            setattr(existing, key, value)
        profile = existing
    else:
        # Create new
        profile = UserProfile(user_id=user_id, **profile_data.dict(exclude_unset=True))
        db.add(profile)
    
    # Calculate daily calorie target
    profile.daily_calorie_target = calculate_daily_calories(profile)
    
    # Mark user profile as completed
    user.profile_completed = True
    
    db.commit()
    db.refresh(profile)
    
    # Calculate BMI and recommendations
    bmi, bmi_category = calculate_bmi(profile.height, profile.weight)
    bmr = calculate_bmr(profile)
    recommended_calories = profile.daily_calorie_target
    diet_method, diet_recommendation = generate_diet_recommendation(profile, bmi_category or "normal")
    
    return ProfileWithRecommendation(
        **profile.__dict__,
        bmi=bmi,
        bmi_category=bmi_category,
        bmr=bmr,
        recommended_calories=recommended_calories,
        diet_recommendation=diet_recommendation,
        diet_method=diet_method
    )


@router.get("/{user_id}", response_model=ProfileWithRecommendation)
def get_profile(user_id: int, db: Session = Depends(get_db)):
    """Get user health profile with recommendations"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found. Please complete your profile setup.")
    
    bmi, bmi_category = calculate_bmi(profile.height, profile.weight)
    bmr = calculate_bmr(profile)
    diet_method, diet_recommendation = generate_diet_recommendation(profile, bmi_category or "normal")
    
    return ProfileWithRecommendation(
        **profile.__dict__,
        bmi=bmi,
        bmi_category=bmi_category,
        bmr=bmr,
        recommended_calories=profile.daily_calorie_target,
        diet_recommendation=diet_recommendation,
        diet_method=diet_method
    )


@router.put("/{user_id}", response_model=ProfileWithRecommendation)
def update_profile(user_id: int, profile_data: ProfileCreate, db: Session = Depends(get_db)):
    """Update user health profile"""
    return create_profile(user_id, profile_data, db)


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_profile(user_id: int, db: Session = Depends(get_db)):
    """Delete user health profile"""
    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    user = db.query(User).filter(User.id == user_id).first()
    if user:
        user.profile_completed = False
    
    db.delete(profile)
    db.commit()
    return None
