"""
Database configuration module for SmartFit
Veritabanı yapılandırma modülü - SmartFit

Uses SQLAlchemy with SQLite for data persistence
Veri kalıcılığı için SQLAlchemy ve SQLite kullanır
"""

# ============================================================================
# MODÜL İMPORTLARI - SQLAlchemy bileşenleri
# ============================================================================
from sqlalchemy import create_engine  # Veritabanı motoru
from sqlalchemy.ext.declarative import declarative_base  # ORM taban sınıfı
from sqlalchemy.orm import sessionmaker  # Oturum fabrikası

# ============================================================================
# VERITABANI YAPILANDIRMASI
# ============================================================================
# SQLite database URL - creates smartfit.db in the backend folder
# SQLite veritabanı URL'i - backend klasöründe smartfit.db oluşturur
SQLALCHEMY_DATABASE_URL = "sqlite:///./smartfit.db"

# Create engine with SQLite-specific settings
# SQLite'a özel ayarlarla veritabanı motoru oluştur
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, 
    connect_args={"check_same_thread": False}  # FastAPI ile SQLite için gerekli
)

# Session factory for database operations
# Veritabanı işlemleri için oturum fabrikası
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for all ORM models
# Tüm ORM modelleri için taban sınıf
Base = declarative_base()


# ============================================================================
# YARDIMCI FONKSİYONLAR
# ============================================================================
def get_db():
    """
    Dependency function to get database session.
    Veritabanı oturumu almak için bağımlılık fonksiyonu.
    
    Yields a database session and ensures proper cleanup.
    Veritabanı oturumu sağlar ve düzgün temizlik yapar.
    """
    db = SessionLocal()
    try:
        yield db  # Oturumu kullan
    finally:
        db.close()  # Her durumda oturumu kapat


def init_db():
    """
    Initialize the database by creating all tables.
    Tüm tabloları oluşturarak veritabanını başlat.
    
    Called on application startup.
    Uygulama başlangıcında çağrılır.
    """
    # Modelleri import et (tabloları kaydetmek için)
    from models import User, Food, Meal, Water  # Import models to register them
    Base.metadata.create_all(bind=engine)

