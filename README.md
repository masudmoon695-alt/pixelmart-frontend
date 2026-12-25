# 🛍️ PixelMart

**A multi-vendor marketplace for digital products.** Creators sell templates, UI kits, source code, graphics and e-books; customers discover, buy and securely download them.

🔗 **[Live Site](https://pixelmart-frontend-drab.vercel.app)** · [Client Repo](https://github.com/masudmoon695-alt/pixelmart-frontend) · [Server Repo](https://github.com/masudmoon695-alt/pixelmart-backend) · [API](https://pixelmart-backend-tau.vercel.app)

---

<<<<<<< HEAD
- Frontend: https://pixelmart-frontend-drab.vercel.app/
- Backend API: https://pixelmart-backend.vercel.app/
=======
## ✨ Key features
>>>>>>> d8d4cd335420c3c18e93064eb05110011b9c04c8

**Shoppers**
- Search, filter, sort and paginate products, all processed on the server
- Product details with verified-buyer reviews
- Cart, Stripe checkout and protected downloads
- AI-powered product recommendations

**Accounts**
- Email/password and Google sign-in
- Sessions that survive page reloads
- Seller applications with Pending, Approved and Rejected status

**Dashboards**

| Role | What they can do |
|---|---|
| Buyer | Track purchases, download products, manage reviews and profile |
| Seller | Add and manage products, view sales, earnings and charts |
| Admin | Manage users, sellers, products, orders, payments and reviews |

## 🧰 Built with

| Package | Used for |
|---|---|
| `next`, `react`, `react-dom` | App Router frontend |
| `tailwindcss`, `@tailwindcss/postcss` | Styling |
| `better-auth` | Authentication client |
| `motion` | Animations |
| `recharts` | Dashboard charts |
| `sonner` | Toast notifications |
| `lucide-react` | Icons |

## 🚀 Run locally

Start the [server](https://github.com/masudmoon695-alt/pixelmart-backend) first.

```bash
git clone https://github.com/masudmoon695-alt/pixelmart-frontend.git
cd pixelmart-frontend
npm install
npm run dev
```

Create `.env.local`, then open http://localhost:3000.

```env
API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_IMGBB_API_KEY=your_key
```

## 🏗️ How it connects

`Browser → Next.js → /api rewrite → Express → MongoDB`

API calls go through the site's own domain, so login cookies stay first-party.

## 🗺️ Pages

| Area | Routes |
|---|---|
| Public | `/`, `/products`, `/products/[slug]`, `/become-a-seller`, `/about`, `/contact`, `/privacy-policy`, `/terms` |
| Auth | `/login`, `/register` |
| Protected | `/profile`, `/checkout`, `/payment/success`, `/payment/failed`, `/payment/cancelled`, `/unauthorized` |
| Buyer | `/dashboard/buyer`, `/purchases`, `/reviews`, `/profile` |
| Seller | `/dashboard/seller`, `/products`, `/products/add`, `/sales`, `/earnings`, `/reviews`, `/profile` |
| Admin | `/dashboard/admin`, `/users`, `/sellers`, `/products`, `/orders`, `/payments`, `/reviews` |

Dashboard sub-routes follow their role's base path.

## 🔄 How it works

**Buying**
1. Browse or search for a product.
2. Add it to the cart and sign in.
3. Pay on Stripe's secure checkout page.
4. The server verifies the payment.
5. Download the product and leave a review.

**Selling**
1. Register, which creates a Buyer account.
2. Apply from **Become a Seller**.
3. An admin approves the application.
4. Submit products for review.
5. Track sales and earnings once they are approved.

## 🔒 Security
- Dashboard data is authorised by the server, not only hidden in the interface
- Card details are entered on Stripe and never touch this app
- Secrets stay in server environment variables
- Only `NEXT_PUBLIC_*` values are visible in the browser

## ☁️ Deployment
1. Deploy the server to Vercel first.
2. Import this repository and add the environment variables.
3. Set the server's `CLIENT_URL` and `BETTER_AUTH_URL` to this site's URL.
4. Add `<site URL>/api/auth/callback/google` to Google's authorised redirect URIs.
5. Redeploy after changing any variable.

## 🛠️ Troubleshooting

| Problem | Check |
|---|---|
| `/api/*` returns 404 | `API_URL` is correct and the site was redeployed |
| `redirect_uri_mismatch` | The Google redirect URI matches exactly |
| Page loads without styles locally | Stop the server, delete the `.next` folders and restart |
| Images do not load | The image host is allowed in `next.config.mjs` |
