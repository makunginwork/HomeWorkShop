# TaskFlow Studio — Client Service Portfolio & Real-Time Order Tracking Platform

[![CI](https://github.com/makunginwork/HomeWorkShop/actions/workflows/ci.yml/badge.svg)](https://github.com/makunginwork/HomeWorkShop/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16.3-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-6.19-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-336791?logo=postgresql)

A production full-stack **Client Service Portfolio, Interactive Brief Builder, and Real-Time Order Queue Tracking Platform** built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Prisma ORM (PostgreSQL)**.

**Live Production Site:** [https://home-work-shop.vercel.app](https://home-work-shop.vercel.app)

---

## Key Engineering Highlights

- **Edge-Compatible Stateless JWT Auth & Route Protection (`src/lib/auth.ts`, `src/proxy.ts`):**
  - Uses `jose` (HS256) with `HttpOnly`, `Secure`, `SameSite=Strict` cookies and Next.js 16 `proxy.ts` request interception to protect `/admin/*` pages and `/api/admin/*` routes.
- **API Input Validation & Sliding-Window Rate Limiting (`src/lib/validation.ts`, `src/lib/rate-limit.ts`):**
  - Enforces strict payload schemas, honeypot spam filtering, and per-IP sliding-window rate limits across public review submissions, order lookups, and admin login endpoints.
- **Privacy-First Real-Time Order Tracking (`/client`, `src/app/api/client/orders/route.ts`):**
  - Clients look up live queue progress (`PENDING_DEPOSIT` → `IN_PROGRESS` → `DELIVERED`) using unique order codes (`HW-XXXX`) or phone numbers. Delivery links (`fileLink`) are strictly withheld by the API until the order reaches `DELIVERED`, and bare display-name guessing is blocked.
- **Binary Media Streaming & Edge Caching (`src/app/api/media/[kind]/[id]/route.ts`, `src/lib/media.ts`):**
  - Streams uploaded portfolio/blog imagery with immutable `Cache-Control` headers instead of bloating SSR HTML payloads with inline Base64 data URIs.
- **Interactive Portfolio Lightbox & Order Brief Builder (`src/components/PortfolioGallery.tsx`, `src/components/OrderBriefBuilder.tsx`):**
  - Multi-slide gallery with zoom, keyboard navigation, and touch-swipe support, paired with a pre-fillable Order Brief Builder that generates structured LINE inquiry briefs from selected portfolio references.
- **Full Admin Backoffice (`/admin/dashboard`, `/admin/portfolio`, `/admin/blog`, `/admin/reviews`):**
  - End-to-end CRUD for client orders, multi-image portfolio galleries, categories, blog posts, and customer review moderation with on-demand ISR cache revalidation (`revalidatePath`).
- **Hardened HTTP Security Headers (`next.config.ts`):**
  - Configures `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, and `Referrer-Policy`.

---

## System Architecture

```mermaid
flowchart LR
  Client["Client Browser\n(Public & Admin UI)"] --> Proxy["Next.js 16 Proxy\n(src/proxy.ts)\nJWT Guard & Headers"]
  Proxy --> Pages["App Router SSR / ISR Pages\n/, /portfolio, /contact, /client, /blog"]
  Proxy --> PublicAPI["Public APIs\n/api/reviews\n/api/client/orders\n/api/media/[kind]/[id]"]
  Proxy --> AdminAPI["Protected Admin APIs\n/api/admin/orders\n/api/admin/portfolios\n/api/admin/posts"]
  PublicAPI --> Guard["Validation & Rate Limit\n(src/lib/validation.ts,\nsrc/lib/rate-limit.ts)"]
  AdminAPI --> Auth["Stateless JWT (jose)\n(src/lib/auth.ts)"]
  Pages --> Prisma["Prisma ORM Client\n(src/lib/db.ts)"]
  Guard --> Prisma
  Auth --> Prisma
  Prisma --> DB[("PostgreSQL\n(Neon Serverless)")]
```

---

## Database Schema (Prisma ERD)

```mermaid
erDiagram
  Customer ||--o{ Order : places
  Category ||--o{ Portfolio : contains
  Portfolio ||--o{ PortfolioImage : has

  Customer {
    string id PK
    string lineUid UK
    string displayName
    string phone
    datetime createdAt
  }

  Order {
    string id PK
    string orderCode UK
    string customerId FK
    string title
    decimal totalPrice
    enum status
    datetime startDate
    datetime dueDate
    string fileLink
  }

  Category {
    string id PK
    string name
    string slug UK
    int sortOrder
  }

  Portfolio {
    string id PK
    string categoryId FK
    string title
    string description
    string imageUrl
    boolean published
    int sortOrder
  }

  PortfolioImage {
    string id PK
    string portfolioId FK
    string imageUrl
    int sortOrder
  }

  Post {
    string id PK
    string title
    string slug UK
    string content
    boolean published
    string coverImage
  }

  Review {
    string id PK
    string authorName
    int rating
    string comment
    string lineUid
    boolean visible
  }
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.3 (App Router, ISR, `proxy.ts`) |
| UI & Styling | React 19, TypeScript 5, Tailwind CSS v4 |
| Database & ORM | PostgreSQL (Neon), Prisma ORM 6.19 |
| Authentication | `jose` HS256 JWT (`HttpOnly` Cookie) |
| Deployment & CI | Vercel, GitHub Actions (`ci.yml`) |

---

## Local Development Setup

### 1. Prerequisites
- Node.js `22+`
- PostgreSQL database (local or [Neon](https://neon.tech))

### 2. Install & Configure Environment
```bash
npm install
cp .env.example .env
```

Update `.env` with your values:
```env
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"
ADMIN_PASSWORD="your-strong-admin-password"
JWT_SECRET="your-32-byte-random-secret"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

### 3. Generate Prisma Client & Sync Schema
```bash
npx prisma generate
npx prisma db push
```

### 4. Run Development Server
```bash
npm run dev
```

### 5. Verification & Security Test Suite
```bash
# Type-check & lint
npx tsc --noEmit
npm run lint

# Production build
npm run build

# Automated security, auth & privacy verification (against running server on port 3099)
node scripts/verify-security.js
```

---

## Project Structure

```text
src/
├── app/
│   ├── page.tsx                  # Landing page (ISR) with live showcase & reviews
│   ├── portfolio/                # Public gallery + category routes
│   ├── contact/                  # Direct LINE & interactive Order Brief Builder
│   ├── client/                   # Real-time order status & file delivery lookup
│   ├── blog/                     # Technical articles & guides
│   ├── admin/                    # Protected backoffice (orders, portfolio, blog, reviews)
│   └── api/                      # Public, Auth, Media streaming & Admin CRUD endpoints
├── components/                   # Reusable UI (Navbar, Footer, PortfolioGallery, OrderBriefBuilder)
├── lib/                          # db.ts, auth.ts, brand.ts, media.ts, rate-limit.ts, validation.ts
└── proxy.ts                      # Next.js 16 edge-compatible auth & route protection
```
