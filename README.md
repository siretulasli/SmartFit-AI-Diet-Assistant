# SmartFit – Intelligent Nutrition and Fitness Tracking System

A complete web-based intelligent assistant for tracking daily meals, calorie intake, and water consumption with an NLP-based chat assistant.

![SmartFit Banner](https://img.shields.io/badge/SmartFit-Nutrition%20Tracker-10b981?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0xMiAyQzYuNDggMiAyIDYuNDggMiAxMnM0LjQ4IDEwIDEwIDEwIDEwLTQuNDggMTAtMTBTMTcuNTIgMiAxMiAyem0wIDE4Yy00LjQxIDAtOC0zLjU5LTgtOHMzLjU5LTggOC04IDggMy41OSA4IDgtMy41OSA4LTggOHoiLz48L3N2Zz4=)

## 🌟 Features

- **🔐 User Authentication**: Secure registration and login with Argon2 password hashing
- **🤖 NLP Chat Assistant**: Send natural language messages to log meals automatically
- **🍎 Food Database**: 120+ pre-loaded foods with calorie information
- **📊 Dashboard**: Real-time statistics on daily calories, meals, and water intake
- **💧 Water Tracking**: Easy water intake logging with quick-add buttons
- **📷 Vision Endpoint**: Image upload infrastructure for food detection

## 🛠️ Technology Stack

### Backend
- Python 3.12
- FastAPI
- SQLite
- SQLAlchemy ORM
- Passlib (Argon2)
- Uvicorn

### Frontend
- HTML5
- CSS3
- JavaScript (ES Modules)
- Vite

## 📁 Project Structure

```
SmartFit/
├── backend/
│   ├── main.py           # FastAPI application entry point
│   ├── database.py       # SQLAlchemy configuration
│   ├── models.py         # ORM models (User, Food, Meal, Water)
│   ├── schemas.py        # Pydantic schemas
│   ├── auth.py           # Authentication routes
│   ├── routes.py         # API routes (meals, water, dashboard, vision)
│   ├── chat.py           # Chat endpoint with NLP
│   ├── nlp.py            # NLP food extraction module
│   ├── seed_data.py      # Food database seeding
│   └── requirements.txt  # Python dependencies
│
├── frontend/
│   ├── index.html        # Main HTML entry point
│   ├── package.json      # NPM configuration
│   ├── vite.config.js    # Vite configuration
│   └── src/
│       ├── main.js       # SPA router and app initialization
│       ├── api.js        # API communication layer
│       ├── auth.js       # Session management
│       ├── styles/
│       │   └── main.css  # Complete CSS design system
│       └── pages/
│           ├── login.js      # Login page
│           ├── register.js   # Registration page
│           ├── dashboard.js  # Dashboard with stats
│           └── chat.js       # NLP chat interface
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Python 3.12+
- Node.js 18+
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment (recommended):
   ```bash
   python -m venv venv
   
   # Windows
   venv\Scripts\activate
   
   # macOS/Linux
   source venv/bin/activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Run the server:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

   The API will be available at:
   - API: http://localhost:8000
   - Documentation: http://localhost:8000/docs

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

   The frontend will be available at: http://localhost:5173

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login user |
| GET | `/auth/user/{id}` | Get user by ID |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard/{user_id}` | Get dashboard statistics |

### Meals
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/meals/{user_id}` | Get all meals |
| GET | `/meals/{user_id}/today` | Get today's meals |
| POST | `/meals/{user_id}` | Create meal |
| DELETE | `/meals/{meal_id}` | Delete meal |

### Water
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/water/{user_id}` | Get water logs |
| GET | `/water/{user_id}/today` | Get today's water |
| GET | `/water/{user_id}/today/total` | Get total water today |
| POST | `/water/{user_id}` | Add water intake |
| DELETE | `/water/{water_id}` | Delete water entry |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/chat/{user_id}` | Process chat message |
| GET | `/chat/history/{user_id}` | Get chat history |

### Foods
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/foods` | Get foods database |
| GET | `/foods/{id}` | Get food by ID |

### Vision
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/vision` | Analyze food image |
| POST | `/vision/analyze/{user_id}` | Analyze and log foods |

## 💬 Chat Examples

The NLP assistant understands natural language:

- "I had an apple and a banana for breakfast"
- "Just ate 2 slices of pizza for lunch"
- "I drank a coffee and had some toast"
- "Had a salad with chicken for dinner"

## 🎨 Screenshots

### Login Page
Modern, glassmorphic login interface with aurora background effect.

### Dashboard
Real-time stats showing calories, water intake, and meal history.

### Chat Interface
Conversational UI with message bubbles, food detection, and calorie calculation.

## 📝 Database Schema

```sql
-- Users table
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Foods table (pre-populated with 120+ items)
CREATE TABLE foods (
    id INTEGER PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    calories FLOAT NOT NULL,
    portion VARCHAR(50) NOT NULL
);

-- Meals table
CREATE TABLE meals (
    id INTEGER PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    food_name VARCHAR(100) NOT NULL,
    calories FLOAT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Water table
CREATE TABLE water (
    id INTEGER PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    ml INTEGER NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🔐 Security

- Passwords hashed using Argon2 (winner of Password Hashing Competition)
- Session management via LocalStorage
- CORS configured for development

## 🧪 Testing

### Test Backend Health
```bash
curl http://localhost:8000/health
```

### Test Registration
```bash
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"full_name":"Test User","email":"test@example.com","password":"password123"}'
```

### Test Chat
```bash
curl -X POST http://localhost:8000/chat/1 \
  -H "Content-Type: application/json" \
  -d '{"message":"I ate an apple and a banana"}'
```

## 📄 License

This project was created as a graduation project.

## 👤 Author

SmartFit Development Team

---

Made with ❤️ for a healthier lifestyle
