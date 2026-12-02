# TripSync India — Travel & Hotel Booking Platform

Full-stack Indian tourism & hotel reservation platform built with **React + Tailwind CSS**, **Node.js / Express**, and **MongoDB Atlas (Mongoose)** featuring **ACID multi-document transactions**, **optimistic concurrency locking**, **10-minute temporary checkout room holds**, **date-overlap availability filtering**, **JWT + Google Identity Services auth**, **Razorpay test-mode payments + webhook verification**, and an **Admin Inventory Dashboard**.

---

## Architecture Overview

| Layer | Files | Purpose |
|---|---|---|
| **Frontend (Modular React/Vite)** | [src/](file:///d:/project%20trip_sync/src/App.jsx) | Client-side router (`/`, `/stays/:id`, `/itineraries`, `/login`, `/signup`, `/account`, `/admin`), live API sync, loading/error states, 10-min hold timer, Razorpay test checkout |
| **Frontend (Standalone HTML)** | [index.html](file:///d:/project%20trip_sync/index.html) | Self-contained Babel + React bundle kept in sync for instant browser preview |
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
- `POST /api/payments/create-order` / `POST /api/payments/verify` / `POST /api/payments/webhook` — Razorpay test orders & HMAC-SHA256 verification
- `POST /api/bookings` — Direct atomic booking inside ACID transaction
- `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/google`, `GET /api/auth/me`, `GET /api/auth/bookings` — JWT & Google auth
- `GET /api/admin/overview`, `POST /api/admin/hotels`, `POST /api/admin/hotels/:itemId/rooms` — Admin dashboard & inventory creation

---

## Deployment Guide

- **Backend (Render / Railway)**: Use [render.yaml](file:///d:/project%20trip_sync/render.yaml) (`rootDir: server`, `startCommand: node server.js`). Set `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN` (your Vercel URL), and optional `RAZORPAY_*` keys.
- **Frontend (Vercel)**: Connect the repo root (`npm run build`, output `dist`, SPA rewrites configured in [vercel.json](file:///d:/project%20trip_sync/vercel.json)). Set `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`.
