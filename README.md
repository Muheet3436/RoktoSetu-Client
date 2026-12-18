# RoktoSetu — Client (Frontend)

**Connecting Lives. Inspiring Hope.**

Blood Donation Management Platform connecting donors, patients, hospitals and volunteers across Bangladesh.

## Live URLs
- Frontend (Vercel): _set after deployment_
- Backend API: _set after deployment_
- GitHub (client): _set Assignment 10 client repo URL after creation_
- GitHub (server): _set Assignment 10 server repo URL after creation_

## Features
- Public homepage with live statistics (donors, requests, funding) and featured pending requests from MongoDB
- BetterAuth email/password registration (defaults to **Donor** — admin/volunteer cannot be self-selected), login/logout, session persistence, JWT for API calls
- Donor dashboard: welcome + 3 recent requests, My Donation Requests (pagination + status filter, edit/delete with confirmation, Done/Cancel when in-progress), Create Donation Request (status forced `pending`), Profile edit (email read-only)
- Admin dashboard: total donors / total funding / total requests + status chart, All Users (block/unblock, promote to volunteer/admin), All Donation Requests management
- Volunteer dashboard: statistics + view/filter/update status of all requests (backend-enforced: no user management, deletes, or content edits)
- Public Donation Requests (pending only, login required) + private detail page with atomic Donate acceptance modal (donor name/email read-only)
- Donor Search by blood group/district/upazila (active donors only; dependent selectors from [nuhil/bangladesh-geocode](https://github.com/nuhil/bangladesh-geocode), bundled in `src/lib/geo-data.json`)
- Funding page: successful contributions table + total, Stripe checkout with server-side verification
- AI chatbot widget (backend AI integration; general information disclaimer shown)
- Fully responsive (mobile/tablet/laptop/desktop), no people photography — vector/CSS graphics only

## Tech stack & packages
- Next.js 16 (App Router), React 19, Tailwind CSS 4
- Better Auth (`better-auth`, `@better-auth/mongo-adapter`) + JWT plugin
- MongoDB driver, Lucide icons, Sonner toasts, Manrope typography

## Installation
```bash
npm install
cp .env.example .env.local   # fill values (see below)
npm run dev                  # http://localhost:3000
```

## Environment variables (`.env.local`)
| Variable | Purpose |
|---|---|
| `BETTER_AUTH_SECRET` | Session/JWT secret — **must match the server** |
| `BETTER_AUTH_URL` | Public client URL (issuer) |
| `BETTER_AUTH_MONGODB_URI` / `MONGODB_URI` | MongoDB Atlas connection |
| `DB_NAME` | `roktoSetu` |
| `NEXT_PUBLIC_API_URL` | Express API base URL |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Public client URL for auth client |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |

## Creating an admin
Register normally, then promote manually in MongoDB:
```js
db.users.updateOne({email:"you@example.com"}, {$set:{role:"admin", status:"active"}})
db.user.updateOne({email:"you@example.com"}, {$set:{role:"admin", status:"active"}})
```
Or run the server helper: `npm run make-admin -- you@example.com` (server repo).

## Routes
`/`, `/login`, `/register`, `/donation-requests`, `/donation-requests/[id]`, `/search`, `/funding`, `/dashboard`, `/dashboard/profile`, `/dashboard/my-donation-requests`, `/dashboard/create-donation-request`, `/dashboard/edit-donation-request/[id]`, `/dashboard/all-users`, `/dashboard/all-blood-donation-request`

## Deployment
Frontend on **Vercel**: set all env vars above, `BETTER_AUTH_URL`/`NEXT_PUBLIC_BETTER_AUTH_URL` to the Vercel domain, `NEXT_PUBLIC_API_URL` to the deployed backend.
