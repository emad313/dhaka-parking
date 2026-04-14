# Dhaka Parking Finder

Lightweight single-repo Vue + Leaflet app that stores data in browser-side SQLite (sql.js).

Features:
- Map view using OpenStreetMap + Leaflet
- Client-side SQLite database using sql.js (persisted to localStorage)
- Submissions go to moderation (status = pending)
- Comments linked to parking entries
- Search, filters, and a small admin moderation panel

Run locally

1. Install dependencies:

```bash
npm install
```

2. Start dev server:

```bash
npm run dev
```

Open http://localhost:5173 and try the app.

Admin demo password: `admin` (front-end demo only)

Notes
- This project runs entirely in the browser: API routes are emulated by a small fetch interceptor and the database is a sql.js instance persisted to `localStorage`.
- The SQLite schema is in `src/api/db.js` and includes `parkings` and `comments` tables.
