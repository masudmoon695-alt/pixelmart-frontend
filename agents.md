# AGENTS.md — PixelMart Frontend (client repo)

## 1. Project
PixelMart is a multi-vendor marketplace for digital products. Sellers publish, Admin approves, Buyers purchase, download and review. This repo is the **client only**. The backend is a separate Express server.

## 2. Stack
- Next.js 15 (App Router, latest patched release), React 19
- JavaScript/JSX (TypeScript only where already needed)
- Tailwind CSS, shadcn/ui
- `motion` (Framer Motion), `sonner`, Recharts, `lucide-react`
- Better Auth **client** (`better-auth/react`, `jwtClient`, `inferAdditionalFields`)
- Cloudinary (signed profile and product image uploads, private product files), Stripe Checkout (hosted redirect)
- Deploy: Vercel

Check current official docs before using a library API.

## 3. Hard rules
1. No MongoDB, Better Auth server instance or business logic here. They live in the backend.
2. Do not create `app/api/*` routes; they would shadow the `/api` proxy.
3. Role checks in the UI are for experience only. The backend is the authority.
4. Never send `role`, `userId`, `sellerId`, price or status in a request unless the endpoint is an admin action that requires it.
5. No dummy products, reviews, creators or chart data. Every list has loading, empty and error states.
6. No email verification or forgot password.
7. The design and code must not resemble course modules or earlier projects.
8. No secrets in code. Only `NEXT_PUBLIC_*` values reach the browser.

## 4. Structure
```
src/
  app/
    (public)/     # Header + content + Footer
    (auth)/       # login, register
    (protected)/  # profile, checkout, payment/*
    dashboard/    # own shell: buyer/ seller/ admin/
    loading.js  error.js  global-error.js  not-found.js
  components/     # ui/ (shadcn), layout/, product/, search/, dashboard/, charts/, shared/
  lib/            # auth-client, api, cloudinary, format, validators
  hooks/          # useAuth, useCart
```
Server Components by default. Add `"use client"` only for state, effects, events or motion.

## 5. Backend connection
`next.config.mjs` rewrites `/api/:path*` to `${API_URL}/api/:path*`. This keeps auth cookies first-party.

- Browser requests use relative `/api/...`.
- Server Components fetch public data from `API_URL` directly.
- `lib/api` adds `Authorization: Bearer <jwt>` from `authClient.token()` for private calls. On 401 it fetches a new token and retries once, then sends the user to login.
- Do not store the JWT in `localStorage`.
- Response shape: `{ success, data, meta }` or `{ success: false, message, errors }`. Show `message` to the user.
- Money arrives as integer cents. Format it in one helper.

Environment (`.env.example`):
```
API_URL=
NEXT_PUBLIC_APP_URL=
No client-side Cloudinary credentials; image signatures come from the backend.
```
Cloudinary API secrets stay in the backend environment and never reach the browser.

## 6. Auth and route protection
- Register: name, email, photo (URL or Cloudinary upload), password (min 6, one uppercase, one lowercase). Show field errors and a success toast.
- Login: email/password and Google. Each page links to the other.
- After login go to a safe internal `callbackUrl` if present, otherwise `/dashboard/<role>`. Reject external URLs. Keep the callback for Google login too.
- `middleware.js` only does an optimistic check with `getSessionCookie`.
- **Never redirect while the session is still loading.** Show a skeleton, then decide. Reloading a private route must keep the user there.
- Expired session → login with `callbackUrl`. Wrong role → `/unauthorized`. Blocked user → clear message and sign out.
- Logout clears the cart and returns home.

## 7. Routes

**Public:** `/`, `/products`, `/products/[slug]`, `/sellers/[id]`, `/become-a-seller`, `/about`, `/contact`, `/login`, `/register`, `/privacy-policy`, `/terms`

`/become-a-seller` shows information to everyone; the application form and status (Pending, Approved, Rejected) need a logged-in buyer. After approval, refetch the session so the role updates.

**Protected:** `/profile`, `/checkout`, `/payment/success`, `/payment/failed`, `/payment/cancelled`, `/unauthorized`. Unknown URLs render Not Found.

**Dashboards**
- `/dashboard/buyer`: overview, `purchases`, `purchases/[id]`, `reviews`, `profile`
- `/dashboard/seller`: overview, `products`, `products/add`, `products/[id]`, `products/[id]/edit`, `sales`, `earnings`, `reviews`, `profile`
- `/dashboard/admin`: overview, `users`, `sellers`, `products`, `orders`, `payments`, `reviews`, `categories`

## 8. Layout
**Navbar:** logo + name, Home, Explore Products, Become a Seller, cart; guests see Login and Register; users see Dashboard (by role) and Logout. Mobile uses a drawer.

**Footer:** logo and short description, quick links, contact info, social links (inline SVG of the new **X** logo), Privacy Policy, Terms, copyright.

**Dashboard shell:** full width, responsive sidebar, top bar, user profile block, page title. Show only the current role's navigation. Tables scroll horizontally on small screens.

## 9. Page requirements

