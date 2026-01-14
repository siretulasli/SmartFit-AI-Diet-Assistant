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


def generate_advanced_suggestions(profile: UserProfile, bmi_category: str, daily_calories: int, lang: str = 'en') -> dict:
    """Generate advanced personalized suggestions including meal plans, macros, exercise, etc."""
    
    suggestions = {
        "meal_plan": [],
        "macros": {},
        "exercise_plan": [],
        "lifestyle_tips": [],
        "weekly_goals": []
    }
    
    # Calculate macros based on goal
    protein_per_kg = 1.6 if profile.goal == 'gain_muscle' else (1.2 if profile.goal == 'lose_weight' else 1.0)
    protein_g = int(profile.weight * protein_per_kg) if profile.weight else 80
    
    if profile.goal == 'lose_weight':
        carb_percent = 0.30
        fat_percent = 0.35
    elif profile.goal == 'gain_muscle':
        carb_percent = 0.45
        fat_percent = 0.25
    else:
        carb_percent = 0.40
        fat_percent = 0.30
    
    protein_calories = protein_g * 4
    remaining_calories = daily_calories - protein_calories
    carb_g = int((remaining_calories * carb_percent) / 4)
    fat_g = int((remaining_calories * fat_percent) / 9)
    
    suggestions["macros"] = {
        "protein": protein_g,
        "carbs": carb_g,
        "fat": fat_g,
        "fiber": 25 if profile.gender == 'female' else 38
    }
    
    # Meal plan suggestions based on diet type and goal
    if lang == 'tr':
        if profile.goal == 'lose_weight':
            suggestions["meal_plan"] = [
                {"time": "07:00-08:00", "meal": "Kahvaltı", "suggestion": f"2 yumurta + 1 dilim tam buğday ekmeği + sebze ({int(daily_calories*0.25)} kcal)"},
                {"time": "10:00", "meal": "Ara Öğün", "suggestion": "1 avuç badem + 1 elma"},
                {"time": "12:30-13:30", "meal": "Öğle", "suggestion": f"150g ızgara tavuk + salata + yarım porsiyon pilav ({int(daily_calories*0.30)} kcal)"},
                {"time": "16:00", "meal": "Ara Öğün", "suggestion": "1 kase yoğurt + 1 yemek kaşığı chia tohumu"},
                {"time": "19:00-20:00", "meal": "Akşam", "suggestion": f"150g balık + buharda sebzeler ({int(daily_calories*0.25)} kcal)"}
            ]
        elif profile.goal == 'gain_muscle':
            suggestions["meal_plan"] = [
                {"time": "07:00", "meal": "Kahvaltı", "suggestion": f"4 yumurta beyazı + 2 tam yumurta + yulaf ezmesi ({int(daily_calories*0.25)} kcal)"},
                {"time": "10:00", "meal": "Ara Öğün", "suggestion": "Protein shake + muz"},
                {"time": "13:00", "meal": "Öğle", "suggestion": f"200g tavuk göğsü + tam pirinç + brokoli ({int(daily_calories*0.30)} kcal)"},
                {"time": "16:00", "meal": "Antrenman Öncesi", "suggestion": "1 avuç kuruyemiş + 1 muz"},
                {"time": "18:30", "meal": "Antrenman Sonrası", "suggestion": "Protein shake + hızlı karbonhidrat"},
                {"time": "20:00", "meal": "Akşam", "suggestion": f"200g kırmızı et + tatlı patates + sebze ({int(daily_calories*0.25)} kcal)"}
            ]
        else:
            suggestions["meal_plan"] = [
                {"time": "08:00", "meal": "Kahvaltı", "suggestion": f"Yulaf ezmesi + meyve + yoğurt ({int(daily_calories*0.25)} kcal)"},
                {"time": "12:30", "meal": "Öğle", "suggestion": f"Izgara protein + tam tahıllar + sebze ({int(daily_calories*0.35)} kcal)"},
                {"time": "15:30", "meal": "Ara Öğün", "suggestion": "Meyve + bir avuç fındık"},
                {"time": "19:30", "meal": "Akşam", "suggestion": f"Yağsız protein + sebze ağırlıklı ({int(daily_calories*0.30)} kcal)"}
            ]
        
        # Exercise plan
        if profile.activity_level in ['sedentary', 'light']:
            suggestions["exercise_plan"] = [
                {"day": "Pazartesi", "activity": "30 dk yürüyüş + 15 dk esneme", "focus": "Kardio"},
                {"day": "Çarşamba", "activity": "20 dk küçük ağırlıklar + 20 dk yürüyüş", "focus": "Güç"},
                {"day": "Cuma", "activity": "30 dk yüzme veya bisiklet", "focus": "Kardio"},
                {"day": "Pazar", "activity": "45 dk doğa yürüyüşü", "focus": "Aktif Dinlenme"}
            ]
        elif profile.goal == 'gain_muscle':
            suggestions["exercise_plan"] = [
                {"day": "Pazartesi", "activity": "Göğüs + Triceps (45 dk)", "focus": "Push"},
                {"day": "Salı", "activity": "Sırt + Biceps (45 dk)", "focus": "Pull"},
                {"day": "Çarşamba", "activity": "Dinlenme veya hafif kardio", "focus": "Recovery"},
                {"day": "Perşembe", "activity": "Bacak + Omuz (50 dk)", "focus": "Legs"},
                {"day": "Cuma", "activity": "Full Body + Core (40 dk)", "focus": "Full Body"},
                {"day": "Cumartesi/Pazar", "activity": "Aktif dinlenme", "focus": "Recovery"}
            ]
        else:
            suggestions["exercise_plan"] = [
                {"day": "Pazartesi", "activity": "HIIT 25 dk + Core 10 dk", "focus": "Kardio"},
                {"day": "Salı", "activity": "Üst vücut güç antrenmanı (35 dk)", "focus": "Güç"},
                {"day": "Çarşamba", "activity": "30 dk koşu veya yüzme", "focus": "Kardio"},
                {"day": "Perşembe", "activity": "Alt vücut güç antrenmanı (35 dk)", "focus": "Güç"},
                {"day": "Cuma", "activity": "Yoga veya Pilates (40 dk)", "focus": "Esneklik"},
                {"day": "Cumartesi", "activity": "Outdoor aktivite (bisiklet, yürüyüş)", "focus": "Aktif Dinlenme"}
            ]
        
        # Lifestyle tips
        suggestions["lifestyle_tips"] = [
            "💤 Her gece 7-8 saat uyku alın - kas onarımı ve metabolizma için kritik",
            "💧 Günde en az 2-3 litre su için (vücut ağırlığı x 30ml)",
            "🧘 Stres yönetimi için günde 10 dk meditasyon veya derin nefes egzersizi yapın",
            "⏰ Öğün saatlerinizi düzenli tutun - metabolizma düzenliliği için önemli"
        ]
        
        # Weekly goals
        if profile.goal == 'lose_weight':
            suggestions["weekly_goals"] = [
                f"🎯 Haftalık kalori hedefi: {daily_calories * 7:,} kcal",
                "📉 Hedef: Haftada 0.5-1 kg kayıp",
                "🚶 Günde minimum 8,000 adım",
                "🥗 Haftada en az 5 gün ev yemeği"
            ]
        elif profile.goal == 'gain_muscle':
            suggestions["weekly_goals"] = [
                f"🎯 Haftalık kalori hedefi: {daily_calories * 7:,} kcal",
                "📈 Hedef: Haftada 0.25-0.5 kg kas kazanımı",
                "💪 Haftada 4-5 gün antrenman",
                f"🥩 Günlük protein hedefi: {protein_g}g"
            ]
        else:
            suggestions["weekly_goals"] = [
                f"🎯 Günlük kalori hedefi: {daily_calories:,} kcal",
                "⚖️ Hedef: Ağırlığı koruma",
                "🏃 Haftada 150 dk orta yoğunlukta kardio",
                "🌿 5 porsiyon meyve-sebze tüketimi"
            ]
    else:
        # English suggestions
        if profile.goal == 'lose_weight':
            suggestions["meal_plan"] = [
                {"time": "07:00-08:00", "meal": "Breakfast", "suggestion": f"2 eggs + 1 slice whole wheat bread + vegetables ({int(daily_calories*0.25)} kcal)"},
                {"time": "10:00", "meal": "Snack", "suggestion": "Handful of almonds + 1 apple"},
                {"time": "12:30-13:30", "meal": "Lunch", "suggestion": f"150g grilled chicken + salad + half portion rice ({int(daily_calories*0.30)} kcal)"},
                {"time": "16:00", "meal": "Snack", "suggestion": "1 cup yogurt + 1 tbsp chia seeds"},
                {"time": "19:00-20:00", "meal": "Dinner", "suggestion": f"150g fish + steamed vegetables ({int(daily_calories*0.25)} kcal)"}
            ]
        elif profile.goal == 'gain_muscle':
            suggestions["meal_plan"] = [
                {"time": "07:00", "meal": "Breakfast", "suggestion": f"4 egg whites + 2 whole eggs + oatmeal ({int(daily_calories*0.25)} kcal)"},
                {"time": "10:00", "meal": "Snack", "suggestion": "Protein shake + banana"},
                {"time": "13:00", "meal": "Lunch", "suggestion": f"200g chicken breast + brown rice + broccoli ({int(daily_calories*0.30)} kcal)"},
                {"time": "16:00", "meal": "Pre-Workout", "suggestion": "Handful of nuts + 1 banana"},
                {"time": "18:30", "meal": "Post-Workout", "suggestion": "Protein shake + fast carbs"},
                {"time": "20:00", "meal": "Dinner", "suggestion": f"200g beef + sweet potato + vegetables ({int(daily_calories*0.25)} kcal)"}
            ]
        else:
            suggestions["meal_plan"] = [
                {"time": "08:00", "meal": "Breakfast", "suggestion": f"Oatmeal + fruit + yogurt ({int(daily_calories*0.25)} kcal)"},
                {"time": "12:30", "meal": "Lunch", "suggestion": f"Grilled protein + whole grains + vegetables ({int(daily_calories*0.35)} kcal)"},
                {"time": "15:30", "meal": "Snack", "suggestion": "Fruit + handful of nuts"},
                {"time": "19:30", "meal": "Dinner", "suggestion": f"Lean protein + vegetable-focused ({int(daily_calories*0.30)} kcal)"}
            ]
        
        # Exercise plan
        if profile.activity_level in ['sedentary', 'light']:
            suggestions["exercise_plan"] = [
                {"day": "Monday", "activity": "30 min walk + 15 min stretching", "focus": "Cardio"},
                {"day": "Wednesday", "activity": "20 min light weights + 20 min walk", "focus": "Strength"},
                {"day": "Friday", "activity": "30 min swimming or cycling", "focus": "Cardio"},
                {"day": "Sunday", "activity": "45 min nature walk", "focus": "Active Recovery"}
            ]
        elif profile.goal == 'gain_muscle':
            suggestions["exercise_plan"] = [
                {"day": "Monday", "activity": "Chest + Triceps (45 min)", "focus": "Push"},
                {"day": "Tuesday", "activity": "Back + Biceps (45 min)", "focus": "Pull"},
                {"day": "Wednesday", "activity": "Rest or light cardio", "focus": "Recovery"},
                {"day": "Thursday", "activity": "Legs + Shoulders (50 min)", "focus": "Legs"},
                {"day": "Friday", "activity": "Full Body + Core (40 min)", "focus": "Full Body"},
                {"day": "Sat/Sun", "activity": "Active recovery", "focus": "Recovery"}
            ]
        else:
            suggestions["exercise_plan"] = [
                {"day": "Monday", "activity": "HIIT 25 min + Core 10 min", "focus": "Cardio"},
                {"day": "Tuesday", "activity": "Upper body strength (35 min)", "focus": "Strength"},
                {"day": "Wednesday", "activity": "30 min run or swim", "focus": "Cardio"},
                {"day": "Thursday", "activity": "Lower body strength (35 min)", "focus": "Strength"},
                {"day": "Friday", "activity": "Yoga or Pilates (40 min)", "focus": "Flexibility"},
                {"day": "Saturday", "activity": "Outdoor activity (cycling, hiking)", "focus": "Active Recovery"}
            ]
        
        suggestions["lifestyle_tips"] = [
            "💤 Get 7-8 hours of sleep each night - critical for muscle repair and metabolism",
            "💧 Drink at least 2-3 liters of water daily (body weight x 30ml)",
            "🧘 Practice 10 min meditation or deep breathing for stress management",
            "⏰ Keep meal times consistent - important for metabolic regularity"
        ]
        
        if profile.goal == 'lose_weight':
            suggestions["weekly_goals"] = [
                f"🎯 Weekly calorie target: {daily_calories * 7:,} kcal",
                "📉 Target: 0.5-1 kg loss per week",
                "🚶 Minimum 8,000 steps daily",
                "🥗 Home-cooked meals at least 5 days/week"
            ]
        elif profile.goal == 'gain_muscle':
            suggestions["weekly_goals"] = [
                f"🎯 Weekly calorie target: {daily_calories * 7:,} kcal",
                "📈 Target: 0.25-0.5 kg muscle gain per week",
                "💪 Train 4-5 days per week",
                f"🥩 Daily protein target: {protein_g}g"
            ]
        else:
            suggestions["weekly_goals"] = [
                f"🎯 Daily calorie target: {daily_calories:,} kcal",
                "⚖️ Target: Maintain weight",
                "🏃 150 min moderate cardio per week",
                "🌿 5 servings of fruits/vegetables daily"
            ]
    
    return suggestions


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
    advanced = generate_advanced_suggestions(profile, bmi_category or "normal", recommended_calories)
    
    return ProfileWithRecommendation(
        **profile.__dict__,
        bmi=bmi,
        bmi_category=bmi_category,
        bmr=bmr,
        recommended_calories=recommended_calories,
        diet_recommendation=diet_recommendation,
        diet_method=diet_method,
        advanced_suggestions=advanced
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
    advanced = generate_advanced_suggestions(profile, bmi_category or "normal", profile.daily_calorie_target or 2000)
    
    return ProfileWithRecommendation(
        **profile.__dict__,
        bmi=bmi,
        bmi_category=bmi_category,
        bmr=bmr,
        recommended_calories=profile.daily_calorie_target,
        diet_recommendation=diet_recommendation,
        diet_method=diet_method,
        advanced_suggestions=advanced
    )


@router.put("/{user_id}", response_model=ProfileWithRecommendation)
def update_profile(user_id: int, profile_data: ProfileCreate, db: Session = Depends(get_db)):
    """Update user health profile"""
    return create_profile(user_id, profile_data, db)


# DELETE endpoint removed - profile data should persist and cannot be deleted
# If user wants to reset profile, they should update it with new values instead

