# SwiftParcel — Courier Booking & Tracking System

**Course:** ITUE301: Advanced Web Development Frameworks (Open-Book Practical Examination, Set A)  
**Roll Number:** D25DIT094  
**Batch:** C  
**Repository:** `itue301-exam-D25DIT094-C`

---

## Project Overview

SwiftParcel is a full-stack courier booking and tracking platform built with:
- **Frontend:** React (Vite), React Router, Context API
- **Backend:** Express.js, JWT (`jsonwebtoken`), `bcrypt`, `node-cache`, Node.js `EventEmitter`
- **Database:** MongoDB with Mongoose

## Folder Structure

```text
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── events/
│   ├── listeners/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## MongoDB Setup Steps

1. Ensure MongoDB Server is installed and running locally on port `27017` (or use a MongoDB Atlas connection string).
2. Configure `MONGO_URI` in `backend/.env` (for example: `mongodb://127.0.0.1:27017/swiftparcel`).
3. *(Added in Task 4)* Run the seed script from `/backend` to populate operational and non-operational hubs:
   ```bash
   npm run seed
   ```

---

## Running the Backend

```bash
cd backend
cp .env.example .env
# Update MONGO_URI, JWT_SECRET, and PORT in backend/.env
npm install
npm start
# or: node server.js
```

---

## Running the Frontend

```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL in frontend/.env (default: http://localhost:5000/api/v1)
npm install
npm run dev
```

---

## Architecture & Performance Evidence

*(Sections below will be updated as Tasks 2, 3, and 5 are implemented and measured.)*

### Richardson Maturity Model (Task 3)
**Level Reached: Level 2 (HTTP Verbs & Status Codes)**

1. The API exposes resource-oriented URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) paired with semantic HTTP methods (`GET` for reads, `POST` for creation, `PATCH` for partial state updates) and standard status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
2. It does not reach Level 3 because JSON responses do not embed HATEOAS hypermedia links (`_links`) to drive client state transitions.

### Bundle Size Comparison — Lazy Loading Evidence (Task 2)
Measured with `npm run build` (`vite build`) before and after converting `AgentPanel` in `src/App.jsx` to `React.lazy(() => import('./pages/AgentPanel'))` with `<Suspense>`:

| Build Configuration | Main JS Bundle Size | Lazy Chunk (`AgentPanel`) |
| :--- | :---: | :---: |
| **Before Lazy Loading** (eager import) | `220.34 kB` (`gzip: 69.57 kB`) | None (bundled into `index-*.js`) |
| **After Lazy Loading** (`React.lazy` + `Suspense`) | `215.07 kB` (`gzip: 68.88 kB`) | `6.92 kB` (`gzip: 2.46 kB`, `AgentPanel-*.js`) |

*Note:* Extracting `AgentPanel` into its own async chunk prevents customers from downloading agent-only tools on initial load; the `AgentPanel-*.js` chunk is fetched only when an authenticated `agent` visits `/agent`.

### In-Memory Cache Response Times (Task 5)
Measured locally against `GET /api/v1/hubs` (cache invalidated between MISS runs via `PATCH /api/v1/hubs/:id`):

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :---: | :---: |
| Run 1 | 12.89 | 4.08 |
| Run 2 | 7.64 | 3.78 |
| Run 3 | 10.26 | 5.01 |
| **Average** | **10.26 ms** | **4.29 ms** |

*Interpretation:* Serving `GET /api/v1/hubs` from `node-cache` cuts average response time by ~58% (from `10.26 ms` to `4.29 ms`) because in-memory RAM lookup avoids MongoDB query round-trips and serialization overhead.

### Multi-Instance Scaling Analysis (Task 5)
Running 3 backend instances behind a load balancer breaks both in-process `node-cache` and in-process `EventEmitter` because each Node process maintains isolated memory, meaning `cache.del()` on one instance leaves stale hub data in the other two instances until TTL expiry, and background parcel events are invisible to other instances or lost if that process restarts. To adhere to stateless service design—where no ephemeral runtime state lives inside individual API containers—`node-cache` should be replaced with a centralized **Redis** cache (providing consistent cross-instance invalidation), and the in-process `EventEmitter` should be replaced with an external message broker/job queue such as **BullMQ (Redis)** or **RabbitMQ** for durable, horizontally scalable worker processing.

---

## Screenshots

### Frontend UI
**Landing Portal & Sign In**  
![Landing Page](screenshots/landing-page.png)

**Book Parcel Page (Live Render-Derived Tariff Estimator)**  
![Book Parcel Page](screenshots/book-parcel.png)

**My Parcels Page (`ParcelCard` Status Badges & Filter)**  
![My Parcels Page](screenshots/my-parcels.png)

**Lazy-Loaded Agent Panel**  
![Agent Panel](screenshots/agent-panel.png)

### Backend API, Caching & Async Processing
**Book Parcel (`POST /api/v1/parcels` → `201 Created`)**  
![Postman 201 Created](screenshots/postman-201-parcel.png)

**Database Error Mapping (`400 ValidationError` & `409 Duplicate Key`)**  
![Postman 400 ValidationError](screenshots/postman-400-validation.png)  
![Postman 409 Conflict](screenshots/postman-409-duplicate.png)

**Hub Caching Headers (`X-Cache: MISS` then `HIT`)**  
![Postman X-Cache MISS](screenshots/postman-cache-miss.png)  
![Postman X-Cache HIT](screenshots/postman-cache-hit.png)

**Event-Driven Notification (`POST` logged before `[NOTIFY] done`)**  
![Backend Console Log](screenshots/console-notify-async.png)

### Build Chunk & Database Verification
**Vite Production Build (`AgentPanel` Separate Chunk)**  
![Vite Build Output](screenshots/build-agent-chunk.png)

**DevTools Network Tab (`AgentPanel` Lazy Chunk Load)**  
![DevTools Network Tab](screenshots/slow-network-chunk.jpg)

**MongoDB Compass (`swiftparcel.Parcel` Collection)**  
![MongoDB Compass Parcel Document](screenshots/mongodb-compass-parcel.jpg)
