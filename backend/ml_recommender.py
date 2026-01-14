"""
SmartFit ML-Based Hybrid Recommendation System
Combines rule-based logic with Decision Tree learning for adaptive diet recommendations
"""

import json
from datetime import datetime, timedelta
from typing import Optional, Dict, List, Tuple
from sqlalchemy.orm import Session

# ML Libraries
try:
    from sklearn.tree import DecisionTreeClassifier
    from sklearn.preprocessing import LabelEncoder
    import numpy as np
    ML_AVAILABLE = True
except ImportError:
    ML_AVAILABLE = False
    print("Warning: scikit-learn not installed. Using rule-based recommendations only.")

from models import UserProfile, UserProgress, DietRecommendation


# ============== Constants ==============

DIET_TYPES = {
    'ketogenic': {
        'name_en': 'Ketogenic Diet',
        'name_tr': 'Ketojenik Diyet',
        'protein_ratio': 25,
        'carb_ratio': 5,
        'fat_ratio': 70,
        'description_en': 'High-fat, very low-carb diet that promotes ketosis',
        'description_tr': 'Ketozisi teşvik eden yüksek yağlı, çok düşük karbonhidratlı diyet'
    },
    'high_protein': {
        'name_en': 'High-Protein Diet',
        'name_tr': 'Yüksek Proteinli Diyet',
        'protein_ratio': 40,
        'carb_ratio': 30,
        'fat_ratio': 30,
        'description_en': 'Focuses on protein intake for muscle building and satiety',
        'description_tr': 'Kas gelişimi ve tokluk için protein alımına odaklanır'
    },
    'balanced': {
        'name_en': 'Balanced Diet',
        'name_tr': 'Dengeli Beslenme',
        'protein_ratio': 25,
        'carb_ratio': 50,
        'fat_ratio': 25,
        'description_en': 'Balanced macronutrients for general health',
        'description_tr': 'Genel sağlık için dengeli besin oranları'
    },
    'low_carb': {
        'name_en': 'Low-Carb Diet',
        'name_tr': 'Düşük Karbonhidratlı Diyet',
        'protein_ratio': 30,
        'carb_ratio': 20,
        'fat_ratio': 50,
        'description_en': 'Reduces carbohydrate intake for weight management',
        'description_tr': 'Kilo kontrolü için karbonhidrat alımını azaltır'
    },
    'calorie_deficit': {
        'name_en': 'Calorie-Deficit Diet',
        'name_tr': 'Kalori Açığı Diyeti',
        'protein_ratio': 30,
        'carb_ratio': 40,
        'fat_ratio': 30,
        'description_en': 'Reduced calorie intake for sustainable weight loss',
        'description_tr': 'Sürdürülebilir kilo kaybı için azaltılmış kalori alımı'
    },
    'mediterranean': {
        'name_en': 'Mediterranean Diet',
        'name_tr': 'Akdeniz Diyeti',
        'protein_ratio': 20,
        'carb_ratio': 45,
        'fat_ratio': 35,
        'description_en': 'Heart-healthy diet rich in olive oil, fish, and vegetables',
        'description_tr': 'Zeytinyağı, balık ve sebzelerden zengin kalp dostu diyet'
    }
}


# ============== Rule-Based Engine ==============

def calculate_bmi(height_cm: float, weight_kg: float) -> float:
    """Calculate BMI from height (cm) and weight (kg)"""
    if not height_cm or not weight_kg or height_cm <= 0:
        return 0
    height_m = height_cm / 100
    return round(weight_kg / (height_m ** 2), 1)


def get_bmi_category(bmi: float) -> str:
    """Get BMI category from BMI value"""
    if bmi < 18.5:
        return 'underweight'
    elif bmi < 25:
        return 'normal'
    elif bmi < 30:
        return 'overweight'
    else:
        return 'obese'


