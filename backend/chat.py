"""
SmartFit v2 - Chat endpoint with enhanced NLP
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models import User, Meal, Food, Water
from schemas import ChatMessage, ChatResponse
from nlp import extract_foods_from_message

router = APIRouter(prefix="/api/chat", tags=["Chat"])


@router.post("/{user_id}", response_model=ChatResponse)
def process_chat(user_id: int, message: ChatMessage, db: Session = Depends(get_db)):
    """
    Process a chat message and extract food information using enhanced NLP.
    Also handles water intake detection.
    """
    # Verify user exists
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    
    # Get food database for matching
    foods = db.query(Food).all()
    food_list = [{'id': f.id, 'name': f.name, 'calories': f.calories, 'portion': f.portion} for f in foods]
    
    # Extract foods using enhanced NLP (now also returns water_ml)
    detected_foods, response_text, water_ml = extract_foods_from_message(message.message, food_list)
    
    # Save water intake if detected
    water_saved = False
    if water_ml:
        water_entry = Water(
            user_id=user_id,
            ml=water_ml
        )
        db.add(water_entry)
        water_saved = True
    
    # Save detected foods as meals
    meals_saved = False
    total_calories = 0
    
    if detected_foods:
        for food in detected_foods:
            meal = Meal(
                user_id=user_id,
                food_name=food['name'],
                calories=food['total_calories']
            )
            db.add(meal)
            total_calories += food['total_calories']
        
        meals_saved = True
    
    # Commit all changes
    if water_saved or meals_saved:
        db.commit()
    
    return ChatResponse(
        response=response_text,
        detected_foods=detected_foods,
        total_calories=total_calories,
        meals_saved=meals_saved or water_saved
    )


@router.get("/history/{user_id}")
def get_chat_history(user_id: int, limit: int = 50, db: Session = Depends(get_db)):
    """Get recent meals for a user (serves as chat history)."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    
    meals = db.query(Meal).filter(Meal.user_id == user_id).order_by(Meal.timestamp.desc()).limit(limit).all()
    
    return [{"id": m.id, "food_name": m.food_name, "calories": m.calories, "timestamp": m.timestamp.isoformat()} for m in meals]
