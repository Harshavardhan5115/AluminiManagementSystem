# Alumni Management System

A full-stack **Alumni Management System** connecting **Students**, **Alumni**, and **Administrators** through a unified REST API, a responsive **React + Vite** web portal, a native **Kotlin Android** mobile app, and a **Neon Serverless PostgreSQL** database.

---

## Repository Structure

```text
AluminiManagementSystem/
├── backend/                     # PHP 8.2 REST API & Database Scripts
│   ├── sql/                     # PostgreSQL & legacy MySQL schemas/migrations
│   ├── tests/                   # DB & endpoint verification scripts
│   ├── uploads/                 # Event banners & profile images
│   ├── db.php                   # Neon PostgreSQL (PDO pgsql) + mysqli-compat layer
│   ├── Dockerfile               # Container config for Render / Docker hosting
│   └── *.php                    # REST API endpoints (auth, events, jobs, mentorship, etc.)
└── frontend/
    ├── web/                     # React + Vite responsive web application
    └── android/                 # Native Kotlin Android Studio (Gradle) project
```

---

## Tech Stack Used

| Layer | Technologies |
| :--- | :--- |
| **Database** | **Neon Serverless PostgreSQL** (migrated from MySQL/MariaDB via `alumnidata_postgres.sql`) |
| **Backend API** | **PHP 8.2**, **PDO (`pdo_pgsql`)**, custom `mysqli`-compatible wrapper, **Apache / Docker** |
| **Web Frontend** | **React 19**, **Vite 6**, **Lucide React**, responsive CSS3 |
| **Mobile App** | **Kotlin**, **Android SDK**, **Retrofit 2**, **OkHttp 3**, **Gson**, **Gradle (KTS)** |
| **Deployment** | **Neon** (Database) · **Render** (Backend Docker) · **Vercel** (Web Frontend) |

---

## Core Features by Role

- **Admin**
  - Dashboard analytics (alumni count, student count, active events, job postings, recent activity)
  - Create, edit, and delete Events, Job Postings, Announcements, and Fund Campaigns
  - Review and approve/reject Alumni Mentor applications
  - Browse full Alumni & Student directories
- **Alumni**
  - Apply to become a Mentor and approve/reject Student mentee requests
  - Browse & register for Events, post Job Referrals, and view Fund Campaigns
  - Join/create Communities, publish posts, and like posts
  - View & update Alumni profile (company, location, department, batch year)
- **Student**
  - Browse available Mentors and send Mentorship requests with topics
  - View & register for Events, apply to Job Postings, and read Announcements
  - Explore the Alumni Directory and participate in Communities
  - View & update Student profile (CGPA, department, interests, address)

---

## Local Development Setup

### 1. Database (Neon PostgreSQL)
1. Create a Neon project at [neon.tech](https://neon.tech) and run [`backend/sql/alumnidata_postgres.sql`](backend/sql/alumnidata_postgres.sql) in the Neon **SQL Editor**.
2. Copy [`backend/.env.example`](backend/.env.example) to `backend/.env` and set your `DATABASE_URL`.

### 2. Backend (PHP)
Ensure PHP 8.2+ has `pdo_pgsql` and `pgsql` enabled, then run:
```powershell
cd backend
php -S 0.0.0.0:8081
```
Verify at `http://localhost:8081/tests/test_db.php`.

### 3. Web Frontend (React + Vite)
```powershell
cd frontend/web
npm install
npm run dev
```
Open `http://localhost:5173` (Vite proxies `/api` to `http://localhost:8081`).

### 4. Android App (Kotlin)
Open `frontend/android/` in **Android Studio**, verify `BASE_URL` in `ApiClient.kt` (`http://10.0.2.2:8081/` for local emulator or your live Render URL), and run on an emulator or device.

---

## Online Deployment Architecture

1. **Database:** Hosted on **Neon** (`DATABASE_URL` with SSL required).
2. **Backend:** Deployed on **Render** as a **Docker Web Service** (`Root Directory: backend`, env var `DATABASE_URL`).
3. **Web App:** Deployed on **Vercel** (`Root Directory: frontend/web`, `Build Command: npm run build`, `Output Directory: dist`, env var `VITE_API_URL` pointing to Render).
4. **Android App:** Points `BASE_URL` in `ApiClient.kt` to the live Render HTTPS URL.

---

## Summary & Conclusion

The Alumni Management System brings together institutional alumni, current students, and administrators on one shared cloud-backed platform. With a unified PHP + Neon PostgreSQL backend powering both a responsive React web portal and a native Android application, the project is ready for end-to-end local testing as well as seamless cloud deployment on Neon, Render, and Vercel. Future enhancements can include real-time chat, automated email/push notifications, and online payment gateway integration for fund campaigns.
