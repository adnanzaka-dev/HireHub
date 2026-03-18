# 🏢 HireHub — Smart Campus Recruitment Platform

> A full-stack web application that connects FAST NUCES students with employers for campus recruitment.  
> **CS2004 · FAST NUCES · Spring 2026**  
> **Team:** Adnan (24i-2537) · Qasim (24L-2517) · Emaad (24i-2516)

---

## 📌 Project Description

HireHub is a **Smart Campus Recruitment Platform** built for FAST NUCES. It provides a centralized system where:

- 🎓 **Students** can register, build their profile, browse job listings, and track their applications.
- 🏢 **Employers** can post job opportunities and review student applications (after admin approval).
- 🛡️ **Admins** can manage users, approve employer accounts, and view platform statistics.

The platform uses **role-based access control** so each user type sees only what is relevant to them.

---

## ✨ Features (Sprint 1)

| Feature | Status |
|---|---|
| Student Registration & Login | ✅ Done |
| Employer Registration (with Admin Approval) | ✅ Done |
| Role-based Dashboard (Student / Employer / Admin) | ✅ Done |
| Student Profile Management | ✅ Done |
| Job Listings (Browse & Post) | ✅ Done |
| Job Applications | ✅ Done |
| Admin Stats Panel | ✅ Done |
| Password Hashing (bcrypt) | ✅ Done |
| Firebase Auth Integration | ✅ Done |

---

## 🗂️ Folder Structure

```
HireHub/
├── frontend/                  ← All HTML, CSS, JavaScript files
│   ├── index.html             → Landing page
│   ├── login.html             → Login page
│   ├── register.html          → Registration page
│   ├── dashboard.html         → User dashboard
│   ├── profile.html           → Student profile page
│   ├── css/
│   │   ├── style.css          → Global styles
│   │   ├── auth.css           → Login/Register styles
│   │   ├── dashboard.css      → Dashboard styles
│   │   └── profile.css        → Profile page styles
│   └── js/
│       ├── api.js             → Backend API connection helper
│       ├── auth.js            → Login & Register logic
│       ├── main.js            → Landing page logic
│       ├── dashboard.js       → Dashboard logic
│       └── profile.js         → Profile management logic
│
├── backend/                   ← Node.js + Express REST API
│   ├── server.js              → Main server entry point
│   ├── .env                   → Environment variables (PORT, DB URL)
│   ├── package.json           → Dependencies
│   ├── config/
│   │   └── db.js              → MongoDB connection
│   ├── models/
│   │   ├── User.js            → User schema (Student / Employer / Admin)
│   │   ├── Job.js             → Job listing schema
│   │   └── Application.js     → Job application schema
│   ├── routes/
│   │   ├── auth.js            → Register, Login, Profile endpoints
│   │   ├── jobs.js            → Job CRUD endpoints
│   │   ├── applications.js    → Application endpoints
│   │   └── admin.js           → Admin stats & management
│   └── middleware/
│       └── auth.js            → Authentication middleware
│
├── database/                  ← Database documentation & schema diagrams
└── docs/                      ← Project documentation & iteration reports
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB (via Mongoose) |
| Authentication | bcryptjs, Firebase Auth |
| Dev Tools | VS Code, Postman, MongoDB Compass, Nodemon |

---

## 🚀 How to Run Locally

### Prerequisites
Make sure you have these installed:
- [Node.js (LTS)](https://nodejs.org)
- [MongoDB Compass](https://mongodb.com/products/compass)
- A modern web browser (Chrome recommended)

---

### Step 1 — Start the Database

1. Open **MongoDB Compass**
2. Click **Connect** (default: `localhost:27017`)
3. Leave it running in the background ✅

---

### Step 2 — Start the Backend

```bash
# Navigate to the backend folder
cd backend

# Install dependencies (first time only)
npm install

# Start the server
node server.js
```

You should see:
```
✅ MongoDB Connected: localhost
🚀 HireHub Backend Server running at http://localhost:5000
```

---

### Step 3 — Open the Frontend

1. Go to the `frontend/` folder
2. Open `login.html` in your browser

> **Tip:** You can drag and drop `login.html` directly into Chrome.

---

### Step 4 — Test the App

1. Click **"Create one free"** to register a new account
2. Fill in your details and click **Create Account**
3. You'll be redirected to the **Dashboard** ✅
4. Open MongoDB Compass → `hirehub` database → `users` collection to see your data

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | API health check |
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Login user |
| `GET` | `/api/auth/me` | Get current user profile |
| `PUT` | `/api/auth/profile` | Update user profile |
| `GET` | `/api/jobs` | Get all job listings |
| `POST` | `/api/jobs` | Post a new job (employer) |
| `POST` | `/api/applications` | Submit a job application |
| `GET` | `/api/applications/my` | Get my applications |
| `GET` | `/api/admin/stats` | Admin dashboard statistics |

---

## 👥 Team Roles

| Member | Role |
|---|---|
| **Adnan** (24i-2537) | Frontend — HTML pages, screenshots, submission |
| **Qasim** (24L-2517) | Backend — Server setup, API testing with Postman |
| **Emaad** (24i-2516) | Integration — Firebase Auth, full login flow testing |

---

## ⚠️ Common Issues & Fixes

| Error | Fix |
|---|---|
| `Cannot find module` | Run `npm install` inside the `backend/` folder |
| `MongoDB not connected` | Open MongoDB Compass and click Connect first |
| `Port already in use` | Close other terminals or change PORT in `.env` |
| `Cannot connect to server` | Make sure the backend (Step 2) is running |
| Login not working | Ensure backend is running before opening the frontend |

---

## 📄 License

This project was developed for academic purposes as part of **CS2004 at FAST NUCES, Spring 2026**.
