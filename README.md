# TripSync India — Travel & Hotel Booking Platform

Full-stack Indian tourism & hotel reservation platform built with **React + Tailwind CSS**, **Node.js / Express**, and **MongoDB Atlas (Mongoose)** featuring **ACID multi-document transactions**, **optimistic concurrency locking**, **10-minute temporary checkout room holds**, **date-overlap availability filtering**, **JWT + Google Identity Services auth**, **Razorpay test-mode payments + webhook verification**, and an **Admin Inventory Dashboard**.

---

## Architecture Overview

| Layer | Files | Purpose |
|---|---|---|
| **Frontend (Modular React/Vite)** | [index.html](file:///d:/project%20trip_sync/index.html), [src/](file:///d:/project%20trip_sync/src/App.jsx) | Vite entry + modular React app with client-side router (`/`, `/stays/:id`, `/itineraries`, `/login`, `/signup`, `/account`, `/admin`), live API sync, loading/error states, 10-min hold timer, Razorpay test checkout |
| **Frontend (Standalone Fallback)** | [standalone.html](file:///d:/project%20trip_sync/standalone.html) | Self-contained Babel + React copy kept for quick single-file preview |
| **Backend REST API** | [server/server.js](file:///d:/project%20trip_sync/server/server.js) | Express API for auth, search/date-overlap filtering/pagination, holds, ACID bookings, Razorpay payments/webhooks, and admin operations |
| **ACID & Concurrency Engine** | [server/services/inventoryService.js](file:///d:/project%20trip_sync/server/services/inventoryService.js) | `mongoose.startSession()` + `withTransaction` + optimistic version lock + hold reclamation |
| **Payment Verification** | [server/services/paymentService.js](file:///d:/project%20trip_sync/server/services/paymentService.js) | Razorpay Orders API (`rzp_test_*`) + HMAC-SHA256 checkout & webhook verification |
| **MongoDB Atlas Schemas** | [server/models/](file:///d:/project%20trip_sync/server/models/booking.js) | `User`, `Hotel`, `RoomInventory`, `RoomHold`, `Booking`, `Subscriber` |

---

## How Double-Booking Prevention & 10-Min Room Holds Work

1. **Optimistic Concurrency Control + ACID Transactions**:
   - Every room SKU in `RoomInventory` carries a `version` integer (`0, 1, 2...`).
   - Inside `session.withTransaction(..., { readConcern: { level: 'snapshot' }, writeConcern: { w: 'majority' } })`, `claimRoomSlotWithOptimisticLock` checks overlapping bookings + active holds (`existing.checkInDate < checkOut && existing.checkOutDate > checkIn`) and executes an atomic conditional update matching `{ _id: inv._id, version: inv.version }`, incrementing `$inc: { version: 1 }`.
   - If two travelers request the last room simultaneously, only **one** transaction matches the read `version`. The second hits a version mismatch (`RetryableLockConflictError` / `WriteConflict`), retries on a fresh snapshot, observes `0` remaining availability, and deterministically fails with **HTTP 409 (`ROOM_SOLD_OUT`)**.
2. **Temporary 10-Minute Room Holds (`RoomHold`)**:
   - Opening checkout triggers `POST /api/holds`, locking 1 unit for `10 minutes` (`status: 'HOLD'`, `expiresAt: now + 600s`) and showing a live `MM:SS` countdown.
   - Expired holds are atomically transitioned (`HOLD -> EXPIRED`) in committed transactions via `reclaimExpiredHolds()` before availability checks or bookings run.
   - Closing checkout or switching rooms calls `POST /api/holds/:holdToken/release` to restore inventory immediately.
3. **Payment Lifecycle (`PENDING -> CONFIRMED`)**:
   - `POST /api/payments/create-order` creates a `PENDING` booking inside an ACID transaction (consuming the hold) and initializes a Razorpay test order.
   - `POST /api/payments/verify` and `POST /api/payments/webhook` verify HMAC-SHA256 signatures before transitioning `status: 'PENDING' -> 'CONFIRMED'` (`paymentStatus: 'PAID'`).

---

## Local Setup

### 1. Backend (`server/`)
```powershell
cd "d:\project trip_sync\server"
copy .env.example .env
# Edit .env and set MONGODB_URI (MongoDB Atlas replica set required for ACID transactions)
npm.cmd install
node server.js
```
API listens on `http://localhost:5000`.

### 2. Google Sign-In Config (Optional)
Paste your Google OAuth 2.0 Web Client ID into [google-config.js](file:///d:/project%20trip_sync/google-config.js#L16) and add `http://localhost:3000` to Authorized JavaScript origins in Google Cloud Console.

### 3. Frontend
```powershell
cd "d:\project trip_sync"
npm.cmd install
npm.cmd run dev
```
Open `http://localhost:3000`.

---

## Automated Concurrency & Payment Tests

Run the full automated suite against MongoDB Atlas (verifies concurrent hold race, hold release, concurrent overlapping-date bookings, non-overlapping date success, expired hold reclamation, and `PENDING -> CONFIRMED` HMAC webhook verification):

```powershell
cd "d:\project trip_sync\server"
npm.cmd run test:concurrency
```

HTTP race test scripts against a running server (`http://localhost:5000`):
- Windows PowerShell: `.\server\tests\test-concurrency.ps1`
- Bash / curl: `bash server/tests/test-concurrency.sh`

---

## Key API Endpoints

- `GET /api/listings?category=hotel&checkIn=2026-12-10&checkOut=2026-12-14&page=1&limit=12` — Date-overlap availability filtering, search, sorting & pagination
- `GET /api/inventory/:itemId?checkIn=&checkOut=` — Live room counts & active checkout holds
- `POST /api/holds` / `DELETE /api/holds/:holdToken` — Acquire & release 10-minute checkout locks
- `POST /api/payments/create-order` / `POST /api/payments/verify` / `POST /api/payments/webhook` — Razorpay test orders, HMAC-SHA256 verification, and `refund.processed` webhook updates
- `POST /api/bookings` — Direct atomic booking inside ACID transaction
- `GET /api/bookings/:refCode/cancellation-quote`, `POST /api/bookings/:refCode/cancel`, `POST /api/auth/bookings/:refCode/cancel` — Policy-based cancellation (`>=48h` 100%, `24-48h` 50%, `<24h` 0%), atomic room restoration, and Razorpay test refund (`CONFIRMED -> CANCELLED`, `PAID -> REFUNDED`)
- `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/google`, `GET /api/auth/me`, `GET /api/auth/bookings` — JWT & Google auth
- `GET /api/admin/overview`, `POST /api/admin/hotels`, `POST /api/admin/hotels/:itemId/rooms`, `POST /api/admin/bookings/:refCode/cancel` — Admin dashboard, inventory creation & admin cancellation/refunds

---

## Deployment Guide (Render Backend + Vercel Frontend)

### 1. MongoDB Atlas Network Access
1. In **MongoDB Atlas → Network Access**, allow Render's outbound connections (`0.0.0.0/0` for Render free/starter tiers, or Render's static outbound IPs if using dedicated IPs).
2. Ensure the connection string (`MONGODB_URI`) points to an Atlas replica set (required for ACID multi-document transactions).

### 2. Deploy Backend on Render
1. Push this repository to GitHub (make sure `server/.env` and `.env` remain excluded via `.gitignore`).
2. In **Render Dashboard → New + → Web Service** (or **New + → Blueprint** using [render.yaml](file:///d:/project%20trip_sync/render.yaml)):
   - **Root Directory**: `server`
   - **Runtime**: `Node` (Node 20+)
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Health Check Path**: `/api/health`
3. Add **Environment Variables** in Render:
   - `MONGODB_URI`: your MongoDB Atlas SRV string
   - `JWT_SECRET`: long random secret (auto-generated in `render.yaml`)
   - `CORS_ORIGIN`: your Vercel URL(s), e.g. `https://your-app.vercel.app,https://*.vercel.app`
   - `GOOGLE_CLIENT_ID`: your Google OAuth Web Client ID
   - Optional: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `ADMIN_EMAILS`
4. Copy your deployed Render URL (e.g. `https://tripsync-india-api.onrender.com`) and verify `https://tripsync-india-api.onrender.com/api/health` returns `"database":"connected"`.

### 3. Deploy Frontend on Vercel
1. In **Vercel Dashboard → Add New → Project**, import the same GitHub repository:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `./` (repository root; SPA rewrites are configured in [vercel.json](file:///d:/project%20trip_sync/vercel.json))
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
2. Add **Environment Variables** in Vercel:
   - `VITE_API_BASE_URL`: `https://<your-render-service>.onrender.com/api`
   - `VITE_GOOGLE_CLIENT_ID` (optional if using [public/google-config.js](file:///d:/project%20trip_sync/public/google-config.js)): your Google OAuth Web Client ID
3. After Vercel finishes building, add your `https://<your-app>.vercel.app` domain to:
   - Render's `CORS_ORIGIN` environment variable
   - Google Cloud Console → OAuth Client → **Authorized JavaScript origins** (if using Google Sign-In)
