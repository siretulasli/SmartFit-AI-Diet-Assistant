"""
SmartFit v3 - Precise NLP Module
Exact phrase matching with controlled vocabulary
Demo-ready for graduation project
"""

import re
from typing import List, Dict, Optional, Tuple

# ============================================================
# CONTROLLED FOOD VOCABULARY
# Each food has: synonyms (TR+EN), calories, cooking_method, category
# ONLY foods in this dictionary can be detected
# ============================================================

CANONICAL_FOODS = {
    # PROTEINS - with cooking method variants
    "grilled chicken": {
        "synonyms": ["grilled chicken", "grilled chicken breast", "ızgara tavuk", "izgara tavuk", "tavuk ızgara"],
        "calories": 165,
        "portion": "100g",
        "cooking_method": "grilled",
        "category": "protein"
    },
    "fried chicken": {
        "synonyms": ["fried chicken", "kızarmış tavuk", "tavuk kızartma", "chicken nuggets", "nuggets"],
        "calories": 320,
        "portion": "100g",
        "cooking_method": "fried",
        "category": "protein"
    },
    "chicken": {
        "synonyms": ["chicken", "tavuk"],
        "calories": 200,
        "portion": "100g",
        "cooking_method": None,
        "category": "protein"
    },
    "steak": {
        "synonyms": ["steak", "biftek", "beef steak", "dana biftek"],
        "calories": 271,
        "portion": "100g",
        "cooking_method": "grilled",
        "category": "protein"
    },
    "grilled fish": {
        "synonyms": ["grilled fish", "ızgara balık", "izgara balık"],
        "calories": 130,
        "portion": "100g",
        "cooking_method": "grilled",
        "category": "protein"
    },
    "fried fish": {
        "synonyms": ["fried fish", "kızarmış balık", "balık kızartma"],
        "calories": 250,
        "portion": "100g",
        "cooking_method": "fried",
        "category": "protein"
    },
    "salmon": {
        "synonyms": ["salmon", "somon", "somon balığı"],
        "calories": 208,
        "portion": "100g",
        "cooking_method": None,
        "category": "protein"
    },
    "egg": {
        "synonyms": ["egg", "eggs", "yumurta", "yumurtalar"],
        "calories": 78,
        "portion": "1 piece",
        "cooking_method": None,
        "category": "protein"
    },
    "boiled egg": {
        "synonyms": ["boiled egg", "haşlanmış yumurta", "haslama yumurta"],
        "calories": 78,
        "portion": "1 piece",
        "cooking_method": "boiled",
        "category": "protein"
    },
    "fried egg": {
        "synonyms": ["fried egg", "sahanda yumurta", "kızarmış yumurta"],
        "calories": 120,
        "portion": "1 piece",
        "cooking_method": "fried",
        "category": "protein"
    },
    
    # SALADS & VEGETABLES
    "salad": {
        "synonyms": ["salad", "salata", "green salad", "yeşil salata", "mixed salad", "karışık salata"],
        "calories": 50,
        "portion": "1 bowl",
        "cooking_method": None,
        "category": "vegetable"
    },
    "caesar salad": {
        "synonyms": ["caesar salad", "sezar salata", "sezar salatası"],
        "calories": 180,
        "portion": "1 bowl",
        "cooking_method": None,
        "category": "vegetable"
    },
    "tomato": {
        "synonyms": ["tomato", "tomatoes", "domates"],
        "calories": 22,
        "portion": "1 piece",
        "cooking_method": None,
        "category": "vegetable"
    },
    "cucumber": {
        "synonyms": ["cucumber", "salatalık", "hıyar"],
        "calories": 16,
        "portion": "1 piece",
        "cooking_method": None,
        "category": "vegetable"
    },
    "broccoli": {
        "synonyms": ["broccoli", "brokoli"],
        "calories": 55,
        "portion": "100g",
        "cooking_method": None,
        "category": "vegetable"
    },
    "spinach": {
        "synonyms": ["spinach", "ıspanak"],
        "calories": 23,
        "portion": "100g",
        "cooking_method": None,
        "category": "vegetable"
    },
    "avocado": {
        "synonyms": ["avocado", "avokado"],
        "calories": 234,
        "portion": "1 piece",
        "cooking_method": None,
        "category": "vegetable"
    },
    
    # FRUITS
    "apple": {
        "synonyms": ["apple", "apples", "elma"],
        "calories": 95,
        "portion": "1 piece",
        "cooking_method": None,
        "category": "fruit"
    },
    "banana": {
        "synonyms": ["banana", "bananas", "muz"],
        "calories": 105,
        "portion": "1 piece",
        "cooking_method": None,
        "category": "fruit"
    },
    "orange": {
        "synonyms": ["orange", "oranges", "portakal"],
        "calories": 62,
        "portion": "1 piece",
        "cooking_method": None,
        "category": "fruit"
    },
    "strawberry": {
        "synonyms": ["strawberry", "strawberries", "çilek"],
        "calories": 50,
        "portion": "100g",
        "cooking_method": None,
        "category": "fruit"
    },
    "watermelon": {
        "synonyms": ["watermelon", "karpuz"],
        "calories": 46,
        "portion": "1 slice",
        "cooking_method": None,
        "category": "fruit"
    },
    "grape": {
        "synonyms": ["grape", "grapes", "üzüm"],
        "calories": 62,
        "portion": "100g",
        "cooking_method": None,
        "category": "fruit"
    },
    
    # BREAD & CARBS
    "bread": {
        "synonyms": ["bread", "ekmek", "white bread", "beyaz ekmek"],
        "calories": 79,
        "portion": "1 slice",
        "cooking_method": None,
        "category": "carb"
    },
    "toast": {
        "synonyms": ["toast", "tost", "toasted bread"],
        "calories": 85,
        "portion": "1 slice",
        "cooking_method": "toasted",
        "category": "carb"
    },
    "rice": {
        "synonyms": ["rice", "pirinç", "pilav"],
        "calories": 206,
        "portion": "1 bowl",
        "cooking_method": None,
        "category": "carb"
    },
    "pasta": {
        "synonyms": ["pasta", "makarna", "spaghetti", "spagetti"],
        "calories": 220,
        "portion": "1 plate",
        "cooking_method": None,
        "category": "carb"
    },
    "pizza": {
        "synonyms": ["pizza"],
        "calories": 285,
        "portion": "1 slice",
        "cooking_method": None,
        "category": "carb"
    },
    "simit": {
        "synonyms": ["simit", "bagel", "turkish bagel"],
        "calories": 250,
        "portion": "1 piece",
        "cooking_method": None,
        "category": "carb"
    },
    "fries": {
        "synonyms": ["fries", "french fries", "patates kızartması", "kızarmış patates"],
        "calories": 312,
        "portion": "1 serving",
        "cooking_method": "fried",
        "category": "carb"
    },
    
    # BEVERAGES
    "coffee": {
        "synonyms": ["coffee", "kahve", "türk kahvesi", "espresso", "americano"],
        "calories": 2,
        "portion": "1 cup",
        "cooking_method": None,
        "category": "beverage"
    },
    "latte": {
        "synonyms": ["latte", "cafe latte", "sütlü kahve"],
        "calories": 120,
        "portion": "1 cup",
        "cooking_method": None,
        "category": "beverage"
    },
    "tea": {
        "synonyms": ["tea", "çay", "black tea", "siyah çay"],
        "calories": 2,
        "portion": "1 cup",
        "cooking_method": None,
        "category": "beverage"
    },
    "milk": {
        "synonyms": ["milk", "süt"],
        "calories": 103,
        "portion": "1 glass",
        "cooking_method": None,
        "category": "beverage"
    },
    "juice": {
        "synonyms": ["juice", "fruit juice", "meyve suyu", "portakal suyu", "orange juice"],
        "calories": 110,
        "portion": "1 glass",
        "cooking_method": None,
        "category": "beverage"
    },
    "ayran": {
        "synonyms": ["ayran"],
        "calories": 66,
        "portion": "1 glass",
        "cooking_method": None,
        "category": "beverage"
    },
    
    # DAIRY
    "yogurt": {
        "synonyms": ["yogurt", "yoğurt", "greek yogurt", "süzme yoğurt"],
        "calories": 100,
        "portion": "1 bowl",
        "cooking_method": None,
        "category": "dairy"
    },
    "cheese": {
        "synonyms": ["cheese", "peynir", "beyaz peynir", "white cheese"],
        "calories": 113,
        "portion": "30g",
        "cooking_method": None,
        "category": "dairy"
    },
    
    # SOUPS
    "soup": {
        "synonyms": ["soup", "çorba"],
        "calories": 80,
        "portion": "1 bowl",
        "cooking_method": None,
        "category": "soup"
    },
    "lentil soup": {
        "synonyms": ["lentil soup", "mercimek çorbası", "mercimek"],
        "calories": 180,
        "portion": "1 bowl",
        "cooking_method": None,
        "category": "soup"
    },
    "chicken soup": {
        "synonyms": ["chicken soup", "tavuk çorbası", "tavuk suyu çorbası"],
        "calories": 120,
        "portion": "1 bowl",
        "cooking_method": None,
        "category": "soup"
    },
    
    # TURKISH FOODS
    "döner": {
        "synonyms": ["döner", "doner", "döner kebab", "doner kebab"],
        "calories": 350,
        "portion": "1 serving",
        "cooking_method": None,
        "category": "turkish"
    },
    "lahmacun": {
        "synonyms": ["lahmacun"],
        "calories": 210,
        "portion": "1 piece",
        "cooking_method": None,
        "category": "turkish"
    },
    "köfte": {
        "synonyms": ["köfte", "kofte", "meatball", "meatballs"],
        "calories": 250,
        "portion": "4 pieces",
        "cooking_method": "grilled",
        "category": "turkish"
    },
    "börek": {
        "synonyms": ["börek", "borek", "su böreği", "peynirli börek"],
        "calories": 300,
        "portion": "1 slice",
        "cooking_method": None,
        "category": "turkish"
    },
    "kebab": {
        "synonyms": ["kebab", "kebap", "şiş kebap", "adana kebab", "urfa kebab"],
        "calories": 280,
        "portion": "1 serving",
        "cooking_method": "grilled",
        "category": "turkish"
    },
    
    # FAST FOOD
    "burger": {
        "synonyms": ["burger", "hamburger", "cheeseburger"],
        "calories": 350,
        "portion": "1 piece",
        "cooking_method": None,
        "category": "fastfood"
    },
    "sandwich": {
        "synonyms": ["sandwich", "sandviç"],
        "calories": 300,
        "portion": "1 piece",
        "cooking_method": None,
        "category": "fastfood"
    },
    
    # DESSERTS
    "cake": {
        "synonyms": ["cake", "kek", "pasta", "birthday cake"],
        "calories": 290,
        "portion": "1 slice",
        "cooking_method": None,
        "category": "dessert"
    },
    "ice cream": {
        "synonyms": ["ice cream", "dondurma"],
        "calories": 207,
        "portion": "1 scoop",
        "cooking_method": None,
        "category": "dessert"
    },
    "chocolate": {
        "synonyms": ["chocolate", "çikolata"],
        "calories": 155,
        "portion": "30g",
        "cooking_method": None,
        "category": "dessert"
    },
    "baklava": {
        "synonyms": ["baklava"],
        "calories": 330,
        "portion": "1 piece",
        "cooking_method": None,
        "category": "dessert"
    },
}

