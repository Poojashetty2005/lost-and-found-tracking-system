# Lost & Found Item Tracking System

A full-stack MERN application for reporting, searching, and reclaiming lost and found items on a campus or organization, with an admin-moderated claim workflow, in-app + email notifications, an analytics dashboard, and a simple AI-assisted matching engine.

**Stack:** React 19 · Vite · Tailwind CSS v4 · Node.js · Express · MongoDB (Mongoose) · JWT · Cloudinary · Nodemailer

---

## 1. Project structure

```
lost-and-found/
├── backend/
│   ├── config/          # db, cloudinary, email, constants
│   ├── controllers/     # request handlers
│   ├── middleware/      # auth, error handling, rate limiting, upload, sanitization
│   ├── models/           # Mongoose schemas (User, LostItem, FoundItem, Claim, Category, Notification, AuditLog)
│   ├── routes/           # Express routers
│   ├── services/         # email, notifications, image upload, JWT, AI matching
│   ├── utils/             # ApiError, ApiResponse, asyncHandler, apiFeatures, validators, seed script
│   ├── app.js             # Express app (middleware + routes)
│   ├── server.js          # entry point
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/    # ui, layout, items, claims, dashboard, home
    │   ├── pages/          # route-level pages (auth, items, claims, dashboard, admin)
    │   ├── layouts/         # MainLayout, AuthLayout, DashboardLayout
    │   ├── context/          # Auth, Notification, Theme
    │   ├── hooks/            # useAuth, useNotifications, useDebounce, useInfiniteScroll, useTheme
    │   ├── services/          # axios API clients (one per resource)
    │   └── index.css           # design tokens (colors, type, radii, shadows) + component classes
    └── .env.example
```

---

## 2. Prerequisites

