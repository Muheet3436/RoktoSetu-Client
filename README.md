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
- **Donor — My Donation Requests** (`/dashboard/my-donation-requests`): status filters, pagination (5/10/20/50 per page, default 5), view/edit/delete, **Reopen** for cancelled requests, empty and loading states
- **Donor — My Accepted Donations** (`/dashboard/my-accepted-donations`): requests this donor accepted, with In Progress / Completed / Cancelled tabs; live Asia/Dhaka **countdown** on active donations; privacy-protected **Contact Person** reveal (assigned donor only, backend-enforced) with Call/Copy; Mark as Done (confirmation modal) and Cancel — status persisted server-side across logout/login
- **Donation status lifecycle**: Pending → In Progress (donor accepts) → Done, or → Cancelled (donor cancels; assignment cleared, history kept). Owner/admin may **reopen** a cancelled request back to Pending. Public list shows only Pending.
- **Donor — Create Donation Request** (`/dashboard/create-donation-request`): requester name/email read-only, recipient details, required **Contact Person's Phone Number** (Bangladesh mobile, stored as `+880…`, with consent checkbox; shared only with the assigned donor), no status field (server forces `pending`)
- **Edit Donation Request** (`/dashboard/edit-donation-request/[id]`): owner or admin only, shows the request's real requester information
- **Profile** (`/dashboard/profile`) for every role: read-only by default, Edit enables editable fields, email is read-only, Save Changes persists to MongoDB and returns to read-only with refreshed data
- **Funding** (`/funding` and `/dashboard/funding`): verified contributions table (donor name, amount, date), total verified funding, and **Give Fund** via Stripe Checkout; only server-verified paid sessions are recorded; dashboard funding page keeps the dashboard layout
- **RoktoSetu AI chatbot widget** (available on every page for signed-in users): floating launcher and premium responsive panel (full-screen on mobile with dynamic viewport height and safe-area padding, floating card on tablet/desktop) in the RoktoSetu palette. Header with medical-assistant icon, name, “Blood Donation Assistant” subtitle, New conversation, Minimize and Close. Shows distinct user/assistant bubbles, safe Markdown rendering without `dangerouslySetInnerHTML`, copy and retry actions, thinking indicator, progressive streaming output with a Stop generating control, Enter to send / Shift+Enter for a new line, auto-expanding input, six suggested questions that submit real AI requests, and a persistent medical disclaimer. Uses the JWT-protected `POST /api/chat/stream` SSE endpoint (falling back automatically to nonstreaming `POST /api/chat` if streaming is unavailable), keeps the last 20 turns of context per signed-in user in browser memory only, clears on New conversation/Close or account change, and clearly labels curated FAQ fallback answers when the AI service is unavailable
- Blocked users get a blocked notice in the dashboard and are denied write/private actions by the API
- Navy (`#172B45`) / maroon (`#8D263D`) / white design system, responsive on mobile/tablet/desktop with no horizontal overflow

## Tech stack & packages
- Next.js 16 (App Router, cacheComponents, React Compiler), React 19, Tailwind CSS 4
- `better-auth` + `@better-auth/mongo-adapter` + JWT plugin
- `mongodb`, `lucide-react`, `sonner`, Manrope typography

## Routes
`/`, `/login`, `/register`, `/about`, `/privacy-policy`, `/terms-and-conditions`, `/search`, `/donation-requests`, `/donation-requests/[id]`, `/funding`, `/api/cron/donation-reminders` (Vercel Cron proxy), `/dashboard`, `/dashboard/profile`, `/dashboard/funding`, `/dashboard/my-donation-requests`, `/dashboard/my-accepted-donations`, `/dashboard/create-donation-request`, `/dashboard/edit-donation-request/[id]`, `/dashboard/all-users`, `/dashboard/all-blood-donation-request`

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
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Public client origin for the auth client (leave unset for same-origin default) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (safe for browser) |
| `NEXT_PUBLIC_SITE_URL` | Public site origin for sitemap/robots (optional) |
| `BETTER_AUTH_TRUSTED_ORIGINS` | Extra trusted origins (comma-separated, e.g. tunnel/testing origins) |
| `CRON_SECRET` | Shared secret for the donation-reminder cron proxy (server-side only) |
| `BACKEND_API_URL` | Express backend URL used server-side by the cron proxy route |

Only `NEXT_PUBLIC_*` values are exposed to the browser. BetterAuth is hosted in this app at `/api/auth/[...all]` and signs JWTs that the Express API verifies via JWKS. The AI provider key (`GEMINI_API_KEY`) and model (`GEMINI_AI_MODEL`) are configured only on the server — never add them to client env files.

## Deployment
Frontend on **Vercel**: set all env vars above, `BETTER_AUTH_URL` and `NEXT_PUBLIC_BETTER_AUTH_URL` to the Vercel domain, and `NEXT_PUBLIC_API_URL` to the deployed backend URL. Add the Vercel domain to the server's `CLIENT_ORIGIN`.

Chatbot notes: the widget sends `POST ${NEXT_PUBLIC_API_URL}/api/chat/stream` with the user's JWT and reads the SSE response via `fetch` + `ReadableStream` (not `EventSource`, because the request is a POST with an `Authorization` header). The backend `CLIENT_ORIGIN` must include the frontend origin. If the proxy/host blocks or buffers streaming (for example a 404/405/415/501/502 on the stream endpoint), the widget automatically falls back to the nonstreaming `POST /api/chat` response for that turn.
