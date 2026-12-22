# ABES Lost & Found Portal

A full-stack Lost & Found Portal for ABES Engineering College built as an FSD mini project (CSE DS A) by **Siya Chaudhary**.

## Tech Stack
- **Frontend:** React (Vite), Tailwind CSS, React Router
- **Backend:** Node.js, Express.js, REST APIs
- **Database:** MongoDB Atlas with Mongoose
- **Auth & Security:** bcryptjs, JWT, express-rate-limit, server-side validation & ownership checks
- **Hosting:** Vercel (separate frontend and backend projects)

## Folder Structure
- `client/` — React + Vite frontend
- `server/` — Express + Mongoose API (runs locally via `index.js` and on Vercel via `api/index.js`)

## Modules
1. **User:** Register, login, logout, profile update (bcrypt + JWT).
2. **Item:** Add, edit, delete lost/found posts with title, category, location, date, description, and one optional photo compressed in the browser under 500 KB and stored in MongoDB.
3. **Search:** Keyword search and filters (category, location, date, lost/found). List queries exclude full photos (`.select('-photo')`) and only show small thumbnails; full photos load on the item detail page.
4. **Claim:** Finder sets a verification question, claimant submits a private answer, and finder or admin approves/rejects and marks the item handed over. Answers are never shown publicly.
5. **Notifications:** In-app notifications for claim updates and possible matches (same category and location, opposite type). No email.
6. **Admin:** View unclaimed items, remove posts, manage users (block/unblock/delete), and review claims.

## Local Setup
1. **Backend (`server/`):**
   ```bash
   cd server
   cp .env.example .env
   # Update MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
   npm install
   npm run seed   # Creates the admin account
   npm run dev
   ```
2. **Frontend (`client/`):**
   ```bash
   cd client
   cp .env.example .env
   npm install
   npm run dev
   ```
Open `http://localhost:5173`.
