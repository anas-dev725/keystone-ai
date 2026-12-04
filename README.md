# Keystone AI

An AI-powered real estate brokerage CRM, call desk, and property portfolio workspace built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **shadcn/ui**.

---

## Features

- **Landing Page & Auth (`/`, `/signin`, `/signup`)**
  - Architectural Minimalist navbar with Light & Dark mode support (**Charcoal & Copper** theme).
  - Centered dynamic Hero with a native **Keystone AI** brokerage workspace preview, **The Platform** editorial workflow overview, interactive **How It Works** step switcher, **Before → After** comparison, capability matrix, UAE broker feedback, and FAQ.
  - Local demo authentication (`demo@propelai.local` / `demo1234`) backed by `localStorage` so the entire app runs without requiring a live Supabase instance.
- **Overview (`/dashboard`)**
  - Clickable KPI cards (**Active Buyers**, **Client Calls (7d)**, **Closing Rate**, **Deal Volume**).
  - **Priority Follow-ups** ranked by urgency with buyer initials, budget/area metadata, and direct call deep-linking.
  - **Upcoming Property Viewings** strip with live `Confirmed` / `Pending` toggling, **Buyer Pipeline** funnel chart, **Recent Activity** call feed, and **Featured Portfolio Listings**.
- **Leads (`/dashboard/leads`)**
  - **Buyer Pipeline** management with 1-click stage filter pills (`New`, `Contacted`, `Qualified`, `Negotiating`, `Closed`), search across name/area/email/phone, live stage editing, buyer creation, and removal.
- **Call Center (`/dashboard/calls`)**
  - **Client Call Desk** with buyer context preview, outbound call simulation with live transcription, mute/recording controls, **Test Inbound** call simulation, sentiment filtering, and chat-style transcript viewer.
- **Viewings Calendar (`/dashboard/calendar`)**
  - Monthly calendar highlighting dates with booked property tours, day-by-day agenda, status toggling (`Confirmed` / `Pending`), and **Book Viewing** modal.
- **AI Insights (`/dashboard/insights`)**
  - **Buyer Intelligence** with clickable **Top Must-Haves** & **Trending Locations** tags, **Buyer Profiles**, **Listing Matches** with side-panel property details & local pitch generation, and **Objections & Risks**.
- **Listings (`/dashboard/listings`)**
  - **Property Portfolio** with `Active` / `Pending` / `Sold` filter pills, type/bedroom/sort controls, `AED / sqft` pricing, **Add Listing**, **Schedule Viewing**, and **Share with Buyer** (WhatsApp, SMS, Email).

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 5, React Router v6, TanStack Query
- **UI & Styling:** Tailwind CSS, shadcn/ui, Radix UI, Lucide Icons, Framer Motion, Recharts, `next-themes`
- **Backend / Integrations (Optional / Ready for Production):** Supabase (`supabase/migrations`, `supabase/functions`), Twilio Voice SDK (`@twilio/voice-sdk`)

---

## Getting Started (Local Development)

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**

### Installation & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server (http://localhost:8080)
npm run dev
```

On Windows PowerShell where `npm.ps1` is restricted by execution policy, use `npm.cmd`:

```powershell
npm.cmd install
npm.cmd run dev
```

### Demo Login Credentials
- **URL:** `http://localhost:8080/signin`
- **Email:** `demo@propelai.local`
- **Password:** `demo1234`

*(You can also click **Fill** on the Sign In page, **Continue with Google**, or submit **Sign Up** to enter the local demo workspace.)*

---

## Available Scripts

- `npm run dev` — Start Vite development server on port `8080`
- `npm run build` — Build production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest unit tests

---

## Project Structure

```text
src/
├── components/
│   ├── BrandMark.tsx               # Keystone AI architectural SVG logo
│   ├── ProtectedRoute.tsx          # Auth & guest route guards
│   ├── dashboard/
│   │   ├── AppSidebar.tsx          # Grouped navigation + Active Demand card
│   │   ├── DashboardLayout.tsx     # Header, live Notifications popover, Profile menu
│   │   ├── BuyerProfileCard.tsx    # Buyer dossier cards
│   │   └── ListingMatches.tsx      # Property matching & detail side panel
│   └── ui/                         # shadcn/ui components
├── data/
│   └── mockData.ts                 # Seeded UAE buyers, calls, listings & insights
├── hooks/
│   └── use-auth.ts                 # Local demo auth state hook
├── lib/
│   ├── demo-auth.ts                # localStorage session helpers
│   ├── demo-data.ts                # localStorage CRUD for leads, calls, listings & viewings
│   └── api/listings.ts             # Supabase listing/scraping API hooks (for live backend)
└── pages/
    ├── Index.tsx                   # Landing page
    ├── SignIn.tsx / SignUp.tsx     # Auth pages
    └── dashboard/
        ├── Overview.tsx
        ├── Leads.tsx
        ├── CallCenter.tsx
        ├── CalendarView.tsx
        ├── AIInsights.tsx
        └── Listings.tsx
```
