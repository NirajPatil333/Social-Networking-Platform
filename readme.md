# Social Networking Platform

A Python Full-Stack Social Networking Platform developed as part of the Python Full Stack Internship.

## Project Overview

This application allows users to connect, share posts, interact with other users, and communicate through real-time messaging.

## Technology Stack

**Backend**
- Python
- FastAPI
- SQLAlchemy ORM
- MySQL
- Alembic
- WebSocket

**Frontend**
- HTML
- CSS
- JavaScript

## Features

- User registration and login
- User profile viewing and updating
- Create, view, update and delete posts
- Like and comment on posts
- Send, accept and reject friend requests
- View friends and pending requests
- Real-time messaging using WebSocket
- Persistent message history using REST APIs
- Notifications for likes, comments and friend requests
- User search
- Activity feed

## Project Structure

```text
Social-Networking-Platform/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   ├── dashboard.html
│   └── dashboard.js
│
├── alembic/
├── main.py
├── models.py
├── schemas.py
├── database.py
├── security.py
├── requirements.txt
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Social-Networking-Platform
```

### 2. Create and activate virtual environment

```bash
python -m venv venv
```

Windows:

```powershell
venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure MySQL

Create a MySQL database named:

```sql
CREATE DATABASE social_network;
```

Configure your database connection in the `.env` file according to your `database.py` configuration. Do not upload real passwords or secrets to GitHub.

### 5. Start FastAPI

```bash
uvicorn main:app --reload
```

Open API documentation:

http://127.0.0.1:8000/docs

### 6. Run the frontend

Open `frontend/index.html` using VS Code Live Server.

## Important Notes

- MySQL must be running before starting the backend.
- The frontend communicates with the FastAPI backend.
- WebSocket messaging requires the backend server to remain running.
- The current implementation is a learning project and does not yet provide production-grade authentication or authorization.

## Internship Project

**Internship:** Python Full Stack Internship  
**Project:** Social Networking Platform  
**Project ID:** PY-BN-004
