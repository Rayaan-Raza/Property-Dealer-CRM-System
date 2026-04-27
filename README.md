# Property Dealer CRM System

A full-stack CRM system for property dealers built with Next.js (App Router), MongoDB, NextAuth, and Tailwind CSS.

## Tech Stack

- **Frontend:** Next.js 16, React 19, Tailwind CSS, Recharts, Lucide Icons
- **Backend:** Next.js API Routes, Mongoose ODM
- **Database:** MongoDB
- **Auth:** NextAuth.js v4 with JWT + Credentials provider
- **Email:** Nodemailer
- **Real-time:** Polling (10-second intervals)
- **Export:** XLSX (Excel), jsPDF (PDF)

## Features

- User Authentication (Signup / Login with bcrypt password hashing)
- Role-Based Access Control (Admin & Agent roles)
- Full Lead CRUD with validation (Zod)
- Automatic Lead Scoring (High / Medium / Low based on budget)
- Lead Assignment & Reassignment (Admin to Agent)
- Activity Timeline / Audit Trail for every lead
- Smart Follow-up Reminder System (overdue / stale detection)
- WhatsApp Click-to-Chat Integration
- Email Notifications (new lead, assignment)
- Analytics Dashboard with Charts (Recharts)
- Export Leads to Excel and PDF
- Rate Limiting (50 req/min for agents, 500 req/min for admins)
- Responsive / Mobile-friendly UI

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### Installation

```bash
npm install
```

### Environment Setup

Copy `.env.example` to `.env.local` and update the values:

```bash
cp .env.example .env.local
```

Key variables:
- `MONGODB_URI` — MongoDB connection string
- `NEXTAUTH_SECRET` — Random secret for JWT signing
- `NEXTAUTH_URL` — Your app URL (http://localhost:3000)
- `EMAIL_*` — SMTP credentials for email notifications (optional)

### Seed Database

Populate the database with sample data:

```bash
npm run seed
```

This creates:
- Admin: `admin@crm.com` / `admin123`
- Agent: `ali@crm.com` / `agent123`
- Agent: `sara@crm.com` / `agent123`
- Agent: `usman@crm.com` / `agent123`
- 12 sample leads with activity history

The seed script reads **`MONGODB_URI` from `.env.local`** (same as the Next.js app). If login says “Invalid email or password” after seeding, you were likely writing users to a different database than the app uses—fix `MONGODB_URI` in `.env.local`, then run `npm run seed` again.

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/
│   ├── api/                    # API Routes
│   │   ├── auth/               # NextAuth + Signup
│   │   ├── leads/              # Lead CRUD + Assign + Activity
│   │   ├── agents/             # Agent listing
│   │   └── analytics/          # Aggregation endpoint
│   ├── admin/                  # Admin pages (dashboard, leads, agents, analytics)
│   ├── agent/                  # Agent pages (dashboard, leads)
│   ├── login/                  # Login page
│   └── signup/                 # Signup page
├── components/
│   ├── layout/                 # Sidebar, DashboardLayout
│   ├── leads/                  # LeadTable, LeadForm, Filters, Timeline, Modals
│   ├── providers/              # SessionProvider
│   └── ui/                     # Badge, Modal, StatsCard
├── hooks/                      # usePolling
├── lib/                        # MongoDB, Auth, Email, Scoring, Validation, Rate Limiter
├── models/                     # Mongoose schemas (User, Lead, Activity)
├── scripts/                    # Database seed script
├── types/                      # TypeScript interfaces
└── middleware.ts               # Route protection + RBAC
```

## Lead Scoring Logic

| Budget Range       | Score | Priority |
|--------------------|-------|----------|
| > PKR 20,000,000   | 100   | High     |
| PKR 10M – 20M      | 60    | Medium   |
| < PKR 10,000,000   | 30    | Low      |

## API Endpoints

| Method | Endpoint                      | Description           | Auth    |
|--------|-------------------------------|-----------------------|---------|
| POST   | /api/auth/signup              | Register user         | Public  |
| POST   | /api/auth/[...nextauth]       | Login (NextAuth)      | Public  |
| GET    | /api/leads                    | List leads            | All     |
| POST   | /api/leads                    | Create lead           | All     |
| GET    | /api/leads/[id]               | Lead detail + timeline| All     |
| PUT    | /api/leads/[id]               | Update lead           | All     |
| DELETE | /api/leads/[id]               | Delete lead           | Admin   |
| PUT    | /api/leads/[id]/assign        | Assign lead           | Admin   |
| GET    | /api/leads/[id]/activity      | Activity timeline     | All     |
| GET    | /api/agents                   | List agents           | Admin   |
| GET    | /api/analytics                | Dashboard analytics   | Admin   |