def rule_based_recommendation(profile: UserProfile, lang: str = 'en') -> Dict:
    """
    Generate diet recommendation using rule-based logic.
    Returns diet type, macros, and explanation.
    """
    bmi = calculate_bmi(profile.height, profile.weight) if profile.height and profile.weight else 0
    bmi_category = get_bmi_category(bmi)
    
    factors = []
    diet_type = 'balanced'
    
    # Rule 1: Obese + lose weight = Ketogenic
    if bmi_category == 'obese' and profile.goal == 'lose_weight':
        diet_type = 'ketogenic'
        factors.append({
            'factor': 'BMI',
            'value': bmi,
            'impact': 'high',
            'reason_en': 'BMI is in obese range - ketogenic diet can help burn fat efficiently',
            'reason_tr': 'BMI obez aralığında - ketojenik diyet yağ yakımını hızlandırabilir'
        })
        factors.append({
            'factor': 'Goal',
            'value': profile.goal,
            'impact': 'high',
            'reason_en': 'Weight loss goal aligns with low-carb approach',
            'reason_tr': 'Kilo verme hedefi düşük karbonhidrat yaklaşımıyla uyumlu'
        })
    
    # Rule 2: Gain muscle = High Protein
    elif profile.goal == 'gain_muscle':
        diet_type = 'high_protein'
        factors.append({
            'factor': 'Goal',
            'value': profile.goal,
            'impact': 'high',
            'reason_en': 'Muscle building requires 1.6-2.2g protein per kg body weight',
            'reason_tr': 'Kas gelişimi için kilogram başına 1.6-2.2g protein gerekir'
        })
        if profile.activity_level in ['active', 'very_active']:
            factors.append({
                'factor': 'Activity',
                'value': profile.activity_level,
                'impact': 'medium',
                'reason_en': 'High activity level supports muscle protein synthesis',
                'reason_tr': 'Yüksek aktivite seviyesi kas protein sentezini destekler'
            })
    
    # Rule 3: Overweight + active = Calorie Deficit
    elif bmi_category == 'overweight' and profile.activity_level in ['moderate', 'active', 'very_active']:
        diet_type = 'calorie_deficit'
        factors.append({
            'factor': 'BMI',
            'value': bmi,
            'impact': 'medium',
            'reason_en': 'Slight overweight can be addressed with moderate calorie reduction',
            'reason_tr': 'Hafif fazla kilo, ılımlı kalori azaltması ile giderilebilir'
        })
        factors.append({
            'factor': 'Activity',
            'value': profile.activity_level,
            'impact': 'medium',
            'reason_en': 'Active lifestyle allows sustainable calorie deficit',
            'reason_tr': 'Aktif yaşam tarzı sürdürülebilir kalori açığına izin verir'
        })
    
    # Rule 4: Sedentary + lose weight = Low Carb
    elif profile.activity_level == 'sedentary' and profile.goal == 'lose_weight':
        diet_type = 'low_carb'
        factors.append({
            'factor': 'Activity',
            'value': profile.activity_level,
            'impact': 'medium',
            'reason_en': 'Low activity means fewer carbs are needed for energy',
            'reason_tr': 'Düşük aktivite enerji için daha az karbonhidrat gerektirir'
        })
    
    # Rule 5: Maintain + healthy = Mediterranean
    elif profile.goal == 'maintain' or (bmi_category == 'normal' and profile.goal in ['healthy_eating', None]):
        diet_type = 'mediterranean'
        factors.append({
            'factor': 'Goal',
            'value': profile.goal or 'healthy_eating',
            'impact': 'medium',
            'reason_en': 'Mediterranean diet is ideal for long-term health maintenance',
            'reason_tr': 'Akdeniz diyeti uzun vadeli sağlık için idealdir'
        })
    
    # Default: Balanced
    else:
        factors.append({
            'factor': 'Profile',
            'value': 'general',
            'impact': 'low',
            'reason_en': 'Balanced diet provides optimal nutrition for most people',
            'reason_tr': 'Dengeli beslenme çoğu insan için optimal besin sağlar'
        })
    
    # Add smoking factor
    if profile.smoking:
        factors.append({
            'factor': 'Smoking',
            'value': True,
            'impact': 'low',
            'reason_en': 'Smokers may need additional antioxidants and slightly higher calories',
            'reason_tr': 'Sigara içenler ek antioksidan ve biraz daha yüksek kalori gerektirebilir'
        })
    
    diet_info = DIET_TYPES[diet_type]
    
    # Generate explanation text
    reason_key = 'reason_tr' if lang == 'tr' else 'reason_en'
    explanation_parts = [f"• {f['factor']}: {f[reason_key]}" for f in factors]
    
    return {
        'diet_type': diet_type,
        'diet_name': diet_info[f'name_{lang}'],
        'description': diet_info[f'description_{lang}'],
        'protein_ratio': diet_info['protein_ratio'],
        'carb_ratio': diet_info['carb_ratio'],
        'fat_ratio': diet_info['fat_ratio'],
        'factors': factors,
        'explanation': '\n'.join(explanation_parts),
        'source': 'rule_based'
    }


# ============== ML-Based Adaptive Engine ==============

