# ClaimReady — ABES Lost & Found Portal

A full-stack campus Lost & Found web application built for **ABES Engineering College** as an FSD mini project (CSE DS A) by **Siya Chaudhary**.

### Live Demo

- **Website:** https://lost-and-found-five-coral.vercel.app
- **Code:** https://github.com/SiyaChaudhary1107/LostAndFound

> **Presentation / Demo Mode:** On `/login` (or if the backend is offline on the home page), click **Student Demo** or **Admin Demo** to explore preloaded sample items, claims, notifications, and the admin activity timeline without touching the real database.

---

## Project Overview

ClaimReady helps students and staff report lost or found items on campus, search listings by category/location/date, verify ownership through private finder questions, and coordinate safe handovers.

## Key Features

1. **User Authentication & Profile:** Register, login, logout, and update roll number/phone using `bcryptjs` password hashing, JWT (`7d`), and rate-limited auth endpoints.
2. **Lost & Found Posting:** Create, edit, and delete posts with title, category, campus location, date, description, and an optional photo compressed in the browser under `500 KB` (with a lightweight thumbnail for fast browsing).
3. **Search & Filters:** Keyword search plus filters for Lost/Found type, category, location, and exact date with pagination. List queries exclude full-size photos (`.select('-photo')`) until an item is opened.
4. **Private Verification Claims:** Finders set a verification question on found items. Claimants submit private answers visible only to the finder and admin; contact details are shared only after approval.
5. **In-App Notifications:** Automatic alerts for claim updates (submitted, approved, rejected, handed over) and possible item matches (same category and location).
6. **Admin Dashboard:** View unclaimed items, remove posts, review claims, and block/unblock or delete user accounts.

## Technologies Used

- **Frontend:** React 18 (Vite), Tailwind CSS, React Router, `lucide-react`, Inter font
- **Backend:** Node.js, Express.js, REST APIs, `express-rate-limit`
- **Database:** MongoDB Atlas with Mongoose
- **Security:** `bcryptjs`, JSON Web Tokens (`jsonwebtoken`), CORS allowlist, server-side ownership & role checks
- **Hosting:** Vercel (`client/vercel.json` for SPA routing, `server/vercel.json` + `server/api/index.js` for serverless Express)

## Folder Structure

- `client/` — React + Vite frontend
- `server/` — Express + Mongoose REST API

## Local Setup & Running

### 1. Backend (`server/`)
```bash
cd server
cp .env.example .env
# Update MONGODB_URI, JWT_SECRET, CLIENT_URL, ADMIN_EMAIL, ADMIN_PASSWORD in .env
npm install
npm run seed   # Creates the admin account
npm run dev    # Starts API on http://localhost:5001
```

### 2. Frontend (`client/`)
```bash
cd client
cp .env.example .env
# Ensure VITE_API_URL=http://localhost:5001
npm install
npm run dev    # Starts app on http://localhost:5173
```

Open **http://localhost:5173** in your browser.
