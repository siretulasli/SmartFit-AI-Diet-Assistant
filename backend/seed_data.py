"""
Seed data module for SmartFit
Populates the Food table with common foods and their calorie values
"""

from sqlalchemy.orm import Session
from models import Food


# Comprehensive food database with calorie information
FOODS_DATA = [
    # Fruits
    {"name": "apple", "calories": 95, "portion": "1 medium (182g)"},
    {"name": "banana", "calories": 105, "portion": "1 medium (118g)"},
    {"name": "orange", "calories": 62, "portion": "1 medium (131g)"},
    {"name": "strawberry", "calories": 4, "portion": "1 berry (12g)"},
    {"name": "strawberries", "calories": 50, "portion": "1 cup (152g)"},
    {"name": "grapes", "calories": 62, "portion": "1 cup (92g)"},
    {"name": "watermelon", "calories": 46, "portion": "1 cup (154g)"},
    {"name": "mango", "calories": 99, "portion": "1 cup (165g)"},
    {"name": "pineapple", "calories": 82, "portion": "1 cup (165g)"},
    {"name": "peach", "calories": 59, "portion": "1 medium (150g)"},
    {"name": "pear", "calories": 102, "portion": "1 medium (178g)"},
    {"name": "cherry", "calories": 5, "portion": "1 cherry (8g)"},
    {"name": "cherries", "calories": 87, "portion": "1 cup (138g)"},
    {"name": "blueberries", "calories": 84, "portion": "1 cup (148g)"},
    {"name": "kiwi", "calories": 42, "portion": "1 fruit (69g)"},
    {"name": "avocado", "calories": 234, "portion": "1 medium (150g)"},
    
    # Vegetables
    {"name": "carrot", "calories": 25, "portion": "1 medium (61g)"},
    {"name": "broccoli", "calories": 55, "portion": "1 cup (91g)"},
    {"name": "spinach", "calories": 7, "portion": "1 cup (30g)"},
    {"name": "tomato", "calories": 22, "portion": "1 medium (123g)"},
    {"name": "cucumber", "calories": 16, "portion": "1 cup (104g)"},
    {"name": "lettuce", "calories": 5, "portion": "1 cup (36g)"},
    {"name": "potato", "calories": 161, "portion": "1 medium (173g)"},
    {"name": "sweet potato", "calories": 103, "portion": "1 medium (114g)"},
    {"name": "corn", "calories": 96, "portion": "1 ear (90g)"},
    {"name": "onion", "calories": 44, "portion": "1 medium (110g)"},
    {"name": "pepper", "calories": 24, "portion": "1 medium (119g)"},
    {"name": "mushroom", "calories": 15, "portion": "1 cup (70g)"},
    {"name": "zucchini", "calories": 21, "portion": "1 medium (196g)"},
    {"name": "eggplant", "calories": 35, "portion": "1 cup (82g)"},
    
    # Proteins
    {"name": "chicken breast", "calories": 165, "portion": "100g"},
    {"name": "chicken", "calories": 239, "portion": "100g"},
    {"name": "beef", "calories": 250, "portion": "100g"},
    {"name": "steak", "calories": 271, "portion": "100g"},
    {"name": "salmon", "calories": 208, "portion": "100g"},
    {"name": "tuna", "calories": 132, "portion": "100g"},
    {"name": "shrimp", "calories": 99, "portion": "100g"},
    {"name": "fish", "calories": 136, "portion": "100g"},
    {"name": "pork", "calories": 242, "portion": "100g"},
    {"name": "lamb", "calories": 294, "portion": "100g"},
    {"name": "turkey", "calories": 189, "portion": "100g"},
    {"name": "egg", "calories": 78, "portion": "1 large (50g)"},
    {"name": "eggs", "calories": 156, "portion": "2 large (100g)"},
    {"name": "tofu", "calories": 76, "portion": "100g"},
    
    # Dairy
    {"name": "milk", "calories": 149, "portion": "1 cup (244ml)"},
    {"name": "cheese", "calories": 113, "portion": "1 slice (28g)"},
    {"name": "yogurt", "calories": 100, "portion": "1 cup (170g)"},
    {"name": "butter", "calories": 102, "portion": "1 tbsp (14g)"},
    {"name": "ice cream", "calories": 207, "portion": "1 cup (132g)"},
    {"name": "cream", "calories": 52, "portion": "1 tbsp (15g)"},
    
    # Grains & Carbs
    {"name": "rice", "calories": 206, "portion": "1 cup cooked (158g)"},
    {"name": "pasta", "calories": 221, "portion": "1 cup cooked (140g)"},
    {"name": "bread", "calories": 79, "portion": "1 slice (30g)"},
    {"name": "toast", "calories": 79, "portion": "1 slice (30g)"},
    {"name": "bagel", "calories": 245, "portion": "1 medium (98g)"},
    {"name": "croissant", "calories": 231, "portion": "1 medium (57g)"},
    {"name": "oatmeal", "calories": 158, "portion": "1 cup cooked (234g)"},
    {"name": "cereal", "calories": 120, "portion": "1 cup (30g)"},
    {"name": "pancake", "calories": 86, "portion": "1 medium (38g)"},
    {"name": "pancakes", "calories": 258, "portion": "3 medium (114g)"},
    {"name": "waffle", "calories": 218, "portion": "1 medium (75g)"},
    {"name": "noodles", "calories": 219, "portion": "1 cup cooked (160g)"},
    {"name": "tortilla", "calories": 90, "portion": "1 medium (45g)"},
    
    # Fast Food & Prepared
    {"name": "pizza", "calories": 285, "portion": "1 slice (107g)"},
    {"name": "burger", "calories": 354, "portion": "1 regular (110g)"},
    {"name": "hamburger", "calories": 354, "portion": "1 regular (110g)"},
    {"name": "cheeseburger", "calories": 413, "portion": "1 regular (130g)"},
    {"name": "hot dog", "calories": 290, "portion": "1 with bun (98g)"},
    {"name": "french fries", "calories": 365, "portion": "1 medium (117g)"},
    {"name": "fries", "calories": 365, "portion": "1 medium (117g)"},
    {"name": "sandwich", "calories": 350, "portion": "1 regular"},
    {"name": "taco", "calories": 156, "portion": "1 taco (66g)"},
    {"name": "burrito", "calories": 431, "portion": "1 regular (163g)"},
    {"name": "sushi", "calories": 200, "portion": "6 pieces (120g)"},
    {"name": "salad", "calories": 35, "portion": "1 cup (55g)"},
    {"name": "soup", "calories": 150, "portion": "1 cup (240ml)"},
    {"name": "fried chicken", "calories": 320, "portion": "1 piece (100g)"},
    {"name": "nuggets", "calories": 286, "portion": "6 pieces (96g)"},
    {"name": "chicken nuggets", "calories": 286, "portion": "6 pieces (96g)"},
    
    # Snacks
    {"name": "chips", "calories": 152, "portion": "1 oz (28g)"},
    {"name": "popcorn", "calories": 93, "portion": "1 cup (8g)"},
    {"name": "cookie", "calories": 148, "portion": "1 medium (35g)"},
    {"name": "cookies", "calories": 296, "portion": "2 cookies (70g)"},
    {"name": "chocolate", "calories": 155, "portion": "1 bar (28g)"},
    {"name": "candy", "calories": 106, "portion": "1 oz (28g)"},
    {"name": "donut", "calories": 289, "portion": "1 medium (60g)"},
    {"name": "doughnut", "calories": 289, "portion": "1 medium (60g)"},
    {"name": "cake", "calories": 257, "portion": "1 slice (80g)"},
    {"name": "brownie", "calories": 227, "portion": "1 piece (56g)"},
    {"name": "muffin", "calories": 340, "portion": "1 large (113g)"},
    {"name": "pretzel", "calories": 109, "portion": "1 oz (28g)"},
    {"name": "crackers", "calories": 70, "portion": "5 crackers (15g)"},
    {"name": "nuts", "calories": 170, "portion": "1 oz (28g)"},
    {"name": "almonds", "calories": 164, "portion": "1 oz (28g)"},
    {"name": "peanuts", "calories": 161, "portion": "1 oz (28g)"},
    {"name": "peanut butter", "calories": 94, "portion": "1 tbsp (16g)"},
    
    # Beverages
    {"name": "coffee", "calories": 2, "portion": "1 cup (240ml)"},
    {"name": "tea", "calories": 2, "portion": "1 cup (240ml)"},
    {"name": "soda", "calories": 140, "portion": "1 can (355ml)"},
    {"name": "cola", "calories": 140, "portion": "1 can (355ml)"},
    {"name": "juice", "calories": 112, "portion": "1 cup (240ml)"},
    {"name": "orange juice", "calories": 112, "portion": "1 cup (240ml)"},
    {"name": "apple juice", "calories": 114, "portion": "1 cup (240ml)"},
    {"name": "smoothie", "calories": 230, "portion": "1 cup (240ml)"},
    {"name": "beer", "calories": 153, "portion": "1 can (355ml)"},
    {"name": "wine", "calories": 125, "portion": "1 glass (148ml)"},
    {"name": "latte", "calories": 190, "portion": "1 grande (473ml)"},
    {"name": "cappuccino", "calories": 120, "portion": "1 medium (350ml)"},
    {"name": "espresso", "calories": 3, "portion": "1 shot (30ml)"},
    {"name": "milkshake", "calories": 400, "portion": "1 medium (300ml)"},
    {"name": "energy drink", "calories": 110, "portion": "1 can (250ml)"},
    
    # Turkish Foods
    {"name": "döner", "calories": 350, "portion": "1 portion (150g)"},
    {"name": "doner", "calories": 350, "portion": "1 portion (150g)"},
    {"name": "kebab", "calories": 350, "portion": "1 portion (150g)"},
    {"name": "lahmacun", "calories": 215, "portion": "1 piece (100g)"},
    {"name": "pide", "calories": 350, "portion": "1 portion (150g)"},
    {"name": "börek", "calories": 280, "portion": "1 piece (100g)"},
    {"name": "borek", "calories": 280, "portion": "1 piece (100g)"},
    {"name": "simit", "calories": 250, "portion": "1 piece (100g)"},
    {"name": "baklava", "calories": 334, "portion": "1 piece (78g)"},
    {"name": "köfte", "calories": 245, "portion": "100g"},
    {"name": "kofte", "calories": 245, "portion": "100g"},
    {"name": "pilav", "calories": 206, "portion": "1 cup (158g)"},
    {"name": "çorba", "calories": 100, "portion": "1 bowl (250ml)"},
    {"name": "corba", "calories": 100, "portion": "1 bowl (250ml)"},
    {"name": "ayran", "calories": 74, "portion": "1 glass (200ml)"},
]


def seed_foods(db: Session) -> int:
    """
    Seed the food database with initial data.
    Only adds foods that don't already exist.
    Returns the number of foods added.
    """
    added_count = 0
    
    for food_data in FOODS_DATA:
        # Check if food already exists
        existing = db.query(Food).filter(Food.name == food_data["name"]).first()
        
        if not existing:
            food = Food(
                name=food_data["name"],
                calories=food_data["calories"],
                portion=food_data["portion"]
            )
            db.add(food)
            added_count += 1
    
    db.commit()
    return added_count


def get_food_count(db: Session) -> int:
    """Get total number of foods in database."""
    return db.query(Food).count()
