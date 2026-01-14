"""
SmartFit Backend - Main Application Entry Point
SmartFit Arka Uç - Ana Uygulama Giriş Noktası

FastAPI application with CORS support, automatic database initialization,
and all route registrations for the intelligent health decision support system.

CORS desteği, otomatik veritabanı başlatma ve akıllı sağlık karar destek sistemi
için tüm rota kayıtlarını içeren FastAPI uygulaması.
"""

# ============================================================================
# MODÜL İMPORTLARI - Python ve üçüncü parti kütüphaneler
# ============================================================================
from contextlib import asynccontextmanager  # Async context manager desteği
from fastapi import FastAPI  # Web framework
from fastapi.middleware.cors import CORSMiddleware  # Cross-Origin istekler için

# ============================================================================
# YEREL MODÜL İMPORTLARI - Proje içi modüller
# ============================================================================
from database import init_db, SessionLocal  # Veritabanı bağlantısı
from seed_data import seed_foods, get_food_count  # Örnek veri yükleme
from auth import router as auth_router  # Kimlik doğrulama rotaları
from routes import router as api_router  # Genel API rotaları
from chat import router as chat_router  # Sohbet/NLP rotaları
from profile import router as profile_router  # Kullanıcı profili rotaları
from progress import router as progress_router  # İlerleme takibi rotaları
from explainer import router as explainer_router  # Açıklanabilir AI rotaları
from simulation import router as simulation_router  # Simülasyon modu rotaları


# ============================================================================
# UYGULAMA YAŞAM DÖNGÜSÜ YÖNETİCİSİ
# Uygulama başlatılırken ve kapatılırken çalışan kod bloğu
# ============================================================================
@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan handler.
    Uygulama yaşam döngüsü yöneticisi.
    
    - Initializes database on startup / Başlangıçta veritabanı oluşturur
    - Seeds food data if empty / Boşsa örnek yemek verisi ekler
    """
    print("🚀 Starting SmartFit Backend v2.0...")
    
    # Veritabanı tablolarını oluştur
    # Initialize database tables
    init_db()
    print("✅ Database tables created")
    
    # Örnek yemek verilerini yükle (eğer boşsa)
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
    
    yield  # Uygulama burada çalışmaya devam eder
    
    # Kapatma işlemleri
    print("👋 Shutting down SmartFit Backend...")


# ============================================================================
# FASTAPI UYGULAMASI OLUŞTURMA
# Ana uygulama nesnesi ve API dokümantasyonu
# ============================================================================
# Create FastAPI application with comprehensive documentation
app = FastAPI(
    title="SmartFit API",
    description="""
    # SmartFit - Intelligent Health Decision Support System
    # SmartFit - Akıllı Sağlık Karar Destek Sistemi

    An adaptive, ML-powered diet and fitness recommendation API for Computer Engineering graduation project.
    Bilgisayar Mühendisliği bitirme projesi için uyarlanabilir, ML destekli diyet ve fitness öneri API'si.

    ## Features / Özellikler

    ### 🤖 Hybrid Recommendation System / Hibrit Öneri Sistemi
    - **Rule-based engine**: Initial recommendations based on BMI, age, gender, activity level
    - **ML-adaptive learning**: Decision Tree model learns from user outcomes
    - **Automatic adjustments**: Recommendations adapt based on progress feedback

    ### 📊 Explainable AI / Açıklanabilir Yapay Zeka
    - Detailed explanations for every recommendation
    - Decision factors with impact levels
    - Transparency in AI decision-making

    ### 📈 User Feedback Loop / Kullanıcı Geri Bildirim Döngüsü
    - Weekly progress tracking (weight, energy, adherence)
    - Automatic macro adjustments when progress stalls
    - Diet switch suggestions based on adherence

    ### 🎮 Simulation Mode / Simülasyon Modu
    - Test recommendations without login
    - Compare different user profiles
    - Demo mode for presentations

    ### Core Features / Temel Özellikler
    - 🔐 User authentication with Argon2 password hashing
    - 🍎 Food database with 120+ items
    - 🤖 NLP-powered chat for food detection
    - 🥗 Meal tracking and calorie calculation
    - 💧 Water intake monitoring
    - 📷 Vision endpoint for food image analysis
    """,
    version="2.0.0",
    lifespan=lifespan,
    docs_url="/docs",  # Swagger UI adresi
    redoc_url="/redoc"  # ReDoc adresi
)


# ============================================================================
# CORS YAPILANDIRMASI
# Frontend'den gelen isteklere izin vermek için gerekli ayarlar
# ============================================================================
# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite varsayılan portu
        "http://localhost:3000",  # Alternatif frontend portu
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "*"  # Geliştirme için tüm originlere izin ver
    ],
    allow_credentials=True,  # Çerezlere izin ver
    allow_methods=["*"],  # Tüm HTTP metodlarına izin ver (GET, POST, PUT, DELETE)
    allow_headers=["*"],  # Tüm başlıklara izin ver
)


# ============================================================================
# ROUTER KAYITLARI
# Tüm API endpoint gruplarını ana uygulamaya ekle
# ============================================================================
# Register all routers
app.include_router(auth_router)  # /api/auth/* - Giriş, kayıt, çıkış
app.include_router(api_router)  # /api/* - Yemek, öğün, su takibi
app.include_router(chat_router)  # /api/chat/* - NLP sohbet
app.include_router(profile_router)  # /api/profile/* - Kullanıcı profili
app.include_router(progress_router)  # /api/progress/* - İlerleme takibi
app.include_router(explainer_router)  # /api/explain/* - Öneri açıklamaları
app.include_router(simulation_router)  # /api/simulation/* - Test modu


# ============================================================================
# KÖK VE SAĞLIK KONTROL ENDPOINTLERİ
# ============================================================================
@app.get("/", tags=["Root"])
def root():
    """
    Root endpoint - API welcome message.
    Kök endpoint - API hoş geldin mesajı.
    """
    return {
        "message": "Welcome to SmartFit API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health"
    }


@app.get("/health", tags=["Health"])
def health_check():
    """
    Health check endpoint for monitoring.
    Sağlık kontrolü endpoint'i - sunucu durumu izleme için.
    """
    return {
        "status": "healthy",
        "service": "SmartFit Backend",
        "version": "1.0.0"
    }


# ============================================================================
# DOĞRUDAN ÇALIŞTIRMA
# python main.py komutuyla çalıştırıldığında
# ============================================================================
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",  # Tüm ağ arayüzlerinden erişilebilir
        port=8000,  # Port numarası
        reload=True  # Kod değişikliklerinde otomatik yeniden başlat
    )

