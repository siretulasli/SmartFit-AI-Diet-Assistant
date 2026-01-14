"""
SmartFit v4 - Computer Vision Module
Reference-based Food Category Classification

This module uses REFERENCE IMAGE MATCHING to classify food images.
It compares uploaded images against pre-stored reference images
using histogram comparison for reliable category detection.

ACADEMIC JUSTIFICATION:
- Image processing provides CATEGORY detection only
- Calorie estimation relies on NLP chat input
- Reference-based matching ensures reliable demo results
"""

import os
import io
from datetime import datetime
from typing import Dict, Tuple, List

# Reference images directory
REFERENCE_DIR = os.path.join(os.path.dirname(__file__), 'reference_images')

# Food categories with their reference image files
REFERENCE_IMAGES = {
    'pasta': 'pasta.jpg',
    'beverage': 'beverage.jpg', 
    'protein_meal': 'protein_meal.jpg',
    'egg_based_food': 'egg_based_food.jpg',
}

# Category descriptions for display
CATEGORY_DESCRIPTIONS = {
    'pasta': 'Makarna / Pasta dish',
    'beverage': 'İçecek / Beverage (coffee, tea)',
    'protein_meal': 'Et yemeği / Protein meal (chicken, meat)',
    'egg_based_food': 'Yumurta / Egg-based food',
    'mixed_food': 'Karışık yemek / Mixed food',
    'unknown': 'Bilinmiyor / Unknown'
}

# Cache for reference image histograms
_reference_histograms = {}


def get_image_histogram(image_data: bytes) -> List[float]:
    """
    Calculate color histogram for an image.
    Returns a normalized histogram of RGB color distribution.
    """
    try:
        from PIL import Image
        
        img = Image.open(io.BytesIO(image_data))
        if img.mode != 'RGB':
            img = img.convert('RGB')
        
        # Resize for consistent comparison
        img = img.resize((64, 64))
        pixels = list(img.getdata())
        
        # Create histogram bins for R, G, B (8 bins each = 24 total)
        bins = 8
        histogram = [0] * (bins * 3)
        
        for r, g, b in pixels:
            # Map to bin index (0-7)
            r_bin = min(r // 32, bins - 1)
            g_bin = min(g // 32, bins - 1)
            b_bin = min(b // 32, bins - 1)
            
            histogram[r_bin] += 1
            histogram[bins + g_bin] += 1
            histogram[bins * 2 + b_bin] += 1
        
        # Normalize
        total = sum(histogram) or 1
        return [h / total for h in histogram]
        
    except Exception as e:
        print(f"Histogram error: {e}")
        return [0] * 24


def compare_histograms(hist1: List[float], hist2: List[float]) -> float:
    """
    Compare two histograms using correlation.
    Returns similarity score from 0 to 1.
    """
    if len(hist1) != len(hist2):
        return 0.0
    
    # Histogram intersection (similarity measure)
    similarity = sum(min(a, b) for a, b in zip(hist1, hist2))
    return similarity


def load_reference_histograms():
    """Load and cache histograms for all reference images."""
    global _reference_histograms
    
    if _reference_histograms:
        return _reference_histograms
    
    print("📷 Loading reference images...")
    
    for category, filename in REFERENCE_IMAGES.items():
        filepath = os.path.join(REFERENCE_DIR, filename)
        if os.path.exists(filepath):
            with open(filepath, 'rb') as f:
                image_data = f.read()
            _reference_histograms[category] = get_image_histogram(image_data)
            print(f"  ✅ Loaded: {category} -> {filename}")
        else:
            print(f"  ⚠️ Missing: {filepath}")
    
    return _reference_histograms


def classify_by_reference(image_data: bytes) -> Tuple[str, float]:
    """
    Classify image by comparing to reference images.
    Returns (category, confidence).
    """
    # Load references
    references = load_reference_histograms()
    
    if not references:
        print("⚠️ No reference images loaded!")
        return 'unknown', 0.0
    
    # Get histogram of input image
    input_hist = get_image_histogram(image_data)
    
    # Compare against all references
    scores = {}
    for category, ref_hist in references.items():
        similarity = compare_histograms(input_hist, ref_hist)
        scores[category] = similarity
        print(f"  📊 {category}: {similarity:.3f}")
    
    # Find best match
    best_category = max(scores, key=scores.get)
    best_score = scores[best_category]
    
    # Confidence threshold
    if best_score < 0.3:
        return 'unknown', best_score
    
    # Normalize score to confidence
    confidence = min(0.95, best_score * 1.2)
    
    return best_category, confidence


def classify_food_category(file_data: bytes, filename: str) -> Dict:
    """
    Main classification function.
    Uses reference image matching for reliable results.
    """
    print(f"\n📷 Classifying image: {filename}")
    
    # Classify using reference matching
    category, confidence = classify_by_reference(file_data)
    
    # Get description
    description = CATEGORY_DESCRIPTIONS.get(category, category)
    
    # Build message
    if category == 'unknown':
        message = "❓ Yiyecek kategorisi belirlenemedi. Lütfen yemeğinizi yazarak açıklayın. / Could not identify food. Please describe your meal."
    else:
        message = f"📷 Algılanan kategori: {description}. Kalori hesabı için lütfen yemeği açıklayın. / Detected: {description}. Please describe for calorie calculation."
    
    return {
        'detected_category': category,
        'confidence': round(confidence, 2),
        'image_used_as_support': True,
        'message': message,
        'analyzed_at': datetime.now().isoformat()
    }


def save_and_analyze(file_data: bytes, filename: str, upload_dir: str = "uploads") -> Dict:
    """
    Save uploaded file and classify.
    This is the main entry point called by routes.py
    """
    # Ensure directories exist
    os.makedirs(upload_dir, exist_ok=True)
    
    # Save file
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    ext = os.path.splitext(filename)[1] or '.jpg'
    saved_filename = f"food_{timestamp}{ext}"
    filepath = os.path.join(upload_dir, saved_filename)
    
    with open(filepath, 'wb') as f:
        f.write(file_data)
    
    # Classify
    result = classify_food_category(file_data, filename)
    result['saved_path'] = filepath
    result['success'] = result['detected_category'] != 'unknown'
    
    print(f"📷 Result: {result['detected_category']} ({result['confidence']*100:.0f}%)")
    
    return result