class MLRecommender:
    """
    Machine Learning-based diet recommendation using Decision Tree.
    Learns from historical user outcomes to improve recommendations.
    """
    
    def __init__(self):
        self.model = None
        self.label_encoder = LabelEncoder() if ML_AVAILABLE else None
        self.feature_names = ['bmi', 'age', 'activity_encoded', 'goal_encoded', 'smoking']
        self.is_trained = False
        
        # Activity level encoding
        self.activity_map = {
            'sedentary': 1, 'light': 2, 'moderate': 3, 'active': 4, 'very_active': 5
        }
        self.goal_map = {
            'lose_weight': 1, 'maintain': 2, 'gain_muscle': 3, 'healthy_eating': 2
        }
    
    def _encode_features(self, bmi: float, age: int, activity: str, goal: str, smoking: bool) -> List[float]:
        """Convert profile data to feature vector"""
        return [
            bmi,
            age or 30,
            self.activity_map.get(activity, 3),
            self.goal_map.get(goal, 2),
            1 if smoking else 0
        ]
    
    def train(self, db: Session) -> bool:
        """
        Train the model on historical recommendation data.
        Uses success_score to determine which recommendations worked.
        """
        if not ML_AVAILABLE:
            return False
        
        # Get completed recommendations with outcomes
        recommendations = db.query(DietRecommendation).filter(
            DietRecommendation.success_score.isnot(None),
            DietRecommendation.success_score >= 0
        ).all()
        
        if len(recommendations) < 10:
            # Not enough data to train
            return False
        
        X = []
        y = []
        
        for rec in recommendations:
            features = self._encode_features(
                rec.bmi or 25,
                rec.age or 30,
                rec.activity_level or 'moderate',
                rec.goal or 'maintain',
                rec.smoking
            )
            X.append(features)
            
            # Use diet type as label, weighted by success
            if rec.success_score >= 70:
                y.append(rec.diet_type)
        
        if len(y) < 5:
            return False
        
        X = np.array(X)
        y_encoded = self.label_encoder.fit_transform(y)
        
        self.model = DecisionTreeClassifier(max_depth=5, min_samples_leaf=2)
        self.model.fit(X, y_encoded)
        self.is_trained = True
        
        return True
    
    def predict(self, profile: UserProfile, lang: str = 'en') -> Optional[Dict]:
        """
        Predict best diet type using trained model.
        Falls back to rule-based if model not trained.
        """
        if not self.is_trained or not ML_AVAILABLE:
            return None
        
        bmi = calculate_bmi(profile.height, profile.weight) if profile.height and profile.weight else 25
        
        features = np.array([self._encode_features(
            bmi,
            profile.age,
            profile.activity_level,
            profile.goal,
            profile.smoking
        )])
        
        prediction = self.model.predict(features)[0]
        diet_type = self.label_encoder.inverse_transform([prediction])[0]
        
        if diet_type not in DIET_TYPES:
            diet_type = 'balanced'
        
        diet_info = DIET_TYPES[diet_type]
        
        # Get feature importances for explanation
        importances = self.model.feature_importances_
        factors = []
        for i, (name, imp) in enumerate(zip(self.feature_names, importances)):
            if imp > 0.1:  # Only include significant factors
                factors.append({
                    'factor': name.replace('_encoded', '').title(),
                    'value': features[0][i],
                    'impact': 'high' if imp > 0.3 else 'medium',
                    'importance': round(imp * 100, 1)
                })
        
        return {
            'diet_type': diet_type,
            'diet_name': diet_info[f'name_{lang}'],
            'description': diet_info[f'description_{lang}'],
            'protein_ratio': diet_info['protein_ratio'],
            'carb_ratio': diet_info['carb_ratio'],
            'fat_ratio': diet_info['fat_ratio'],
            'factors': factors,
            'explanation': f"ML model confidence based on {len(factors)} key factors",
            'source': 'ml_adaptive'
        }
    
    def get_feature_importance(self) -> Dict[str, float]:
        """Get feature importance for explainability"""
        if not self.is_trained:
            return {}
        
        return dict(zip(self.feature_names, self.model.feature_importances_.tolist()))


# ============== Hybrid Recommender ==============

# Global ML recommender instance
_ml_recommender = MLRecommender() if ML_AVAILABLE else None