# Build reverse lookup for fast matching
SYNONYM_TO_FOOD = {}
for food_name, food_data in CANONICAL_FOODS.items():
    for syn in food_data["synonyms"]:
        SYNONYM_TO_FOOD[syn.lower()] = food_name

# ============================================================
# COOKING METHOD NEGATIVE RULES
# If input contains "grilled" → exclude "fried" foods
# ============================================================

COOKING_METHOD_KEYWORDS = {
    "grilled": ["grilled", "ızgara", "izgara", "grill"],
    "fried": ["fried", "kızarmış", "kızartma", "deep-fried"],
    "boiled": ["boiled", "haşlanmış", "haşlama"],
    "baked": ["baked", "fırın", "fırında"],
}

COOKING_METHOD_EXCLUSIONS = {
    "grilled": ["fried"],  # If grilled detected, exclude fried foods
    "fried": ["grilled", "boiled", "baked"],
    "boiled": ["fried"],
    "baked": ["fried"],
}

# ============================================================
# WATER INTAKE PATTERNS
# ============================================================

WATER_PATTERNS = [
    (r'(\d+)\s*(?:bardak|glass|cup)\s*(?:su|water)', 'glass'),
    (r'(\d+)\s*(?:ml|litre|liter|lt)\s*(?:su|water)', 'ml'),
    (r'(?:bir|one|a|1)\s*(?:bardak|glass|cup)\s*(?:su|water)', 'one_glass'),
    (r'(?:su|water)\s*(?:içtim|içiyorum|drank|drink)', 'drank'),
]

