<div align="center">
  <img src="frontend/src/assets/brand/docusense-symbol-tile.svg" alt="DocuSense AI Logo" width="84" height="84" />
  <h1>DocuSense AI + YDIS</h1>
  <p>
    <strong>Intelligent Document Classification, Prioritization, Parallel Routing, and Youth Development Information System</strong><br />
    Built for the Local Youth Development Office (LYDO) &amp; Sangguniang Kabataan (SK) of Cabanglasan, Bukidnon
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=111" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 8" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Flask-Python_3-111111?style=flat-square&logo=flask&logoColor=white" alt="Flask" />
    <img src="https://img.shields.io/badge/PostgreSQL-18-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/Scikit--learn-TF--IDF_+_LR-F7931E?style=flat-square&logo=scikitlearn&logoColor=white" alt="Scikit-learn" />
  </p>
</div>

---

## Overview

**DocuSense AI + YDIS** streamlines document intake, AI-assisted classification, human-in-the-loop verification, parallel multi-office routing, tamper-evident audit logging, and municipal youth profiling for Cabanglasan's 15 barangays.

### Key Capabilities

- **AI Classification & Prioritization** — Extracts text from uploaded PDFs/images (via pretrained Tesseract OCR when scanned) and predicts document category (`ABP`, `ABYIP`, `CBYDP`, `Constitution and By-laws`, `List of Members`, `List of Officers`, `Other`) and urgency (`High`, `Medium`, `Low`) using TF-IDF + Logistic Regression with confidence scoring.
- **Human-in-the-Loop Verification** — LYDO Officers review AI predictions, flag low-confidence items (`< 75%`), override categories or urgency levels, and record verification reasons.
- **Parallel Multi-Office Routing** — Dispatch verified documents simultaneously to one or more LGU receiving offices (e.g., LGU Planning Office, Budget Office, Mayor's Office, Accounting Office, MSWDO) with per-office receipt acknowledgement and timeline tracking.
- **Hash-Chained Audit Ledger** — Every authentication, verification, override, routing, and receipt event is logged with SHA-256 hash chaining (`previous_hash` → `current_hash`) for tamper-evident accountability.
- **Youth Development Information System (YDIS)** — Barangay-scoped youth registry (ages 15–30) with modal encoding, Excel (`.xlsx`) template export and bulk import, plus municipality-wide demographic analytics.
- **Role-Based Access Control & Offline Auth** — Session-cookie authentication with account lockout protection, LYDO-approved SK registration, and offline 15-minute password reset codes.

---

## User Roles & Permissions

| Role | Scope & Core Responsibilities |
| :--- | :--- |
| **`LYDO_OFFICER`** | System administrator & verifier: manages barangays and LGU receiving offices, approves/rejects SK registrations, issues 15-minute password reset codes, verifies/corrects AI predictions, routes documents in parallel, inspects the Audit Ledger, and views YDIS registry (**read-only**) & statistics. |
| **`SK_CHAIRPERSON`** | Self-registers for an active barangay (requires LYDO approval); uploads SK plans & youth organization documents, tracks submission timelines, and **exclusively** encodes, edits, and imports Excel youth records for their assigned barangay. |
| **`PLANNING_OFFICE`** | Receives routed plans in the Planning Inbox, acknowledges receipt (*Mark as Received*), tracks routed documents, and views aggregated YDIS statistics only. |

> [!IMPORTANT]
> Only **`SK_CHAIRPERSON`** accounts can create, edit, or bulk-import youth records in the YDIS registry. **`LYDO_OFFICER`** has read-only access to youth records, and **`PLANNING_OFFICE`** only sees aggregated statistics.

---

## Architecture & Database Schema

```text
docusense-ai/
├── backend/                  # Flask REST API, SQLAlchemy models, RBAC & seed CLI
│   ├── app.py                # App factory, CORS, healthcheck & Flask CLI commands
│   ├── config.py             # Strict .env-only configuration loader
│   ├── extensions.py         # SQLAlchemy instance
│   ├── seed.py               # 15 Cabanglasan barangays & optional dev user seeding
│   ├── models/auth.py        # Barangay, User, PasswordResetToken models
│   ├── routes/               # /api/auth/* and /api/barangays, /api/users/*
│   ├── utils/rbac.py         # @login_required and @role_required decorators
│   └── .env.example          # Required environment variables template
└── frontend/                 # React 19 + Vite 8 + Tailwind CSS v4 SPA
    ├── public/               # Favicon & PWA web-icon assets
    └── src/
        ├── assets/           # Brand logo kit, isometric illustrations & ERD
        ├── components/       # UI primitives, brand logo, modals & Excel importer
        ├── context/          # AuthContext & AppDataContext
        ├── layouts/          # AppLayout, Sidebar, TopBar & AuthShell
        └── pages/            # auth/, lydo/, sk/, planning/, shared/
```

<details>
<summary>View Entity-Relationship Diagram (ERD)</summary>

![DocuSense AI + YDIS ERD](frontend/src/assets/docusense-erd.png)

</details>

---

## Getting Started

### Prerequisites

- **Node.js** 20+ and **npm**
- **Python** 3.11+
- **PostgreSQL** 15+ (or SQLite for quick local testing)

### 1. Backend Setup (Flask)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install flask flask-sqlalchemy flask-cors python-dotenv psycopg2-binary werkzeug
```

Create your local environment file from the template:

```bash
cp .env.example .env
```

Edit `backend/.env` with your local values:

```env
FLASK_ENV=development
FLASK_DEBUG=true
FLASK_HOST=127.0.0.1
FLASK_PORT=5000

SECRET_KEY=replace-with-a-long-random-secret-key
DATABASE_URL=postgresql://docusense_user:your_password@localhost:5432/docusense_db
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

SESSION_COOKIE_SAMESITE=Lax
SESSION_LIFETIME_HOURS=8
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_MINUTES=15
RESET_TOKEN_MINUTES=15

# Optional: set only for local development user seeding
SEED_DEFAULT_PASSWORD=your-dev-seed-password
```

> [!NOTE]
> `backend/config.py` intentionally contains **no hardcoded fallback secrets or database URLs**. The server will fail fast if any required variable is missing from `backend/.env`.

Initialize the database and start the API server:

```bash
flask --app app init-db
python app.py
```

The backend runs at `http://127.0.0.1:5000` (health check: `GET /api/health`).

### 2. Frontend Setup (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Available Commands

### Frontend (`frontend/`)

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server on `http://localhost:5173` |
| `npm run build` | Build the production bundle to `frontend/dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run `oxlint` static checks |
| `npm run bones` | Rebuild `boneyard-js` skeleton loaders from the running dev server |

### Backend (`backend/`)

| Command | Description |
| :--- | :--- |
| `python app.py` | Start the Flask API server using `FLASK_HOST`, `FLASK_PORT`, and `FLASK_DEBUG` |
| `flask --app app init-db` | Create database tables and seed Cabanglasan's 15 barangays |
| `flask --app app reset-password <username>` | Offline CLI password reset for any user account (clears lockouts) |

> [!TIP]
> If an `LYDO_OFFICER` account is ever locked out offline, run `flask --app app reset-password lydo` directly on the server to recover access without email or internet connectivity.

---

## Brand Assets

Production SVG/PNG logo variants, favicons, the HTML brand presentation board, and usage guidelines are stored in [`frontend/src/assets/brand/`](frontend/src/assets/brand/BRAND_GUIDELINES.md).