**Home**
1. Hero: headline, reusable `SearchBar` (name, creator, software, asset type), "Explore Products" CTA, visual preview of the different asset types.
2. Featured Products (6)
3. Trending Products
4. Featured Creators (image, name, published count)
5. Why PixelMart (secure purchase, instant download, seller tools, clear product info)
6. Customer Reviews (at least 4: name, rating, comment, product)
7. Recently Added
8. How It Works

**Product card** (one component everywhere): thumbnail with fixed ratio, name, category, price, discount price, seller, rating, View Details. Equal width and height; clamp long text.

**Explore**
- All state lives in the URL: `search, category, minPrice, maxPrice, rating, fileType, sort, page`.
- The backend does search, filter, sort and pagination. Do not filter in the client.
- Changing search or filters resets `page` to 1. Debounce typing.
- Wrap `useSearchParams` users in `Suspense`.

**Product Details**
- Name, category, both descriptions, thumbnail, previews, prices, seller profile link, rating, verified reviews, file type, size, tags, last updated.
- Add to Cart and Buy Now. Guests go to login and return to the same product or checkout.
- Review form only when the eligibility endpoint allows it. Owners can edit and delete.
- Sellers and admins cannot buy or review.

**Cart and checkout**
- Cart stores product IDs in `localStorage` (read after mount, inside try/catch).
- Summary (subtotal, discount, final) comes from `POST /checkout/summary`.
- Pay: `POST /checkout/session`, then redirect to the returned URL.
- Success: call `/checkout/verify?session_id=`; show success and clear purchased items **only** if the backend says paid. Handle pending and failed.
- Cancelled: call `POST /checkout/cancel` with `{ orderId }`.

**Dashboards**
- Buyer: purchases, spent, downloadables, reviews, recent purchases and downloads. Orders table: ID, date, products, total, payment and order status.
- Seller: product counts by status, sales, earnings, rating, monthly charts, best sellers. Products table: name, category, price, sales, rating, status, date, view/edit/archive, rejection reason. Sales table: order, product, date, quantity, gross, commission, net. Reviews filter by product and rating, read only.
- Admin: stat cards; monthly revenue, registration and category charts. Users: view, change role, block, unblock. Sellers: review, approve, reject. Products: view, approve, reject (reason required), archive, delete. Orders: search by ID or buyer email, status filter. Payments: search by transaction ID, status filter, validation details. Reviews: remove with reason. No "mark as paid" control.
- Confirm destructive actions in a dialog.

**Add / edit product:** name, active category, short and full description, thumbnail, preview images, product file (zip/pdf, max 10 MB), price, optional lower discount price, tags, file type, file size (from the file). Images use signed Cloudinary uploads; the product file is uploaded with a signature from `/seller/uploads/signature`. Show progress. Warn that important edits need re-approval.

**AI recommendations:** a panel on Explore. User describes a need → `POST /ai/recommendations` → product cards with reasons. Show loading, error with retry, empty result and fallback notice.

## 10. API map
| Area | Endpoints (prefix `/api`) |
|---|---|
| Public | `/products`, `/products/featured`, `/products/trending`, `/products/recent`, `/products/:slug`, `/products/:id/reviews`, `/categories`, `/sellers/featured`, `/sellers/:id`, `/reviews/latest` |
| User | `/me`, `/products/:id/review-eligibility` |
| Buyer | `/seller-applications`, `/seller-applications/me`, `/checkout/*`, `/buyer/*`, `/reviews`, `/downloads/:productId` |
| Seller | `/seller/*` |
| Admin | `/admin/*` |
| AI | `/ai/recommendations` |

## 11. Design system
Direction: a bright, orderly "asset shelf". The products supply the colour; the interface stays calm.

| Token | Value | Use |
|---|---|---|
| background | `#F6F7FB` | page |
| surface | `#FFFFFF` | cards, panels |
| ink | `#161A2E` | text, footer |
| muted | `#565C75` | secondary text |
| primary | `#3447D4` | buttons, links (white text) |
| accent | `#FFC53D` | discount and highlight (ink text only) |

- Fonts via `next/font`: Bricolage Grotesque for headings, Figtree for body.
- Signature element: the hero's layered previews of real asset types (website, UI kit, code, illustration, e-book, slides), each in its own frame shape. Keep everything else restrained.
- One heading component and one set of button variants across the site. Logo identical everywhere.
- Consistent spacing scale, image ratios and card sizes. Text lines under 75 characters.
- Motion: gentle viewport reveal and small card/button hover. Respect `prefers-reduced-motion`.
- Mobile, tablet and desktop; visible focus; alt text; labelled inputs.

## 12. Optional (after required work)
Wishlist (`/wishlist`, add/remove from cards; page at `/dashboard/buyer/wishlist`) and comparison of up to 3 products (`/compare?ids=`).

## 13. Git and README
At least **20 meaningful commits**, one logical change each, Conventional Commits. Commit only when asked or approved.

README: name, purpose, live URL, key features, npm packages, setup, env variables.

## 14. Definition of done
- `npm run build` passes with no errors.
- Reload works on every route, public and private.
- No console errors on the landing page; no CORS or 404 errors in production.
- Each role tested, including blocked and expired sessions.
- Checked at 375, 768 and 1440 px.