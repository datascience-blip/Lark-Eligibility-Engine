# Lark Eligibility Engine

A real-time **Lender-wise Securities Eligibility & Approval Engine** built for Lark Finserv's multi-lender Loan Against Securities (LAS) platform.

---

## Overview

Each lender maintains a distinct approved list of securities with different Loan-to-Value (LTV) rules. This engine ingests lender-specific ISIN lists, stores them in PostgreSQL, and performs real-time eligibility checks at loan submission time.

---

## Features

- **Lender Management** — Add, edit, remove lenders with default LTV, min/max ticket size, and security override rules
- **Securities Master** — Browse 15,890+ approved ISINs (ABFL: 6,359 · DSP: 9,531) with paginated search
- **Eligibility Engine** — Real-time ISIN matching against lender-specific approved lists with LTV-based loan calculation
- **Upload Pipeline** — Drag-and-drop Excel upload (.xlsx / .csv) with progress tracking and validation
- **Audit History** — Full traceability of all uploads, eligibility checks and config changes
- **Animated UI** — Clean indigo/purple gradient design inspired by larkfinserv.com

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router) · TypeScript · Tailwind CSS |
| Backend | Next.js API Routes |
| Database | PostgreSQL (via `pg` pool) |
| Icons | Lucide React |

---

## Database Schema

```
lenders              — lender config (LTV, ticket size, status)
lender_securities    — ISIN master per lender (15,890+ rows)
upload_history       — audit log of every file upload
eligibility_logs     — log of every eligibility check
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL running locally

### 1. Clone & Install

```bash
git clone https://github.com/datascience-blip/Lark-Eligibility-Engine.git
cd Lark-Eligibility-Engine
npm install
```

### 2. Configure Environment

Create a `.env.local` file in the root:

```env
DATABASE_URL=postgresql://<user>@localhost:5432/larkEligibleEngine
```

### 3. Create Database

```sql
CREATE DATABASE "larkEligibleEngine";
```

Then run the schema (see `docs/schema.sql` or create tables from the API route definitions).

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
src/
├── app/
│   ├── (app)/
│   │   ├── dashboard/     # Overview with live DB stats
│   │   ├── securities/    # Securities master with search & pagination
│   │   ├── eligibility/   # Real-time eligibility checker
│   │   ├── lenders/       # Lender config (CRUD)
│   │   └── history/       # Audit log
│   └── api/
│       ├── lenders/       # GET, POST, PATCH, DELETE
│       ├── securities/    # GET with pagination & search
│       ├── eligibility/   # POST — runs eligibility check
│       └── history/       # GET audit logs
├── components/
│   ├── Sidebar.tsx
│   └── StatCard.tsx
└── lib/
    └── db.ts              # PostgreSQL connection pool
```

---

## API Reference

### Eligibility Check

```
POST /api/eligibility
```

**Request:**
```json
{
  "lender_ids": [1, 2],
  "securities": [
    { "isin": "INF579M01AY9", "quantity": "100", "price": "1450" }
  ]
}
```

**Response:**
```json
[
  {
    "lender_id": 1,
    "lender_name": "Aditya Birla Finance Ltd",
    "eligible": true,
    "eligible_amount": 1015000,
    "approved_isins": ["INF579M01AY9"],
    "rejected_isins": [],
    "ltv_applied": 70
  }
]
```

---

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |

> ⚠️ Never commit `.env.local` — it is git-ignored by default.

---

## License

Internal use — Lark Finserv © 2026