# ============================================================
# QUANTITY PATTERNS
# ============================================================

QUANTITY_PATTERNS = [
    (r'(\d+)\s*(?:pieces?|pcs?|slices?|tane|dilim|parça)', 'pieces'),
    (r'(\d+)\s*(?:cups?|bowls?|glasses?|bardak|kase)', 'cups'),
    (r'(\d+)\s*(?:plates?|servings?|porsiyon|tabak)', 'servings'),
    (r'(\d+)', 'number'),
    (r'(?:a|an|one|bir|tek)\s', 'single'),
    (r'(?:two|iki|couple)\s', 'double'),
    (r'(?:three|üç)\s', 'triple'),
    (r'(?:half|yarım)\s', 'half'),
]

# ============================================================
# HELPER FUNCTIONS
# ============================================================

def detect_language(message: str) -> str:
    """Detect if message is Turkish or English"""
    turkish_chars = ['ğ', 'ş', 'ı', 'ö', 'ü', 'ç']
    turkish_words = ['yedim', 'içtim', 'kahvaltı', 'öğle', 'akşam', 've', 'bir']
    
    msg_lower = message.lower()
    
    # Check for Turkish characters
    if any(c in msg_lower for c in turkish_chars):
        return 'tr'
    
    # Check for Turkish words
    if any(word in msg_lower for word in turkish_words):
        return 'tr'
    
    return 'en'

