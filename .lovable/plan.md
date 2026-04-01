

## DhruFusion Unlock Service — Web Platform

A bilingual (PT-BR / EN) web application for managing phone unlocking services via the DhruFusion API, with both a customer-facing storefront and an admin panel.

### Architecture
- **Frontend**: React + Tailwind + shadcn/ui
- **Backend**: Supabase (auth, database, Edge Functions)
- **API Proxy**: Edge Functions proxy all DhruFusion API calls, keeping credentials server-side

### Customer Experience

**1. Landing Page**
- Hero section explaining the unlock service
- Language toggle (PT-BR / EN) in the header
- Call-to-action to browse services or sign in

**2. Authentication**
- Email/password signup & login via Supabase Auth
- User profile with order history

**3. Service Catalog**
- Browse IMEI and file-based unlock services (fetched from DhruFusion API)
- Service detail page showing requirements, supported models, providers, pricing

**4. Order Flow**
- Select service → Enter IMEI (or upload file) → Review → Place order
- Dynamic form fields based on service requirements (model, provider, MEP, PIN, etc.)
- Order confirmation with reference number

**5. Order Tracking**
- Dashboard showing all user orders with status
- Real-time status check against DhruFusion API
- Order detail view with full processing information

### Admin Panel

**1. Dashboard**
- Account balance & info from DhruFusion
- Order statistics overview

**2. Order Management**
- View all orders (IMEI + file) across all customers
- Search, filter by status/service/date
- Check detailed order status from DhruFusion

**3. Service Management**
- View and browse all available IMEI & file services
- See service details, models, providers, MEP lists

**4. Customer Management**
- View registered users and their order history

### Supabase Edge Functions (API Proxy)

Edge functions that securely proxy requests to the DhruFusion API:
- `dhrufusion-account` — account info & balance
- `dhrufusion-services` — list/detail services, models, providers, MEPs
- `dhrufusion-orders` — place & query IMEI/file orders

### Database (Supabase)

- **profiles** — user display info
- **user_roles** — admin/user roles (separate table, RLS-secured)
- **orders** — local order records linked to DhruFusion order references
- **services_cache** — optional cache of service listings

### Internationalization
- Simple i18n system with PT-BR and EN translation files
- Language toggle persisted in localStorage
- All UI text externalized to translation keys

