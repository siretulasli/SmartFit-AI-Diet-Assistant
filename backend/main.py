"""
SmartFit Backend - Main Application Entry Point

FastAPI application with CORS support, automatic database initialization,
and all route registrations for the intelligent health decision support system.
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import init_db, SessionLocal
from seed_data import seed_foods, get_food_count
from auth import router as auth_router
from routes import router as api_router
from chat import router as chat_router
from profile import router as profile_router
from progress import router as progress_router
from explainer import router as explainer_router
from simulation import router as simulation_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan handler.
    - Initializes database on startup
    - Seeds food data if empty
    """
    print("🚀 Starting SmartFit Backend v2.0...")
    
    # Initialize database tables
    init_db()
    print("✅ Database tables created")
    
    # Seed food data
    db = SessionLocal()
    try:
        food_count = get_food_count(db)
        if food_count == 0:
            added = seed_foods(db)
            print(f"✅ Seeded {added} foods into database")
        else:
            print(f"✅ Food database already contains {food_count} items")
    finally:
        db.close()
    
    print("✅ SmartFit Backend is ready!")
    print("📖 API Documentation: http://localhost:8000/docs")
    print("📖 ReDoc: http://localhost:8000/redoc")
    
    yield
    
    print("👋 Shutting down SmartFit Backend...")


# Create FastAPI application with comprehensive documentation
app = FastAPI(
    title="SmartFit API",
    description="""
    # SmartFit - Intelligent Health Decision Support System

    An adaptive, ML-powered diet and fitness recommendation API for Computer Engineering graduation project.

    ## Features

    ### 🤖 Hybrid Recommendation System
    - **Rule-based engine**: Initial recommendations based on BMI, age, gender, activity level
    - **ML-adaptive learning**: Decision Tree model learns from user outcomes
    - **Automatic adjustments**: Recommendations adapt based on progress feedback

    ### 📊 Explainable AI
    - Detailed explanations for every recommendation
    - Decision factors with impact levels
    - Transparency in AI decision-making

    ### 📈 User Feedback Loop
    - Weekly progress tracking (weight, energy, adherence)
    - Automatic macro adjustments when progress stalls
    - Diet switch suggestions based on adherence

    ### 🎮 Simulation Mode
    - Test recommendations without login
    - Compare different user profiles
    - Demo mode for presentations

    ### Core Features
    - 🔐 User authentication with Argon2 password hashing
    - 🍎 Food database with 120+ items
    - 🤖 NLP-powered chat for food detection
    - 🥗 Meal tracking and calorie calculation
    - 💧 Water intake monitoring
    - 📷 Vision endpoint for food image analysis
    """,
    version="2.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)


# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite default port
        "http://localhost:3000",  # Alternative frontend port
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "*"  # Allow all origins for development
    ],
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods
    allow_headers=["*"],  # Allow all headers
)


# Register all routers
app.include_router(auth_router)
app.include_router(api_router)
app.include_router(chat_router)
app.include_router(profile_router)
app.include_router(progress_router)
app.include_router(explainer_router)
app.include_router(simulation_router)


@app.get("/", tags=["Root"])
def root():
    """Root endpoint - API welcome message."""
    return {
        "message": "Welcome to SmartFit API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health"
    }


@app.get("/health", tags=["Health"])
def health_check():
    """Health check endpoint for monitoring."""
    return {
        "status": "healthy",
        "service": "SmartFit Backend",
        "version": "1.0.0"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
