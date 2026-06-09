# Bidde.AI — AI-Powered Freelance Opportunity Agent

<div align="center">

**Discover. Match. Pitch. Track.**

An intelligent SaaS platform that continuously discovers freelance projects, analyzes their relevance to your profile using AI, generates personalized proposals via Gemini, and lets you manage your entire bid pipeline from a single dashboard.

</div>

---

## ✨ Feature Overview

| Feature | Description |
|---|---|
| 🔐 **JWT Auth** | Secure registration/login with protected routes |
| 👤 **Freelancer Profile** | Skills, portfolio, resume upload, hourly rates |
| 🤖 **AI Discovery Engine** | Extensible scrapers with deduplication & RSS support |
| 🎯 **AI Matching** | Gemini-powered relevance score (0–100) with strengths & gaps |
| ✍️ **Proposal Generator** | 4 tones (Short, Detailed, Professional, Friendly) |
| 📊 **Bid Status Tracker** | Kanban board: Submitted → Approved → Delivered |
| 🔔 **Smart Notifications** | High-match alerts, daily limit warnings, proposal ready |
| 📈 **Deep Analytics** | Recharts dashboards with conversion rates & win ratios |
| ⚙️ **Agent Settings** | Match threshold, daily limits, budget ranges, auto-bid toggle |
| 🧠 **Feedback Learning** | User ratings improve future proposal quality |

---

## 🏗️ Tech Stack

```
Frontend  → React 18 + Vite + Tailwind CSS v3 + Zustand + Recharts
Backend   → FastAPI + Motor (async MongoDB) + Pydantic v2
AI        → Google Gemini API (gemini-1.5-flash) with mock fallback
Queue     → Celery + Redis (discovery & matching background jobs)
Database  → MongoDB (9 collections with proper indexes)
Deploy    → Docker + Docker Compose
```

---

## 🚀 Quick Start (Docker)

### 1. Clone & configure environment

```bash
git clone <your-repo-url>
cd Bidde

# Copy environment template
cp .env.example .env
```

### 2. Edit `.env` with your values

```env
JWT_SECRET_KEY=your-long-random-secret-here
GEMINI_API_KEY=your-gemini-api-key          # Optional – mock fallback works without it
MONGODB_URL=mongodb://mongodb:27017
REDIS_URL=redis://redis:6379/0
```

> **Get a free Gemini API key** at [aistudio.google.com](https://aistudio.google.com/app/apikey)

### 3. Build and launch

```bash
docker compose up --build
```

| Service | URL |
|---|---|
| React Frontend | http://localhost:80 |
| FastAPI Backend | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |

---

## 💻 Local Development (Without Docker)

### Prerequisites
- Python 3.11+
- Node.js 20+
- MongoDB (local or Atlas)
- Redis (local or Docker)

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate       # Windows
# source venv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Set environment variables
cp ../.env.example .env
# Edit .env with local values

# Start FastAPI server
uvicorn app.main:app --reload --port 8000
```

### Celery Workers (in separate terminals)

```bash
# Worker
celery -A app.workers.celery_app worker --loglevel=info

# Beat Scheduler (optional, for periodic discovery)
celery -A app.workers.celery_app beat --loglevel=info
```

### Frontend

```bash
cd frontend

# Install dependencies (already done if you cloned fresh)
npm install

# Create frontend env file
echo "VITE_API_URL=http://localhost:8000/api" > .env

# Start dev server
npm run dev
```

Frontend will be live at **http://localhost:5173**

---

## 📁 Project Structure

```
Bidde/
├── backend/
│   ├── app/
│   │   ├── agents/          # AI Agents (Discovery, Matching, Proposal, Feedback, Notification)
│   │   ├── api/
│   │   │   └── endpoints/   # FastAPI routers (auth, profile, projects, proposals...)
│   │   ├── core/            # Config, database, security utilities
│   │   ├── schemas/         # Pydantic validation schemas
│   │   ├── utils/           # Gemini API client with mock fallback
│   │   ├── workers/         # Celery app & background task definitions
│   │   └── main.py          # FastAPI application entry point
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── components/      # GlassCard, Sidebar, Navbar, Layout, ProtectedRoute
│   │   ├── pages/           # Dashboard, Projects, ProposalGenerator, BidsTracker...
│   │   ├── services/        # Axios API client with JWT interceptors
│   │   ├── store/           # Zustand global state (auth, profile, notifications)
│   │   └── main.jsx         # React entry point
│   ├── tailwind.config.js
│   ├── nginx.conf
│   └── Dockerfile
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🤖 AI Agent Architecture

```
Discovery Agent  →  Fetches jobs from mock/RSS sources, deduplicates
     ↓
Matching Agent   →  Gemini analyzes profile vs. job → match_score (0-100)
     ↓
Proposal Agent   →  Gemini writes 4 tone variations (Short/Detailed/Pro/Friendly)
     ↓
Notification Agent → Alerts user for high matches, proposals ready, limits hit
     ↓
Feedback Agent   →  User ratings improve future proposal tone/style
```

All agents are modular — add new ones by implementing the base interface in `app/agents/`.

---

## 🔌 API Documentation

Interactive Swagger UI is available at **http://localhost:8000/docs** when the backend is running.

### Key Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Create new account |
| `POST` | `/api/auth/login` | Get JWT access token |
| `GET/PUT` | `/api/profile` | Freelancer profile |
| `POST` | `/api/profile/resume` | Upload resume (PDF/DOCX) |
| `GET/PUT` | `/api/settings` | Agent configuration |
| `GET` | `/api/projects` | List matched projects (with filters) |
| `PUT` | `/api/projects/{id}/status` | Approve / Archive match |
| `POST` | `/api/projects/trigger-discovery` | Manual job scan |
| `POST` | `/api/proposals` | Generate AI proposal |
| `PUT` | `/api/proposals/{id}/status` | Update bid status |
| `GET` | `/api/analytics/dashboard` | Dashboard metrics |
| `GET` | `/api/notifications` | Alert list |
| `POST` | `/api/feedback` | Submit relevance feedback |

---

## 🗄️ MongoDB Collections

| Collection | Purpose |
|---|---|
| `users` | Auth credentials |
| `profiles` | Freelancer profile data |
| `agent_settings` | Per-user AI configuration |
| `projects` | Discovered freelance jobs |
| `project_matches` | User↔Project relevance scores |
| `proposals` | AI-generated bid letters + status |
| `feedback` | User ratings for learning |
| `notifications` | In-app alert messages |
| `activity_logs` | Audit trail of actions |

---

## 🐳 Production Deployment

### Railway / Render

1. Push to GitHub
2. Connect repo in Railway/Render dashboard
3. Set environment variables from `.env.example`
4. Deploy — services auto-discover via internal DNS

### VPS (Ubuntu)

```bash
# Install Docker
curl -fsSL https://get.docker.com | sh

# Clone & configure
git clone <repo> && cd Bidde
cp .env.example .env && nano .env

# Deploy
docker compose up -d --build
```

---

## ⚠️ Important Notes

- **Auto Bid Mode** is disabled by default. When enabled, it marks proposals as `submitted` automatically. Always verify proposals manually before enabling.
- The system does **not** violate any platform ToS — it uses extensible feed parsers and mock generators. Upwork/Freelancer official API integration can be added through their developer programs.
- Without a `GEMINI_API_KEY`, the app runs in **sandbox mode** using a local heuristic matching engine and template-based proposal generator.

---

## 📄 License

MIT License — free to use, modify and deploy.
