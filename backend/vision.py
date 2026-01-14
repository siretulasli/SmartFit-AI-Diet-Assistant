"""
SmartFit v2 - Computer Vision Module
Basic image analysis for food detection
"""

import os
import struct
import zlib
from datetime import datetime
from typing import Dict, List, Optional, Tuple

# Food detection based on image color analysis
# Maps dominant colors to likely foods
COLOR_FOOD_MAP = {
    'red': ['apple', 'tomato', 'strawberry', 'watermelon', 'cherry'],
    'orange': ['orange', 'carrot', 'mango', 'peach'],
    'yellow': ['banana', 'lemon', 'corn', 'pineapple'],
    'green': ['salad', 'broccoli', 'cucumber', 'avocado', 'spinach'],
    'brown': ['bread', 'steak', 'chocolate', 'cookie', 'nuts'],
    'white': ['rice', 'milk', 'egg', 'yogurt', 'cheese'],
    'purple': ['grape', 'blueberry', 'eggplant'],
    'pink': ['salmon', 'shrimp', 'ham'],
}

# Calorie estimates for detected foods
FOOD_CALORIES = {
    'apple': 95, 'tomato': 22, 'strawberry': 50, 'watermelon': 46, 'cherry': 77,
    'orange': 62, 'carrot': 25, 'mango': 99, 'peach': 58,
    'banana': 105, 'lemon': 17, 'corn': 96, 'pineapple': 82,
    'salad': 50, 'broccoli': 55, 'cucumber': 16, 'avocado': 234, 'spinach': 23,
    'bread': 79, 'steak': 271, 'chocolate': 155, 'cookie': 148, 'nuts': 173,
    'rice': 206, 'milk': 103, 'egg': 78, 'yogurt': 100, 'cheese': 113,
    'grape': 62, 'blueberry': 57, 'eggplant': 20,
    'salmon': 208, 'shrimp': 84, 'ham': 46,
}

def get_image_dimensions(data: bytes) -> Tuple[int, int]:
    """Get image dimensions from PNG/JPEG data"""
    try:
        # PNG
        if data[:8] == b'\x89PNG\r\n\x1a\n':
            w, h = struct.unpack('>II', data[16:24])
            return w, h
        # JPEG
        elif data[:2] == b'\xff\xd8':
            i = 2
            while i < len(data) - 1:
                if data[i] != 0xff:
                    break
                marker = data[i+1]
                if marker in (0xc0, 0xc2):  # SOF0 or SOF2
                    h, w = struct.unpack('>HH', data[i+5:i+9])
                    return w, h
                elif marker in (0xd8, 0xd9, 0x01) or (0xd0 <= marker <= 0xd7):
                    i += 2
                else:
                    length = struct.unpack('>H', data[i+2:i+4])[0]
                    i += length + 2
    except:
        pass
    return 0, 0

def analyze_image_colors(data: bytes) -> Dict[str, float]:
    """Analyze dominant colors in image data"""
    colors = {'red': 0, 'orange': 0, 'yellow': 0, 'green': 0, 
              'brown': 0, 'white': 0, 'purple': 0, 'pink': 0}
    
    # Sample bytes from the image data for color hints
    sample_size = min(len(data), 10000)
    sample = data[:sample_size]
    
    # Count byte patterns that might indicate colors
    for i in range(0, len(sample) - 2, 3):
        r, g, b = sample[i], sample[i+1], sample[i+2]
        
        # Classify color
        if r > 180 and g < 100 and b < 100:
            colors['red'] += 1
        elif r > 200 and g > 100 and g < 180 and b < 100:
            colors['orange'] += 1
        elif r > 200 and g > 200 and b < 100:
            colors['yellow'] += 1
        elif g > 150 and r < 150 and b < 150:
            colors['green'] += 1
        elif r > 100 and r < 180 and g > 50 and g < 120 and b < 80:
            colors['brown'] += 1
        elif r > 200 and g > 200 and b > 200:
            colors['white'] += 1
        elif r > 100 and b > 100 and g < 100:
            colors['purple'] += 1
        elif r > 200 and g > 100 and g < 180 and b > 100:
            colors['pink'] += 1
    
    # Normalize
    total = sum(colors.values()) or 1
    return {k: v / total for k, v in colors.items()}

def detect_foods_from_image(file_data: bytes, filename: str) -> Dict:
    """
    Analyze image and detect likely food items
    Returns detection results with confidence scores
    """
    # Get image info
    width, height = get_image_dimensions(file_data)
    file_size = len(file_data)
    
    # Analyze colors
    color_distribution = analyze_image_colors(file_data)
    
    # Find dominant colors (top 3)
    sorted_colors = sorted(color_distribution.items(), key=lambda x: x[1], reverse=True)
    dominant_colors = [c for c, v in sorted_colors[:3] if v > 0.05]
    
    # Detect foods based on colors (DETERMINISTIC - always first food)
    detected_foods = []
    for color in dominant_colors:
        if color in COLOR_FOOD_MAP:
            # Pick FIRST food from the color category (deterministic for demo)
            food = COLOR_FOOD_MAP[color][0]
            calories = FOOD_CALORIES.get(food, 100)
            confidence = min(0.9, color_distribution[color] * 3)
            detected_foods.append({
                'name': food,
                'calories': calories,
                'confidence': round(confidence, 2),
                'color_hint': color
            })
    
    # Remove duplicates
    seen = set()
    unique_foods = []
    for food in detected_foods:
        if food['name'] not in seen:
            seen.add(food['name'])
            unique_foods.append(food)
    
    # Calculate total and check confidence
    total_calories = sum(f['calories'] for f in unique_foods)
    avg_confidence = sum(f['confidence'] for f in unique_foods) / len(unique_foods) if unique_foods else 0
    
    # Determine if confirmation is needed
    requires_confirmation = avg_confidence < 0.6 or len(unique_foods) == 0
    
    # Build message
    if not unique_foods:
        message = "⚠️ Could not detect food in this image. Please describe what you ate."
    elif requires_confirmation:
        food_names = ", ".join([f"{f['name']} ({int(f['confidence']*100)}%)" for f in unique_foods])
        message = f"🤔 I detected: {food_names}. Is this correct?"
    else:
        message = f"✅ Detected {len(unique_foods)} food items with ~{total_calories} total calories"
    
    return {
        'success': len(unique_foods) > 0,
        'requires_confirmation': requires_confirmation,
        'image_info': {
            'filename': filename,
            'width': width,
            'height': height,
            'size_bytes': file_size
        },
        'detected_foods': unique_foods[:3],  # Max 3 foods
        'total_estimated_calories': total_calories,
        'average_confidence': round(avg_confidence, 2),
        'dominant_colors': dominant_colors,
        'message': message,
        'analyzed_at': datetime.now().isoformat()
    }

def save_and_analyze(file_data: bytes, filename: str, upload_dir: str = "uploads") -> Dict:
    """Save uploaded file and perform analysis"""
    # Ensure upload directory exists
    os.makedirs(upload_dir, exist_ok=True)
    
    # Generate unique filename
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    ext = os.path.splitext(filename)[1] or '.jpg'
    saved_filename = f"food_{timestamp}{ext}"
    filepath = os.path.join(upload_dir, saved_filename)
    
    # Save file
    with open(filepath, 'wb') as f:
        f.write(file_data)
    
    # Analyze
    result = detect_foods_from_image(file_data, filename)
    result['saved_path'] = filepath
    
    return result
