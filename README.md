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
- Pending Task 3 implementation.

### Bundle Size Comparison — Lazy Loading Evidence (Task 2)
- Pending Task 2 implementation and build measurement.

### In-Memory Cache Response Times (Task 5)
- Pending Task 5 implementation and Postman timing measurement.

### Multi-Instance Scaling Analysis (Task 5)
- Pending Task 5 analysis.
