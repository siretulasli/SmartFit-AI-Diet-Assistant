"""
Authentication module for SmartFit
Kimlik Doğrulama modülü - SmartFit

Handles user registration and login with Argon2 password hashing
Kullanıcı kaydı ve girişini Argon2 şifre hashleme ile yönetir
"""

# ============================================================================
# MODÜL İMPORTLARI
# ============================================================================
from fastapi import APIRouter, Depends, HTTPException, status  # API rotaları ve bağımlılıklar
from sqlalchemy.orm import Session  # Veritabanı oturumu
from passlib.hash import argon2  # Güvenli şifre hashleme algoritması

from database import get_db  # Veritabanı bağlantısı
from models import User  # Kullanıcı modeli
from schemas import UserCreate, UserLogin, UserResponse, PasswordChange  # Pydantic şemaları

# Router oluştur - /api/auth altında çalışacak
router = APIRouter(prefix="/api/auth", tags=["Authentication"])


# ============================================================================
# ŞİFRE HASHLEME FONKSİYONLARI
# ============================================================================
def hash_password(password: str) -> str:
    """
    Hash a password using Argon2 algorithm.
    Argon2 algoritması ile şifreyi hashle.
    
    Argon2 is the winner of the Password Hashing Competition and is
    recommended for secure password storage.
    Argon2, Şifre Hashleme Yarışması'nın kazananıdır ve güvenli
    şifre saklama için önerilir.
    """
    return argon2.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify a password against its Argon2 hash.
    Şifreyi Argon2 hashiyle doğrula.
    
    Returns True if the password matches, False otherwise.
    Şifre eşleşirse True, aksi halde False döner.
    """
    try:
        return argon2.verify(plain_password, hashed_password)
    except Exception:
        return False


# ============================================================================
# API ENDPOINTLERİ - Kayıt, Giriş, Kullanıcı Bilgisi
# ============================================================================
@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """
    Register a new user.
    Yeni kullanıcı kaydı oluştur.
    
    - Validates email uniqueness / E-posta benzersizliğini kontrol eder
    - Hashes password with Argon2 / Şifreyi Argon2 ile hashler
    - Creates user record in database / Veritabanında kullanıcı kaydı oluşturur
    - Returns user data (excluding password) / Kullanıcı verisini döner (şifre hariç)
    """
    # E-posta daha önce kayıtlı mı kontrol et
    # Check if email already exists
    existing_user = db.query(User).filter(User.email == user_data.email.lower()).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"  # E-posta zaten kayıtlı
        )
    
    # Hashlenmiş şifreyle yeni kullanıcı oluştur
    # Create new user with hashed password
    new_user = User(
        full_name=user_data.full_name.strip(),
        email=user_data.email.lower().strip(),
        password_hash=hash_password(user_data.password)
    )
    
    # Veritabanına ekle ve kaydet
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return new_user


@router.post("/login", response_model=UserResponse)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    """
    Authenticate a user.
    Kullanıcı kimlik doğrulaması yap.
    
    - Looks up user by email / E-posta ile kullanıcıyı bul
    - Verifies password against stored hash / Şifreyi hashe karşı doğrula
    - Returns user data on success / Başarılıysa kullanıcı verisini döner
    - Raises 401 on failure / Başarısızlıkta 401 hatası döner
    """
    # E-posta ile kullanıcıyı bul
    # Find user by email
    user = db.query(User).filter(User.email == credentials.email.lower()).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"  # Geçersiz e-posta veya şifre
        )
    
    # Şifreyi doğrula
    # Verify password
    if not verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"  # Geçersiz e-posta veya şifre
        )
    
    return user


@router.get("/user/{user_id}", response_model=UserResponse)
def get_user(user_id: int, db: Session = Depends(get_db)):
    """
    Get user by ID.
    ID'ye göre kullanıcı getir.
    
    Used to verify session validity.
    Oturum geçerliliğini doğrulamak için kullanılır.
    """
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"  # Kullanıcı bulunamadı
        )
    
    return user


@router.post("/change-password/{user_id}")
def change_password(user_id: int, password_data: PasswordChange, db: Session = Depends(get_db)):
    """
    Change user password.
    Kullanıcı şifresini değiştir.
    
    - Verifies current password / Mevcut şifreyi doğrula
    - Updates to new password / Yeni şifreye güncelle
    """
    # Kullanıcıyı bul
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Mevcut şifreyi doğrula
    if not verify_password(password_data.current_password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect"
        )
    
    # Yeni şifreyi hashle ve kaydet
    user.password_hash = hash_password(password_data.new_password)
    db.commit()
    
    return {"message": "Password changed successfully"}


