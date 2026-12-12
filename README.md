# SnowAngel

**Live: [snow-angel.vercel.app](https://snow-angel.vercel.app/)**

An accessibility-first snow removal marketplace, built at a hackathon. People who cannot clear snow themselves
(elderly or disabled neighbors, or anyone trapped by a storm) post a job. Nearby helpers
see the open jobs, claim one, and get paid for shoveling.

## The problem

After a snowstorm, an unshoveled driveway, curb ramp or stairway is an inconvenience for
most people and a barrier for others. Existing gig apps rank jobs by price or distance,
so an elderly neighbor who needs a curb ramp cleared looks the same as anyone else.

## What it does

- **Two roles.** "Get help" for requesters and "I can shovel" for helpers.
- **Accessibility priority.** Jobs flagged for accessibility needs are sorted first and
  shown in orange so helpers see them before standard jobs.
- **Job posting.** A requester picks services (driveway, sidewalk, walkway, stairs,
  generator access, curb ramp), sets a reward price and can add notes.
- **Job discovery.** Helpers sort by nearest, highest paid or priority first, and use the
  "vibe check" filter: Chill (low urgency) or Hustle (high priority or high pay).
- **Claim and complete.** A helper claims a job, sees the address and details, and marks
  it complete.

## How to try it

1. Open the [live app](https://snow-angel.vercel.app/). The demo data already has open jobs.
2. Choose **I can shovel** to browse jobs as a helper. Orange cards are accessibility
   priority jobs and always sort first. Try the Chill and Hustle filters.
3. Claim a job to see its address and notes, then mark it complete.
4. Go back and choose **Get help** to post a job as a requester: pick services, set a
   reward and add notes.

## Design

Frosted glass (glassmorphism) interface, icy blue as the main color and priority orange for
accessibility jobs, a yeti mascot in sunglasses, and a falling-snow background animated
with Framer Motion.

## Data model

Defined once in `shared/schema.ts` (Drizzle table definitions with Zod validation) and used
by both client and server.

- **Users:** email, name, role (requester or helper), optional phone for SMS notifications,
  accessibility tags (wheelchair user, elderly, chronic pain, caregiver) and a verified flag
  for manual approval.
- **Jobs:** requester, helper, status (available, claimed, completed, cancelled), services,
  priority tags, priority flag, price, address and coordinates, notes, and payment details.

## Tech stack

- React, TypeScript, Vite, Tailwind CSS, Framer Motion
- Node.js and Express (API)
- TanStack Query for client data fetching
- Zod schemas shared between client and server (`shared/schema.ts`)
- Deployed on Vercel (static client plus one serverless function in `api/`)

## Run it locally

```bash
npm install
npm run dev
```

Open <http://localhost:5000>. The Express server and the Vite client run on the same port.
Set `PORT` to use a different one.

Other scripts: `npm run check` (type-check), `npm test` (API tests that boot the real server
in-process, no database needed) and `npm run build` (production build). GitHub Actions runs
all three on every push.

## API

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Demo sign-up and sign-in |
| GET | `/api/jobs`, `/api/jobs/:id` | List jobs, get one job |
| POST | `/api/jobs` | Post a job |
| PATCH | `/api/jobs/:id/claim` | Helper claims a job |
| PATCH | `/api/jobs/:id/complete` | Mark a job complete |
| GET | `/api/users/:userId/jobs/requested`, `/api/users/:userId/jobs/helping` | A user's jobs |
| PATCH | `/api/users/:id` | Update a user |
| POST | `/api/payments/process` | Simulated payout for a completed job (7.5% service fee) |

## Project structure

```
client/src/        React app (pages, components, hooks)
server/            Express routes, in-memory storage, local dev server
shared/schema.ts   Data models and validation shared by client and server
api/index.ts       Vercel serverless entry that mounts the same Express routes
```

## Known limitations

- **Demo data only.** Storage is in memory and seeded with sample requesters and jobs on
  startup. Restarting the server resets it. On Vercel, each serverless instance has its
  own memory, so a job you post may not appear on a later request. A real deployment
  would need a database.
- **Demo authentication.** Passwords are hashed with scrypt and never returned by the API,
  but there are no sessions or tokens: the client just remembers who you are, and endpoints
  such as claim, complete and profile update do not check the caller. Fine for a demo, not
  for real accounts.
- **Payments are simulated.** The fee (7.5%) is calculated from the stored job price, never
  from the request, and a job can only be paid once. It records a fake transaction on the job. No payment processor is connected and no money moves.
