# PlacementPulse

A personal placement tracker I built to stay on top of job applications during my campus placement season. Gets pretty chaotic juggling multiple companies, rounds, and deadlines — this helps keep everything in one place.

---

## What it does

- Add companies you applied to and track their status (applied, shortlisted, rejected, offered)
- Log interview rounds per application — HR, technical, GD, etc.
- Dashboard gives a quick overview: total active, upcoming deadlines, offer count
- Filter and search across all your applications

---

## Stack

- **Frontend** — React 18, Vite, Tailwind CSS, Axios
- **Backend** — Flask (Python), Flask-JWT-Extended, SQLAlchemy
- **Database** — MySQL

---

## Getting started

You will need Python 3.10+, Node 18+, and a running MySQL instance.

**1. Create the database**

```sql
CREATE DATABASE placementpulse;
```

**2. Set up environment variables**

```bash
cd backend
cp .env.example .env
# open .env and fill in SECRET_KEY, DATABASE_URL, JWT_SECRET_KEY
```

**3. Start the backend**

```bash
cd backend
pip install -r requirements.txt
python run.py
```

Runs on `http://localhost:5000`. SQLAlchemy creates the tables automatically on first start.

**4. Start the frontend**

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173`.

---

## API routes

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | No | Create account |
| POST | /api/auth/login | No | Login, get JWT |
| GET | /api/auth/me | JWT | Current user |
| GET | /api/applications | JWT | List applications |
| POST | /api/applications | JWT | Add application |
| GET | /api/applications/:id | JWT | Get with rounds |
| PUT | /api/applications/:id | JWT | Update |
| DELETE | /api/applications/:id | JWT | Delete |
| POST | /api/applications/:id/rounds | JWT | Add round |
| DELETE | /api/rounds/:id | JWT | Delete round |
| GET | /api/dashboard/stats | JWT | Stats + deadlines |

---

## Project structure

```
placementpulse/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── models.py
│   │   └── routes/
│   │       ├── auth.py
│   │       ├── applications.py
│   │       ├── rounds.py
│   │       └── dashboard.py
│   ├── config.py
│   ├── run.py
│   ├── requirements.txt
│   └── setup.sql
└── frontend/
    └── src/
        ├── api/axios.js
        ├── context/AuthContext.jsx
        ├── components/
        └── pages/
```

---

## A few things to know

- Never commit your `.env` file — it is in `.gitignore` already
- Tables are auto-created by SQLAlchemy on first run
- JWT is stored in localStorage on the frontend side

---

Built this for myself during placements. If you find it useful, feel free to fork it.
