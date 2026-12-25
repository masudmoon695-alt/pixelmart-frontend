# PixelMart (Frontend)

PixelMart is a multi-vendor marketplace for digital products. Creators can publish digital assets, admins review submissions, and buyers can purchase, download, and review products.

This repository contains the **Next.js frontend (client)** only. The backend is a separate Express API.

## Live URL

- Frontend: https://pixelmart-frontend-drab.vercel.app/
- Backend API: https://pixelmart-backend.vercel.app/

## Key Features

- **Public marketplace**
  - Landing page with hero search, featured/trending/recent products, creators, reviews, and "How it works"
  - Explore products with URL-based search, filters, sorting, and pagination
  - Product details page with previews, seller info, reviews, and purchase actions
  - Seller public profile page
- **Authentication (Better Auth client)**
  - Email/password register & login
  - Google social login
  - Session-aware protected routes with safe callback redirect
  - Blocked/expired session handling
- **Buyer experience**
  - Cart (localStorage) + checkout summary from backend
  - Stripe Checkout redirect
  - Payment success/failed/cancelled handling
  - Buyer dashboard: overview, purchases, purchase details with download access, reviews, profile
- **Seller experience**
  - Seller application flow (pending/approved/rejected states)
  - Seller dashboard: overview, products CRUD UI, sales, earnings, reviews, profile
  - Product creation/edit with signed Cloudinary image uploads and signed product file uploads (ZIP/PDF)
- **Admin experience**
  - Admin dashboard overview
  - Manage users (role change/block/unblock)
  - Review seller applications (approve/reject with reason)
  - Review products (approve/reject/archive/delete)
  - View orders and payments (filter/search; no manual mark-as-paid)
  - Moderate reviews and manage categories
- **AI recommendations**
  - Explore page "Need help choosing?" panel that posts to `/api/ai/recommendations` and shows suggested products with reasons
- **UI/UX**
  - Responsive layout (mobile/tablet/desktop)
  - Loading, empty, and error states across data views
  - Consistent PixelMart design system (Bricolage Grotesque + Figtree, calm asset-shelf theme)

## Tech Stack / NPM Packages

- **Next.js 15 (App Router)** + **React 19**
- **Tailwind CSS v4** (via `@tailwindcss/postcss`)
- **Better Auth** (`better-auth`) client integration
- **Lucide React** (`lucide-react`) icons
- **Sonner** (`sonner`) toast notifications
- **Recharts** (`recharts`) (installed for dashboard charts)
- **Motion** (`motion`) (installed for animations)
- Utility: `clsx`, `tailwind-merge`, `class-variance-authority`

## Project Structure

```text
src/
  app/
    (public)/        # Public pages (home, products, seller profile, etc.)
    (auth)/          # Login/Register
    (protected)/     # Profile, checkout, payment result pages
    dashboard/       # Buyer/Seller/Admin dashboards
  components/        # UI, layout, product, dashboard, shared components
  hooks/             # useAuth, useCart
  lib/               # api client, auth client, format/validators, constants
```

## Setup (Local Development)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create environment file**
   ```bash
   cp .env.example .env.local
   ```
   (On Windows PowerShell, copy the file manually if needed.)

3. **Fill in `.env.local` values** (see below)

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000`

## Environment Variables

Create a `.env.local` file in the frontend root:

```env
# Backend base URL (Express server). Used by Next.js rewrite and server-side fetches.
API_URL=http://localhost:5000

# Public app URL (used for metadata/auth baseURL fallback)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Notes
- Browser API requests use relative `/api/*` and are proxied to `${API_URL}/api/*` via `next.config.mjs` rewrites.
- `NEXT_PUBLIC_*` variables are exposed to the browser. Do not put secrets there.
- Profile and product images use backend-signed Cloudinary uploads. Configure Cloudinary credentials in the backend `.env`; do not add them to frontend environment variables.
- The backend is responsible for auth/business logic/DB/role enforcement.

## Scripts

- `npm run dev` — start development server
- `npm run build` — production build
- `npm run start` — start production server
- `npm run lint` — lint (if configured)

## Deployment (Vercel)

1. Push this frontend repo to GitHub
2. Import into Vercel
3. Add environment variables in Vercel project settings:
   - `API_URL`
   - `NEXT_PUBLIC_APP_URL`
4. Deploy

## Backend API (separate repo)

This frontend expects the backend routes described in the project spec (public products/categories/sellers, auth session, buyer checkout/orders, seller product management, admin moderation, and AI recommendations). Make sure CORS/cookies are configured on the backend for the deployed frontend domain.

## License

This project is for educational/assignment use unless a license is added.