def get_hybrid_recommendation(
    db: Session,
    profile: UserProfile,
    lang: str = 'en',
    use_ml: bool = True
) -> Dict:
    """
    Get diet recommendation using hybrid approach.
    1. Try ML-based recommendation if model is trained
    2. Fall back to rule-based if ML unavailable or untrained
    """
    ml_result = None
    
    if use_ml and _ml_recommender and _ml_recommender.is_trained:
        ml_result = _ml_recommender.predict(profile, lang)
    
    # Get rule-based result
    rule_result = rule_based_recommendation(profile, lang)
    
    if ml_result:
        # Combine explanations from both sources
        ml_result['rule_based_suggestion'] = rule_result['diet_type']
        if ml_result['diet_type'] != rule_result['diet_type']:
            ml_result['explanation'] += f"\n\n📊 Rule-based would suggest: {rule_result['diet_name']}"
        return ml_result
    
    return rule_result


def adjust_recommendation_from_progress(
    db: Session,
    user_id: int,
    current_recommendation: Dict,
    lang: str = 'en'
) -> Dict:
    """
    Adjust recommendation based on user progress.
    Implements feedback loop logic.
    """
    # Get recent progress (last 2 weeks)
    two_weeks_ago = datetime.utcnow() - timedelta(days=14)
    progress_logs = db.query(UserProgress).filter(
        UserProgress.user_id == user_id,
        UserProgress.timestamp >= two_weeks_ago
    ).order_by(UserProgress.timestamp.desc()).all()
    
    if len(progress_logs) < 2:
        return current_recommendation
    
    adjustments = []
    adjusted = current_recommendation.copy()
    
    # Calculate averages
    avg_adherence = sum(p.adherence for p in progress_logs) / len(progress_logs)
    avg_energy = sum(1 if p.energy_level == 'high' else (0 if p.energy_level == 'low' else 0.5) for p in progress_logs) / len(progress_logs)
    total_weight_change = progress_logs[0].weight - progress_logs[-1].weight if progress_logs else 0
    
    # Adjustment Rule 1: Low adherence -> suggest easier diet
    if avg_adherence < 50:
        if adjusted['diet_type'] == 'ketogenic':
            adjusted['diet_type'] = 'low_carb'
            adjusted['diet_name'] = DIET_TYPES['low_carb'][f'name_{lang}']
            adjustments.append({
                'reason_en': 'Switching to easier low-carb diet due to low adherence',
                'reason_tr': 'Düşük uyum nedeniyle daha kolay düşük karbonhidratlı diyete geçiliyor'
            })
    
    # Adjustment Rule 2: Low energy -> increase carbs
    if avg_energy < 0.3:
        adjusted['carb_ratio'] = min(adjusted['carb_ratio'] + 10, 55)
        adjusted['fat_ratio'] = max(adjusted['fat_ratio'] - 10, 20)
        adjustments.append({
            'reason_en': 'Increased carbs to improve energy levels',
            'reason_tr': 'Enerji seviyesini artırmak için karbonhidrat artırıldı'
        })
    
    # Adjustment Rule 3: Weight stagnant for 2 weeks -> reduce calories
    if abs(total_weight_change) < 0.5 and adjusted.get('goal') == 'lose_weight':
        adjustments.append({
            'reason_en': 'Consider reducing daily calories by 10% as weight loss has plateaued',
            'reason_tr': 'Kilo kaybı durgunlaştığı için günlük kaloriyi %10 azaltmayı düşünün'
        })
    
    if adjustments:
        reason_key = 'reason_tr' if lang == 'tr' else 'reason_en'
        adjusted['adjustments'] = [a[reason_key] for a in adjustments]
        adjusted['source'] = 'adaptive_adjusted'
    
    return adjusted


def train_ml_model(db: Session) -> bool:
    """Train or retrain the ML model with current data"""
    if _ml_recommender:
        return _ml_recommender.train(db)
    return False


def save_recommendation_to_db(
    db: Session,
    user_id: int,
    profile: UserProfile,
    recommendation: Dict
) -> DietRecommendation:
    """Save a recommendation to database for ML training"""
    bmi = calculate_bmi(profile.height, profile.weight) if profile.height and profile.weight else None
    
    rec = DietRecommendation(
        user_id=user_id,
        bmi=bmi,
        age=profile.age,
        gender=profile.gender,
        activity_level=profile.activity_level,
        goal=profile.goal,
        smoking=profile.smoking,
        diet_type=recommendation['diet_type'],
        daily_calories=recommendation.get('daily_calories'),
        protein_ratio=recommendation['protein_ratio'],
        carb_ratio=recommendation['carb_ratio'],
        fat_ratio=recommendation['fat_ratio'],
        explanation=json.dumps(recommendation.get('factors', []))
    )
    
    db.add(rec)
    db.commit()
    db.refresh(rec)
    
    return rec
