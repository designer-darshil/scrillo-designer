# SCRiLLO — Portfolio & CMS

Monochrome Swiss-editorial portfolio and built-in admin CMS for **Darshil S. Bhuva** (UI/UX & Web Designer), built with React, TypeScript, Vite, Tailwind CSS, GSAP, Anime.js, Lenis, and Supabase.

## Features

- **Public Portfolio (`/`)**: Hero, Marquee, Selected Works with floating hover previews, About / Statement, Core Capabilities, Services & Scope, Career & Education ledger, Design Philosophy, Contact CTA, and Footer.
- **Dedicated Pages**:
  - Case study detail pages at `/work/:slug` with deliverables, metadata strip, gallery, and previous/next navigation.
  - Contact inquiry page at `/contact` backed by `/api/contact` (Nodemailer) with `mailto:` fallback.
  - Custom 404 page (`NotFoundPage`) for unmatched routes and invalid project slugs.
- **Theme & Motion**: Dark/light theme toggle with persisted design tokens (`General Sans`, `IBM Plex Mono`, `Instrument Serif`), Lenis smooth scrolling, GSAP ScrollTrigger reveals, Anime.js interactions, and a custom desktop cursor.
- **Media & Error Resilience**: Reusable `<SafeImage />` wrapper with monochrome SVG fallback (`public/images/fallback-specimen.svg`) and `internalLog` utility to keep internal CMS/API diagnostics hidden on public routes.
- **Admin CMS (`/admin`)**: Protected dashboard with draft/publish workflow (`website_published` snapshot), project editor, media manager, skills/services/categories managers, and site settings.

## Tech Stack

- **Frontend**: React 18, TypeScript, React Router v6, Tailwind CSS
- **Animation & Scroll**: GSAP (`ScrollTrigger`), Anime.js, Framer Motion, Lenis
- **Backend / CMS**: Supabase (`@supabase/supabase-js`), Vercel Serverless API (`api/contact.ts`)

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and configure your Supabase credentials if connecting to a live database (without them, the app falls back to local default data and `localStorage` snapshots):

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### Scripts

```bash
npm run dev      # Start local Vite development server
npm run build    # Type-check with tsc and build production bundle
npm run preview  # Preview the production build locally
```

## Project Structure

```text
├── api/                    # Serverless contact endpoint
├── public/images/          # Static assets & fallback specimen SVG
├── src/
│   ├── admin/              # Protected CMS pages, services, and auth
│   ├── animations/         # GSAP & Lenis configuration
│   ├── components/         # Shared UI components (Header, Footer, SafeImage, etc.)
│   ├── context/            # Theme & WebsiteData providers
│   ├── data/               # Default portfolio seed data
│   ├── design-system/      # Color, typography, spacing, and motion tokens
│   ├── pages/              # Route pages (Home, ProjectDetail, Contact, 404)
│   ├── sections/           # Home page editorial sections
│   └── utils/              # Classname helpers and internal logger
├── supabase/               # Database schema and seed SQL
└── vercel.json             # Deployment routing configuration
```
