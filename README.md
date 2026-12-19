# RoktoSetu — Client (Frontend)

**Connecting Lives. Inspiring Hope.**

Blood Donation Management Platform connecting donors, patients, hospitals and volunteers across Bangladesh.

## Live URLs
- Frontend (Vercel): _to be added after deployment_
- Backend API: _to be added after deployment_
- GitHub (client): _to be added after repository is pushed_
- GitHub (server): _to be added after repository is pushed_

> These URLs are filled in only after a real deployment/push; nothing is pre-filled with placeholder domains.

## Test admin account
- Email: `muheet34@gmail.com`
- Password: shared privately with the evaluator (never committed to git).
- New admins can also be created by registering normally and running `npm run make-admin -- <email>` in the server repo.

## Features
- Public landing page with live statistics (active donors, total requests, pending requests, verified funding) and featured pending requests from MongoDB
- Public **Donation Requests** page (`/donation-requests`): pending requests only, with blood-group filter, location, date/time and a View action; details require login
- Donation request details (`/donation-requests/[id]`): protected route, full information for signed-in users, and a **Donate** modal (logged-in donor name/email read-only) with confirmation that atomically moves the request from `pending` to `inprogress` and records the donor; self-accept is blocked and duplicate/conflicting donations are rejected
- Public **Find Donors** search (`/search`): blood group, district and upazila selectors populated from authentic Bangladesh geo data ([nuhil/bangladesh-geocode](https://github.com/nuhil/bangladesh-geocode), bundled in `src/lib/geo-data.json`); results show only after Search is submitted; only active, eligible donors are returned; contact email is shown only to signed-in viewers
- **BetterAuth** email/password registration (always creates a **Donor**; role/status cannot be self-selected), login, logout, persistent session and JWT for Express API calls
- Role-aware dashboard home (`/dashboard`):
  - **Admin**: welcome, registered users (with donors breakdown), total verified funding, total requests, pending requests, status chart and recent requests
  - **Volunteer**: same structure as admin, with a restricted sidebar (no user management)
  - **Donor**: total/pending/in-progress/done request stats and up to 3 recent requests; the recent-request section is hidden completely when the donor has no requests; Done/Cancel actions only appear for in-progress requests
- **Admin — All Users** (`/dashboard/all-users`): avatar, name, email, role, status; Active/Blocked filter, role filter and pagination; block/unblock and promote Donor → Volunteer, Donor/Volunteer → Admin with confirmation dialogs; changes save to MongoDB immediately and refresh the list
- **Admin/Volunteer — All Donation Requests** (`/dashboard/all-blood-donation-request`): status filters, pagination, view, edit/delete (admin only), and status update with confirmation; all actions enforced by the backend
- **Donor — My Donation Requests** (`/dashboard/my-donation-requests`): status filters, pagination, view/edit/delete, empty and loading states
- **Donor — Create Donation Request** (`/dashboard/create-donation-request`): requester name/email read-only, recipient details, no status field (server forces `pending`)
- **Edit Donation Request** (`/dashboard/edit-donation-request/[id]`): owner or admin only, shows the request's real requester information
- **Profile** (`/dashboard/profile`) for every role: read-only by default, Edit enables editable fields, email is read-only, Save Changes persists to MongoDB and returns to read-only with refreshed data
- **Funding** (`/funding` and `/dashboard/funding`): verified contributions table (donor name, amount, date), total verified funding, and **Give Fund** via Stripe Checkout; only server-verified paid sessions are recorded; dashboard funding page keeps the dashboard layout
- **AI chatbot widget**: answers questions about donor eligibility, preparation, the donation process, aftercare and general blood-donation FAQs; shows a medical disclaimer. Uses Gemini/OpenAI when a server key is configured, otherwise a curated FAQ fallback
- Blocked users get a blocked notice in the dashboard and are denied write/private actions by the API
- Navy (`#172B45`) / maroon (`#8D263D`) / white design system, responsive on mobile/tablet/desktop with no horizontal overflow

## Tech stack & packages
- Next.js 16 (App Router, cacheComponents, React Compiler), React 19, Tailwind CSS 4
- `better-auth` + `@better-auth/mongo-adapter` + JWT plugin
- `mongodb`, `lucide-react`, `sonner`, Manrope typography

## Routes
`/`, `/login`, `/register`, `/about`, `/privacy-policy`, `/terms-and-conditions`, `/search`, `/donation-requests`, `/donation-requests/[id]`, `/funding`, `/dashboard`, `/dashboard/profile`, `/dashboard/funding`, `/dashboard/my-donation-requests`, `/dashboard/create-donation-request`, `/dashboard/edit-donation-request/[id]`, `/dashboard/all-users`, `/dashboard/all-blood-donation-request`

## Installation
```bash
npm install
cp .env.example .env.local   # fill values (see below)
npm run dev                  # http://localhost:3000
npm run lint                 # ESLint
npm run build                # production build
```

## Environment variables (`.env.local`, never committed)
| Variable | Purpose |
|---|---|
| `BETTER_AUTH_SECRET` | Session/JWT signing secret — must match the server |
| `BETTER_AUTH_URL` | Public client origin (JWT issuer/audience), e.g. `http://localhost:3000` |
| `BETTER_AUTH_MONGODB_URI` / `MONGODB_URI` | MongoDB Atlas connection string |
| `DB_NAME` | `roktoSetu` |
| `NEXT_PUBLIC_API_URL` | Express API base URL, e.g. `http://localhost:5000` |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Public client origin for the auth client |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (safe for browser) |

Only `NEXT_PUBLIC_*` values are exposed to the browser. BetterAuth is hosted in this app at `/api/auth/[...all]` and signs JWTs that the Express API verifies via JWKS.

## Deployment
Frontend on **Vercel**: set all env vars above, `BETTER_AUTH_URL` and `NEXT_PUBLIC_BETTER_AUTH_URL` to the Vercel domain, and `NEXT_PUBLIC_API_URL` to the deployed backend URL. Add the Vercel domain to the server's `CLIENT_ORIGIN`.
