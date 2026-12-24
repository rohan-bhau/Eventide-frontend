# Eventide — Event Discovery & Ticketing Platform (Frontend)

Next.js (App Router) + TypeScript + Tailwind CSS + Redux Toolkit (RTK Query) frontend for **Eventide**, an event discovery and ticket booking web application backed by an Express + PostgreSQL + Stripe API.

## Problem Statement

Event organizers often rely on spreadsheets and manual payment checks to manage seat counts, which causes oversold events, unverified registrations, and slow venue check-ins. Eventide provides attendees with real-time seat counts, Stripe checkout, and printable ticket receipts, while giving organizers and admins dedicated dashboards to manage events, check-ins, users, and payments.

## Live Links & Repositories

- **Live Frontend App:** `https://<your-vercel-app>.vercel.app` *(update after Vercel deploy)*
- **Live API Server:** `https://<your-render-service>.onrender.com/api/v1/health` *(update after Render deploy)*
- **Frontend Repository:** https://github.com/rohan-bhau/Eventide-frontend
- **Server Repository:** https://github.com/rohan-bhau/Eventide-server

## Roles & Dashboards

- **Attendee (`/dashboard/attendee`):** Personal booking KPIs, full booking history with payment and booking status badges, printable ticket receipts (`/tickets/[id]`), attendee note editing, cancellation with automatic seat restoration, and cleanup of unpaid pending attempts.
- **Organizer (`/dashboard/organizer`):** Live organizer KPIs, Recharts revenue-by-event bar chart, event creation/editing with ImgBB cover image upload, seat capacity controls, and per-event attendee check-in workflow (`PAID -> CONFIRMED -> CHECKED_IN / CANCELLED`).
- **Admin (`/dashboard/admin`):** Platform-wide KPIs, Recharts 6-month revenue bar chart, user search/role assignment/blocking (`/dashboard/admin/users`), all-events moderation (`/dashboard/admin/events`), and a complete payments ledger (`/dashboard/admin/payments`).

## Test Credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@eventide.app` | `Admin@12345` |
| Organizer | `organizer@eventide.app` | `Organizer@12345` |
| Attendee | `attendee@eventide.app` | `Attendee@12345` |

## Key Features

- **Public Discovery:** Full editorial homepage with search hero, category browsing, featured upcoming spotlight, city filters, FAQ accordion, and a dedicated `/events` listing page with URL-synced server-side search, filtering, sorting, and pagination.
- **Authentication & Reload-Safe Private Routes:** Email/password registration and login plus Google Identity Services sign-in. On page reload, `AuthBootstrap` hydrates session state via `GET /api/v1/auth/me` using the `httpOnly` cookie while `RouteGuard` shows a skeleton and preserves the intended URL (`?redirect=...`) for unauthenticated visitors.
- **Stripe Sandbox Checkout & Printable Receipts:** Quantity stepper with server-calculated totals, Stripe hosted checkout redirect, return-URL verification (`/checkout/success`), cancellation page (`/checkout/cancel`), and native print-to-PDF ticket passes (`/tickets/[id]`).
- **Accessible & Responsive UI:** Tested across mobile (`360px`), tablet, and desktop layouts with layout-matched loading skeletons, empty states, error states with retry, confirmation dialogs for destructive actions, and Zod client validation matching the backend.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript (strict mode)
- **Styling & Icons:** Tailwind CSS v4, `lucide-react`, `clsx`, `tailwind-merge`
- **State & Data Fetching:** Redux Toolkit, RTK Query (`credentials: "include"` + tag invalidation)
- **Validation:** Zod
- **Charts:** Recharts

## Token Storage & Security Notes

JWTs are never stored in `localStorage` or accessible to client-side JavaScript. The Express backend sets an `httpOnly` cookie (`eventide_token`), and RTK Query sends it automatically using `credentials: "include"`. Logging out calls `POST /api/v1/auth/logout` and wipes cached private data via `baseApi.util.resetApiState()`.

## Key Design Decision: URL-Synced Filters & Shared Event Form

On `/events`, search keywords, category, city, price range, availability, sort order, and page number live in URL query parameters (`useSearchParams`) rather than isolated React state. Reloading the page, using the browser Back button after opening an event detail page, or sharing a filtered link always preserves the exact server-side query.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