def detect_cooking_method(message: str) -> Optional[str]:
    """Detect cooking method mentioned in message"""
    msg_lower = message.lower()
    
    for method, keywords in COOKING_METHOD_KEYWORDS.items():
        for kw in keywords:
            if kw in msg_lower:
                return method
    return None

def get_excluded_methods(detected_method: Optional[str]) -> List[str]:
    """Get cooking methods to exclude based on detected method"""
    if detected_method and detected_method in COOKING_METHOD_EXCLUSIONS:
        return COOKING_METHOD_EXCLUSIONS[detected_method]
    return []

def split_by_conjunctions(message: str) -> List[str]:
    """Split message by conjunctions (and, ve, ,)"""
    # Replace conjunctions with separator
    msg = message.lower()
    msg = re.sub(r'\s+ve\s+', ' ||| ', msg)
    msg = re.sub(r'\s+and\s+', ' ||| ', msg)
    msg = re.sub(r'\s*,\s*', ' ||| ', msg)
    
    parts = msg.split('|||')
    return [p.strip() for p in parts if p.strip()]

def extract_quantity(phrase: str, food_name: str) -> float:
    """Extract quantity from phrase"""
    phrase_lower = phrase.lower()
    
    for pattern, pattern_type in QUANTITY_PATTERNS:
        match = re.search(pattern, phrase_lower, re.IGNORECASE)
        if match:
            if pattern_type == 'single':
                return 1.0
            elif pattern_type == 'double':
                return 2.0
            elif pattern_type == 'triple':
                return 3.0
            elif pattern_type == 'half':
                return 0.5
            elif pattern_type in ['pieces', 'cups', 'servings', 'number']:
                try:
                    return float(match.group(1))
                except:
                    return 1.0
    
    return 1.0

def detect_water_intake(message: str) -> Optional[int]:
    """Detect water intake from message, returns ml or None"""
    msg_lower = message.lower()
    
    for pattern, pattern_type in WATER_PATTERNS:
        match = re.search(pattern, msg_lower, re.IGNORECASE)
        if match:
            if pattern_type == 'ml':
                try:
                    num = int(match.group(1))
                    if 'litre' in msg_lower or 'liter' in msg_lower or 'lt' in msg_lower:
                        return num * 1000
                    return num
                except:
                    return 250
            elif pattern_type == 'glass':
                try:
                    return int(match.group(1)) * 250
                except:
                    return 250
            elif pattern_type == 'one_glass':
                return 250
            elif pattern_type == 'drank':
                return 250
    
    return None

# ============================================================
# MAIN FOOD DETECTION (PHRASE-BASED)
# ============================================================

def find_foods_precise(message: str, food_database: List[Dict] = None) -> List[Dict]:
    """
    Find foods using PRECISE phrase matching.
    Only detects foods that are EXACTLY mentioned.
    Respects cooking method context.
    """
    msg_lower = message.lower()
    
    # Detect cooking method context
    detected_method = detect_cooking_method(message)
    excluded_methods = get_excluded_methods(detected_method)
    
    # Split by conjunctions
    phrases = split_by_conjunctions(message)
    
    detected_foods = []
    detected_names = set()  # Prevent duplicates
    
    # For each phrase, find exact matches
    for phrase in phrases:
        phrase_lower = phrase.lower().strip()
        
        # Sort synonyms by length (longest first) to match "grilled chicken" before "chicken"
        sorted_synonyms = sorted(SYNONYM_TO_FOOD.keys(), key=len, reverse=True)
        
        for synonym in sorted_synonyms:
            # Check if synonym exists in phrase as whole word
            # Use word boundaries to avoid "rice" matching in "price"
            pattern = r'\b' + re.escape(synonym) + r'\b'
            if re.search(pattern, phrase_lower):
                food_name = SYNONYM_TO_FOOD[synonym]
                
                # Skip if already detected
                if food_name in detected_names:
                    continue
                
                food_data = CANONICAL_FOODS[food_name]
                
                # Apply cooking method exclusion rules
                food_method = food_data.get("cooking_method")
                if food_method and food_method in excluded_methods:
                    continue  # Skip fried foods if grilled was mentioned
                
                # Extract quantity
                quantity = extract_quantity(phrase, food_name)
                
                # Calculate confidence
                confidence = 1.0 if len(synonym) > 5 else 0.9
                
                detected_foods.append({
                    'name': food_name,
                    'calories_per_serving': food_data['calories'],
                    'portion': food_data['portion'],
                    'quantity': quantity,
                    'total_calories': int(food_data['calories'] * quantity),
                    'category': food_data['category'],
                    'confidence': confidence,
                    'match_type': 'exact'
                })
                detected_names.add(food_name)
                
                # Only match one food per synonym group (longest match wins)
                break
    
    return detected_foods

