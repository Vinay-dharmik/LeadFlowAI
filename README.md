# 🚗 LeadFlow AI — Auto Dealership CRM

> AI-powered lead management system for automobile dealerships. Built with React + Flask.

![React](https://img.shields.io/badge/React-19-61dafb?logo=react)
![Flask](https://img.shields.io/badge/Flask-3.1-black?logo=flask)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite)

---

## ✨ Features

### 🎯 AI Lead Scoring
- Automatic 0–100 lead scoring based on source, budget, profile completeness, and engagement
- Temperature classification: 🔴 Hot (75+), 🟡 Warm (40–74), 🔵 Cold (<40)
- Smart auto-assignment via round-robin workload balancing

### 📊 Dashboard
- Real-time KPI cards with animated gradients
- Sales funnel visualization
- Source distribution pie chart
- Lead trends area chart
- Team performance bar chart
- Recent leads quick-view table

### 📋 Lead Management
- Filterable/searchable leads table
- Inline stage change with instant update
- 5 filter dimensions: Stage, Source, Temperature, Priority, Assigned To
- Full CRUD: Create, View, Edit, Delete

### 🗂️ Kanban Pipeline
- 7-stage drag-and-drop board (New Lead → Contacted → Interested → Test Drive → Negotiation → Converted → Lost)
- Optimistic UI updates
- Color-coded stage columns
- Lead cards with score, temperature, car interest, budget

### 📝 Lead Details
- Complete customer profile
- Activity timeline with logging
- AI-generated suggestions sidebar
- Quick action buttons
- Score ring visualization

### 📱 Responsive Design
- Full desktop sidebar layout
- Mobile-first responsive breakpoints
- Collapsible sidebar with overlay

---

## 🏗️ Architecture

```
LeadFlowAI/
├── backend/                 # Flask REST API
│   ├── app.py              # API routes & server
│   ├── models.py           # SQLite models, AI scoring, CRUD
│   ├── seed_data.py        # 75 realistic Indian auto leads
│   ├── requirements.txt    # Python dependencies
│   └── leadflow.db         # SQLite database (auto-generated)
│
├── frontend/               # React SPA (Vite + TypeScript)
│   ├── src/
│   │   ├── App.tsx         # React Router configuration
│   │   ├── api.ts          # API client + utility helpers
│   │   ├── index.css       # Premium design system (600+ lines)
│   │   ├── components/
│   │   │   └── Layout.tsx  # Sidebar + topbar shell
│   │   └── pages/
│   │       ├── Dashboard.tsx   # KPI cards, charts, analytics
│   │       ├── Leads.tsx       # Filterable leads table
│   │       ├── LeadDetail.tsx  # Full lead profile + timeline
│   │       ├── Pipeline.tsx    # Kanban drag-and-drop board
│   │       └── LeadForm.tsx    # Create/edit lead form
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** ≥ 18 & **npm** ≥ 9
- **Python** ≥ 3.10

### 1. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python seed_data.py          # Populate database with 75 leads
python app.py                # Start API at http://localhost:5001
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev                  # Start React at http://localhost:5173
```

### 3. Open the app
Navigate to **http://localhost:5173** in your browser.

---

## 🎨 Design System

| Token | Value | Usage |
|-------|-------|-------|
| Primary | `#5B6CFF` | Buttons, links, active states |
| Accent | `#FF7A00` | Highlights, badges, CTAs |
| Success | `#10B981` | Positive metrics, converted |
| Warning | `#F59E0B` | Caution states, warm leads |
| Error | `#EF4444` | Errors, lost leads, hot alerts |
| Sidebar | `#0F172A` | Navigation background |
| Font | Inter | All UI text |
| Radius | `12px` | Cards, buttons, inputs |

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Dashboard stats & charts |
| GET | `/api/leads` | All leads (sorted by score) |
| POST | `/api/leads` | Create new lead |
| GET | `/api/leads/:id` | Lead detail + activities |
| PUT | `/api/leads/:id` | Update lead |
| DELETE | `/api/leads/:id` | Delete lead |
| POST | `/api/leads/:id/stage` | Update lead stage |
| POST | `/api/leads/:id/activity` | Log new activity |
| GET | `/api/pipeline` | Leads grouped by stage |
| GET | `/api/users` | All team members |
| GET | `/api/meta` | Sources, stages, priorities, fuels, etc. |

---

## 🧠 AI Scoring Algorithm

```
Score = Source Score (5-25) + Budget Score (5-20) + Profile Score (3-10) + Status Boost (3-15) + Call Outcome (5-8)

Temperature:
  ≥ 75 → 🔴 Hot
  ≥ 40 → 🟡 Warm
  < 40 → 🔵 Cold
```

---

## 📸 Pages Overview

1. **Dashboard** — KPI cards, funnel chart, source pie, trend area chart, team performance
2. **All Leads** — Searchable & filterable data table with inline stage updates
3. **Lead Detail** — Full profile, activity timeline, AI suggestions, score ring
4. **Pipeline** — 7-column Kanban board with drag-and-drop
5. **New Lead Form** — Multi-section form with validation and auto-classification

---

## 🖼️ Screenshots

### Dashboard
![Dashboard Overview](screenshot/dashboard1.png)
![Dashboard Insights](screenshot/dashboard2.png)
![Dashboard Charts](screenshot/dashboard3.png)

### All Leads
![All Leads View 1](screenshot/alllead.png)
![All Leads View 2](screenshot/alllead2.png)

### Pipeline
![Pipeline Board](screenshot/pipeline.png)

### New Lead Form
![New Lead Form](screenshot/newlead.png)

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite 7 |
| Charts | Recharts |
| Icons | Lucide React |
| Drag & Drop | @hello-pangea/dnd |
| Routing | React Router DOM v7 |
| Backend | Flask 3.1, Python 3.13 |
| Database | SQLite 3 |
| API | RESTful JSON |
| Styling | Custom CSS Design System |

---

## 📄 License

Built for DeltaX — Internal use.
