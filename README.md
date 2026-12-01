# 🛍️ ShopSphere

A full-stack MERN e-commerce store with cart, checkout, product reviews and an admin dashboard.

![CI](https://github.com/kknsrn/shopsphere/actions/workflows/ci.yml/badge.svg)

**🔗 Live demo:** https://shopsphere-hr8y.onrender.com  
**📦 Repo:** https://github.com/kknsrn/shopsphere

> Hosted on a free tier — the first request after a while can take ~30–50 s while the server wakes up.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Shopper | `demo@shopsphere.dev` | `demo1234` |

Admin access is created from the `ADMIN_EMAIL` / `ADMIN_PASSWORD` environment variables.

## Features

- Product catalogue with **search, category filter, sorting and pagination** (URL-synced, debounced search)
- Product detail page with **ratings & reviews** (one review per user, average rating recalculated server-side)
- Persistent **cart** (Redux Toolkit slice + localStorage) with stock-aware quantity limits
- Checkout with validated shipping address; **prices, GST (18%) and shipping are computed on the server** — never trusted from the client
- **Atomic stock reservation** with rollback when an item sells out mid-checkout
- Order history, order detail and a demo payment step
- **Admin dashboard**: revenue / order / low-stock stats (MongoDB aggregation), product CRUD, order status management
- Role-based access control (`user` / `admin`) on both API and routes
- JWT authentication, bcrypt password hashing, request validation with **Zod**, centralised error handling
- Security middleware: Helmet, rate limiting, CORS; production build served by Express as a single service

## Tech stack

- **Frontend:** React 18, TypeScript, Redux Toolkit + RTK Query, React Router, Vite
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, Zod
- **Testing:** Jest + Supertest + mongodb-memory-server (API), Vitest (frontend logic)
- **DevOps:** GitHub Actions CI, Render (app) + MongoDB Atlas (database)

## Architecture

```
client/  React + TS (Vite)        server/  Express REST API
  src/app       store, RTK Query    src/models       Mongoose schemas
  src/features  feature slices/APIs  src/controllers  business logic
  src/pages     route components     src/routes       routers + auth/role guards
  src/components shared UI           src/middleware   auth, validation, errors
                                     tests/           Jest + Supertest
```

In production, `npm run build` builds the React app and Express serves `client/dist` alongside the `/api` routes, so the whole app deploys as one web service.

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/auth/me` | Current user |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in, returns JWT |
| GET | `/api/products` | List products (q, category, sort, page) |
| GET | `/api/products/:id` | Product detail with reviews |
| POST | `/api/products/:id/reviews` | Add review (auth) |
| POST/PUT/DELETE | `/api/products/:id` | Manage products (admin) |
| POST | `/api/orders` | Place order (auth) |
| GET | `/api/orders/mine` | My orders |
| PATCH | `/api/orders/:id/pay` | Mark order paid (demo) |
| GET | `/api/orders/stats` | Dashboard stats (admin) |
| PATCH | `/api/orders/:id/status` | Update order status (admin) |

## Run locally

Requires Node.js 20+ and a MongoDB connection string (local MongoDB or a free Atlas cluster).

```bash
git clone https://github.com/kknsrn/shopsphere.git
cd shopsphere
npm run install:all
cp server/.env.example server/.env   # set MONGO_URI and JWT_SECRET

npm run dev:server   # API on http://localhost:5000
npm run dev:client   # React on http://localhost:5173 (proxies /api)
```

Demo data is seeded automatically on first start.

## Tests

```bash
npm test            # server (Jest + Supertest, in-memory MongoDB) and client (Vitest)
```

## Deploy (Render + MongoDB Atlas)

1. Create a free MongoDB Atlas cluster, a database user, and allow access from `0.0.0.0/0`.
2. On Render create an Environment Group named `mern-db` with your `MONGO_URI`.
3. Choose **New → Blueprint** and pick this repo (`render.yaml` is included) (`JWT_SECRET` is generated automatically), and optionally `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

## Author

**Saran B** — Full Stack Developer (MERN) · [GitHub](https://github.com/kknsrn)
