
SmartFit – Intelligent Nutrition and Fitness Tracking System

SmartFit is a web-based graduation project that I developed to help users track their daily meals, calorie intake, and water consumption in a simple and structured way.
The system focuses on practical nutrition tracking by combining rule-based natural language processing with a modern web interface.

🌟 Project Overview

Tracking daily nutrition and hydration is often difficult due to manual data entry and lack of personalized feedback.
SmartFit addresses this problem by providing an integrated platform where users can log meals and water intake using natural language through a chat interface and monitor their progress via a dashboard.

This project was developed as part of a Bachelor’s Degree graduation project in Computer Engineering.

✨ Features

User Authentication
Secure user registration and login with hashed passwords

NLP-Based Chat Interface
Users can log meals and water intake using natural language messages

Food Database
Predefined food items with calorie information

Dashboard View
Daily statistics for calorie intake, meal history, and water consumption

Water Tracking
Quick and manual water intake logging

Image Upload Infrastructure
An endpoint prepared for image-based food analysis

🛠️ Technology Stack
Backend

Python 3.12

FastAPI

SQLite

SQLAlchemy ORM

Passlib (Argon2 password hashing)

Uvicorn

Frontend

HTML5

CSS3

JavaScript (ES Modules)

Vite

📁 Project Structure
SmartFit/
├── backend/
│   ├── main.py           # FastAPI application entry point
│   ├── database.py       # Database configuration
│   ├── models.py         # ORM models
│   ├── schemas.py        # Pydantic schemas
│   ├── auth.py           # Authentication logic
│   ├── routes.py         # API routes
│   ├── chat.py           # Chat endpoint
│   ├── nlp.py            # Rule-based NLP module
│   ├── seed_data.py      # Initial food data
│   └── requirements.txt
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.js       # Application initialization
│       ├── api.js        # API communication
│       ├── auth.js       # Authentication handling
│       ├── main.css      # Styling
│       ├── dashboard.js
│       ├── chat.js
│       ├── login.js
│       └── register.js
│
└── README.md

🚀 Getting Started
Requirements

Python 3.12 or higher

Node.js 18+

npm

Backend Setup
cd backend
python -m venv venv


Activate the virtual environment:

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate


Install dependencies:

pip install -r requirements.txt


Run the backend server:

uvicorn main:app --reload


Backend will be available at:

API: http://localhost:8000

Swagger Docs: http://localhost:8000/docs

Frontend Setup
cd frontend
npm install
npm run dev


Frontend will be available at:

http://localhost:5173

📡 API Overview
Authentication

POST /auth/register – Register a new user

POST /auth/login – User login

Dashboard

GET /dashboard/{user_id} – Daily statistics

Meals

GET /meals/{user_id} – Get meals

POST /meals/{user_id} – Add meal

DELETE /meals/{meal_id} – Delete meal

Water

GET /water/{user_id} – Water logs

POST /water/{user_id} – Add water intake

Chat

POST /chat/{user_id} – Process chat message

GET /chat/history/{user_id} – Chat history

Vision

POST /vision – Image upload endpoint

💬 NLP Chat Examples

The system supports simple natural language inputs such as:

“I ate an apple and a banana”

“I drank 3 glasses of water”

“Had chicken and rice for dinner”

The NLP module extracts food names and quantities using predefined rules and pattern matching.

🗄️ Database Design

The system uses SQLite and consists of the following main tables:

Users

Foods

Meals

Water

Food data is preloaded to simplify meal logging.

🔐 Security Notes

Passwords are securely hashed using Argon2

Basic session handling is implemented on the client side

CORS is configured for development use

🎓 Project Context

This project was developed as a graduation project for the Department of Computer Engineering.
Its main goal is to demonstrate full-stack development skills and the practical use of NLP techniques in a real-world application.

👤 Author

Siret Ulaşlı
Bachelor’s Degree – Computer Engineering

💙 Developed as a graduation project to promote healthier daily habits.