def generate_response(foods: List[Dict], lang: str, water_ml: Optional[int] = None) -> str:
    """Generate natural response based on detected foods"""
    
    # Water-only response
    if water_ml and not foods:
        if lang == 'tr':
            return f"💧 {water_ml}ml su kaydettim! Günlük su tüketiminize eklendi."
        return f"💧 Logged {water_ml}ml water! Added to your daily intake."
    
    # No foods detected
    if not foods:
        if lang == 'tr':
            return "🤔 Ne yediğinizi anlayamadım. Lütfen yediğiniz yemeği açıkça belirtin.\n\nÖrnekler:\n• Izgara tavuk salata yedim\n• Bir elma ve muz yedim\n• Kahve içtim"
        return "🤔 I couldn't understand what you ate. Please specify clearly.\n\nExamples:\n• I ate grilled chicken salad\n• I had an apple and banana\n• I drank coffee"
    
    # Format detected foods
    food_list = ", ".join([f['name'] for f in foods])
    total_cal = sum(f['total_calories'] for f in foods)
    
    # Low confidence warning
    low_conf_foods = [f for f in foods if f.get('confidence', 1.0) < 0.8]
    
    if lang == 'tr':
        response = f"✅ Kaydedildi: {food_list}\n📊 Toplam: {total_cal} kalori"
        
        if water_ml:
            response += f"\n💧 +{water_ml}ml su"
        
        if low_conf_foods:
            names = ", ".join([f['name'] for f in low_conf_foods])
            response += f"\n\n⚠️ Emin değilim: {names}. Doğru mu?"
        
        # Add tip based on calories
        if total_cal < 200:
            response += "\n\n💡 Hafif bir atıştırmalık! 👍"
        elif total_cal > 600:
            response += "\n\n💡 Doyurucu bir öğün! Aktif kalmayı unutmayın. 🏃"
    else:
        response = f"✅ Logged: {food_list}\n📊 Total: {total_cal} calories"
        
        if water_ml:
            response += f"\n💧 +{water_ml}ml water"
        
        if low_conf_foods:
            names = ", ".join([f['name'] for f in low_conf_foods])
            response += f"\n\n⚠️ Not sure about: {names}. Is this correct?"
        
        if total_cal < 200:
            response += "\n\n💡 Light snack! 👍"
        elif total_cal > 600:
            response += "\n\n💡 Big meal! Remember to stay active. 🏃"
    
    return response

# ============================================================
# MAIN ENTRY POINT
# ============================================================

def extract_foods_from_message(message: str, food_database: List[Dict] = None) -> Tuple[List[Dict], str, Optional[int]]:
    """
    Main function to extract foods from message.
    Returns: (detected_foods, response_text, water_ml)
    
    Uses PRECISE phrase matching - only detects foods explicitly mentioned.
    """
    # Detect language
    lang = detect_language(message)
    
    # Detect water intake
    water_ml = detect_water_intake(message)
    
    # Check if message is ONLY about water
    water_only_patterns = [
        r'^[\d\s]*(bardak|glass|cup)\s*(su|water)\s*(içtim|içiyorum|drank|drink)?$',
        r'^(su|water)\s*(içtim|içiyorum|drank|drink)$',
    ]
    
    msg_simplified = re.sub(r'[.,!?]', '', message.lower().strip())
    is_water_only = any(re.match(p, msg_simplified) for p in water_only_patterns)
    
    if water_ml and is_water_only:
        response = generate_response([], lang, water_ml)
        return [], response, water_ml
    
    # Find foods precisely
    detected_foods = find_foods_precise(message, food_database)
    
    # Generate response
    response = generate_response(detected_foods, lang, water_ml)
    
    return detected_foods, response, water_ml
