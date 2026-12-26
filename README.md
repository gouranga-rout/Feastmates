# Feast Management

React + Vite frontend, Node.js + Express API, MongoDB database.

## Requirements
- Node.js 20+
- MongoDB Atlas connection string (or local MongoDB)
- npm

## 1. Backend setup
```bash
cd backend
cp .env.example .env
```
Edit `.env` and set:
- `MONGODB_URI`
- `JWT_SECRET` (use a long random secret)
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `CLIENT_ORIGIN` (frontend URL; for local development use `http://localhost:5173`)

Then:
```bash
npm install
npm run dev
```
API runs on `http://localhost:5000`.

## 2. Frontend setup
Open a second terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173`.

## Admin login
Use the username and password configured in `backend/.env`.

## MVP behaviour
- Public page shows countdown to 30 December 2026, friends, totals and payment status.
- Admin can log in, add a friend with a photo, edit/delete friends, and mark pending payments as paid.
- A payment date is recorded only when marking a friend as paid.
- Contribution is fixed at ₹300 per friend.
- Payment status is manually confirmed by the admin. This app does not verify bank/UPI transactions.

## Important photo-storage note
This starter stores uploaded photos in `backend/uploads`. This is fine for local testing.
For Render or another ephemeral hosting platform, use persistent disk storage or move photos to an object-storage service before production deployment. Do not rely on the app filesystem for permanent uploads.

## Deploy
- Deploy `backend` as a Node web service.
- Deploy `frontend` as a static Vite site.
- Set frontend `VITE_API_URL` to the deployed backend URL + `/api`.
- Set backend `CLIENT_ORIGIN` to the deployed frontend URL.
- Set all backend environment variables in the hosting dashboard.
