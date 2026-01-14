"""
SQLAlchemy ORM models for SmartFit database
Defines User, UserProfile, Food, Meal, and Water tables
"""

from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from database import Base


class User(Base):
    """
    User model for authentication and profile data.
    """
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    profile_completed = Column(Boolean, default=False)
    role = Column(String(20), default='user')  # user, admin

    # Relationships
    meals = relationship("Meal", back_populates="user", cascade="all, delete-orphan")
    water_logs = relationship("Water", back_populates="user", cascade="all, delete-orphan")
    profile = relationship("UserProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    progress_logs = relationship("UserProgress", back_populates="user", cascade="all, delete-orphan")
    diet_recommendations = relationship("DietRecommendation", back_populates="user", cascade="all, delete-orphan")
    action_logs = relationship("UserActionLog", back_populates="user", cascade="all, delete-orphan")


class UserProfile(Base):
    """
    User health profile with personal data for diet recommendations.
    """
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    
    # Physical measurements
    height = Column(Float, nullable=True)  # Height in cm
    weight = Column(Float, nullable=True)  # Weight in kg
    age = Column(Integer, nullable=True)
    gender = Column(String(20), nullable=True)  # male, female, other
    
    # Health factors
    smoking = Column(Boolean, default=False)
    activity_level = Column(String(50), nullable=True)  # sedentary, light, moderate, active, very_active
    lifestyle = Column(String(100), nullable=True)  # office_worker, student, athlete, etc.
    
    # Diet preferences
    diet_type = Column(String(50), nullable=True)  # normal, vegetarian, vegan, keto, etc.
    allergies = Column(Text, nullable=True)  # Comma-separated allergies
    medications = Column(Text, nullable=True)  # Comma-separated medications
    health_conditions = Column(Text, nullable=True)  # Comma-separated conditions
    
    # Goals
    goal = Column(String(50), nullable=True)  # lose_weight, gain_muscle, maintain, healthy_eating
    daily_calorie_target = Column(Integer, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationship
    user = relationship("User", back_populates="profile")


class Food(Base):
    """Food database with nutritional information."""
    __tablename__ = "foods"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), unique=True, index=True, nullable=False)
    calories = Column(Float, nullable=False)
    portion = Column(String(50), nullable=False)


class Meal(Base):
    """Meal log tracking."""
    __tablename__ = "meals"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    food_name = Column(String(100), nullable=False)
    calories = Column(Float, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)

    user = relationship("User", back_populates="meals")


class Water(Base):
    """Water intake tracking."""
    __tablename__ = "water"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    ml = Column(Integer, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)

    user = relationship("User", back_populates="water_logs")


# ============== New Models for ML System ==============

class UserProgress(Base):
    """
    User progress tracking for ML-based recommendations.
    Stores weekly weight, energy level, and diet adherence for learning.
    """
    __tablename__ = "user_progress"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    
    # Progress data
    weight = Column(Float, nullable=False)  # Current weight in kg
    energy_level = Column(String(20), nullable=False)  # low, normal, high
    adherence = Column(Integer, nullable=False)  # Diet adherence percentage (0-100)
    
    # Calculated changes
    weight_change = Column(Float, nullable=True)  # Change since last measurement
    
    # Timestamps
    week_number = Column(Integer, nullable=True)  # Week of the program
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)

    user = relationship("User", back_populates="progress_logs")


class DietRecommendation(Base):
    """
    Stores diet recommendations with outcomes for ML training.
    Used to learn which recommendations work best for different user profiles.
    """
    __tablename__ = "diet_recommendations"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    
    # Input features (snapshot at recommendation time)
    bmi = Column(Float, nullable=True)
    age = Column(Integer, nullable=True)
    gender = Column(String(20), nullable=True)
    activity_level = Column(String(50), nullable=True)
    goal = Column(String(50), nullable=True)
    smoking = Column(Boolean, default=False)
    
    # Recommendation
    diet_type = Column(String(100), nullable=False)  # ketogenic, high_protein, balanced, etc.
    daily_calories = Column(Integer, nullable=True)
    protein_ratio = Column(Float, nullable=True)  # Percentage
    carb_ratio = Column(Float, nullable=True)
    fat_ratio = Column(Float, nullable=True)
    
    # Outcome tracking
    success_score = Column(Float, nullable=True)  # 0-100, calculated after period ends
    weight_lost = Column(Float, nullable=True)
    adherence_avg = Column(Float, nullable=True)
    energy_avg = Column(Float, nullable=True)
    
    # Explanation data
    explanation = Column(Text, nullable=True)  # JSON with decision factors
    
    # Status
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    ended_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="diet_recommendations")


class UserActionLog(Base):
    """
    Logs user actions for analytics and system improvement.
    """
    __tablename__ = "user_action_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    
    action = Column(String(100), nullable=False)  # login, logout, update_profile, log_meal, etc.
    details = Column(Text, nullable=True)  # JSON with additional details
    
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)

    user = relationship("User", back_populates="action_logs")