- Node.js 18+
- A MongoDB Atlas cluster (or local MongoDB)
- A Cloudinary account (free tier is fine) for image storage
- An SMTP-capable email account for Nodemailer (Gmail + an [App Password](https://support.google.com/accounts/answer/185833) works well for development)

---

## 3. Backend setup

```bash
cd backend
npm install
cp .env.example .env   # then fill in the values below
npm run dev             # starts on http://localhost:5000 with nodemon
```

### Environment variables (`backend/.env`)

| Variable | Description |
|---|---|
| `NODE_ENV` | `development` or `production` |
| `PORT` | API port (default `5000`) |
| `CLIENT_URL` | Frontend origin, used for CORS and email links (e.g. `http://localhost:5173`) |
| `MONGO_URI` | MongoDB Atlas connection string (see §5) |
| `JWT_SECRET` / `JWT_EXPIRE` | Access token secret + lifetime |
| `JWT_REFRESH_SECRET` / `JWT_REFRESH_EXPIRE` | Refresh token secret + lifetime |
| `JWT_COOKIE_EXPIRE` | Days until the access-token cookie expires when "remember me" is off |
| `BCRYPT_SALT_ROUNDS` | Password hashing cost factor (default `12`) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | From your Cloudinary dashboard |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | Your SMTP provider credentials |
| `FROM_NAME` / `FROM_EMAIL` | Sender identity on outgoing emails |
| `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX` | General API rate limiting |

### Seed sample data

```bash
npm run seed
```

Creates:
- `admin@example.com` / `Admin@1234` (admin)
- `alice@example.com` / `Password@123` (user)
- `bob@example.com` / `Password@123` (user)
- 8 categories, 2 sample lost items, 1 sample found item

---

## 4. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env    # set VITE_API_URL to your backend's /api URL
npm run dev               # starts on http://localhost:5173
```

`npm run build` produces a production build in `frontend/dist`.

---

## 5. MongoDB Atlas configuration

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a user with a strong password.
3. Under **Network Access**, add your IP (or `0.0.0.0/0` for development only — restrict this in production, or use Render's static outbound IPs / VPC peering).
4. Under **Database → Connect → Drivers**, copy the connection string and substitute it into `MONGO_URI` in `backend/.env`, replacing `<username>`, `<password>`, and the database name.
5. Indexes (text search, compound, geospatial) are declared directly on the Mongoose schemas and are created automatically the first time the app connects in a non-production environment (`autoIndex` is disabled in production for performance — run `db.collection.createIndexes()` manually or via a migration step before your first production deploy).

---

## 6. API documentation

Base URL: `/api`. All authenticated routes expect either an `Authorization: Bearer <token>` header or the `token` httpOnly cookie set at login. Responses follow `{ success, statusCode, message, data, meta? }`.

### Auth
| Method | Route | Description |
|---|---|---|
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Log in (`rememberMe` extends the session) |
| POST | `/auth/logout` | Clear session (auth required) |
| POST | `/auth/forgot-password` | Send a password reset email |
| POST | `/auth/reset-password/:token` | Set a new password |
| GET | `/auth/me` | Get the current user (auth required) |
| POST | `/auth/refresh` | Rotate the access token using the refresh cookie |

### Lost items — `/lost-items`
`GET /` (filters: `category`, `status`, `color`, `brand`, `keyword`, `dateFrom`, `dateTo`, `sort`, `page`, `limit`) · `POST /` (multipart, up to 6 images) · `GET /:id` · `PUT /:id` · `DELETE /:id` · `DELETE /:id/images/:publicId` · `GET /:id/matches` (AI suggestions) · `GET /my/reports`

### Found items — `/found-items`
Same shape as lost items, plus an auto-generated `qrCode` (data URL) on creation.

### Claims — `/claims`
`POST /` (submit a claim, multipart proof images) · `GET /` (admin, filtered list) · `GET /:id` · `PUT /:id/verify` (admin) · `PUT /:id/decision` (item owner, `approved`/`rejected`) · `GET /my/submitted` · `GET /my/received`

### Categories — `/categories`
`GET /` (public) · `POST /` `PUT /:id` `DELETE /:id` (admin)

### Notifications — `/notifications`
`GET /` · `PUT /:id/read` · `PUT /read-all` · `DELETE /:id`

### User — `/users`
`PUT /profile` · `POST /avatar` · `PUT /change-password` · `GET|POST /bookmarks` · `GET /activity`

### Admin — `/admin`
`GET /users` · `PUT /users/:id/status` · `PUT /users/:id/role` · `DELETE /users/:id` · `DELETE /reports/:itemType/:id` · `GET /reports/export?type=lost|found` (CSV) · `GET /analytics/dashboard` · `GET /analytics/database`

---

## 7. Testing instructions

This deliverable ships without a pre-written test suite; the structure is set up to make one straightforward to add:

- **Backend:** add Jest + Supertest, point tests at an in-memory MongoDB instance (`mongodb-memory-server`), and test each controller against `app.js` directly (no need to boot `server.js`). Because controllers depend only on `services/` and `models/`, they're easy to test in isolation with mocked services.
- **Frontend:** add Vitest + React Testing Library; `services/*.js` can be mocked at the module level so component tests don't need a live backend.
- **Manual smoke test:** run `npm run seed` in the backend, then log in as `alice@example.com`, report a lost item, log in as `bob@example.com` (as a different browser profile) and submit a claim on it, then log in as `admin@example.com` to verify the claim and watch the owner-decision step complete the flow end to end.

---

## 8. Deployment

### Frontend on Vercel
1. Push this repo to GitHub.
2. In Vercel, "Add New Project" → select the repo → set **Root Directory** to `frontend`.
3. Framework preset: Vite. Build command `npm run build`, output directory `dist` (auto-detected).
4. Add environment variable `VITE_API_URL` = your deployed backend URL + `/api`.
5. Deploy.

### Backend on Render
1. In Render, "New +" → "Web Service" → connect the repo → set **Root Directory** to `backend`.
2. Build command: `npm install`. Start command: `npm start`.
3. Add all variables from `backend/.env.example` under the service's Environment tab, using your production Mongo Atlas URI, Cloudinary keys, and SMTP credentials. Set `CLIENT_URL` to your Vercel domain and `NODE_ENV=production`.
4. Deploy, then confirm `GET https://<your-render-app>.onrender.com/api/health` returns `{ success: true }`.

### MongoDB Atlas
Already covered in §5 — just make sure Render's outbound traffic is allowed in Atlas's Network Access list (or use `0.0.0.0/0` and rely on the database user's password + TLS for protection).

---

## 9. Security notes

Helmet, CORS restricted to `CLIENT_URL`, `express-mongo-sanitize`, a lightweight custom input sanitizer, per-route rate limiting (stricter on `/auth/*`), `express-validator` on all mutating routes, bcrypt password hashing, httpOnly JWT cookies with a rotating refresh token, and soft-deletes throughout so moderation actions are reversible and auditable via `AuditLog`.
