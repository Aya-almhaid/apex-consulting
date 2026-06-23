# Apex Consulting

A full-stack business consulting landing page with a real lead-capture system, built with React and Express. Visitors can browse services and submit consultation requests; an admin panel manages incoming inquiries and the services catalog.

## Tech Stack

- **Frontend:** React 19, Vite, React Router v7, Axios
- **Backend:** Node.js, Express 5, JWT authentication, bcryptjs
- **Database:** SQLite (via better-sqlite3)

## Features

- Marketing homepage with services preview and client testimonials
- Full services listing page
- Consultation request form that saves real leads to the database
- Admin login and dashboard: manage inquiry status (new → contacted → quoted → closed) and full CRUD on services

## Demo Account (seeded on first run)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@apexconsulting.com | admin123 |

## Local Setup

```bash
cd server
npm install
echo "JWT_SECRET=your_secret_here" > .env
npm start
```

```bash
cd client
npm install
npm run dev
```

Backend runs on port 5008, frontend on Vite's default dev port.
