# Mulyankan

Mulyankan is a mobile-first personal workspace for a UPSC answer-copy evaluator. It tracks assigned copies, question-wise evaluation, reusable remarks, work progress, payments, and expected earnings.

## Stack

- Next.js App Router, TypeScript, Tailwind CSS
- MongoDB with Mongoose
- React Hook Form and Zod
- TanStack Query for client server-state
- Lucide React icons
- date-fns

## Setup

```bash
npm install
cp .env.example .env.local
npm run seed
npm run dev
```

The local app runs at `http://localhost:3000`.

## Environment

```env
MONGODB_URI=
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000
DEMO_USER_EMAIL=demo@mulyankan.local
```

Do not commit real credentials. `.env.local` is ignored and is for this local workspace only.

For Atlas deployments, this project is currently using the non-SRV MongoDB connection format because the local Node/Mongoose runtime failed SRV DNS lookup for `mongodb+srv://`:

```env
MONGODB_URI=mongodb://USER:PASSWORD@HOST-00-00.mongodb.net:27017,HOST-00-01.mongodb.net:27017,HOST-00-02.mongodb.net:27017/mulyankan?ssl=true&replicaSet=REPLICA_SET&authSource=admin&retryWrites=true&w=majority
```

## Vercel Deployment

1. Push this repository to GitHub.
2. Create a new Vercel project and import the repository.
3. Keep the framework preset as `Next.js`.
4. Add these Vercel environment variables for Production, Preview, and Development:

```env
MONGODB_URI=<your non-SRV MongoDB Atlas URI>
NEXTAUTH_SECRET=<strong random string>
NEXTAUTH_URL=https://your-vercel-domain.vercel.app
DEMO_USER_EMAIL=demo@mulyankan.local
```

5. Deploy.
6. Open `/api/health` on the deployed URL. A healthy deployment returns:

```json
{"success":true,"data":{"status":"ok","database":"connected"}}
```

7. Seed demo data from your local machine after the production environment is ready:

```bash
npm run seed
```

The Vercel build uses `npm run build`. `vercel.json` and `.vercelignore` are included.

## Commands

```bash
npm run dev
npm run build
npm run test
npm run seed
```

## Main Features

- Dashboard with pending, in-progress, completed, checked-today, payment, and earnings totals
- Copy list with search and status tabs
- Add copy flow with institute, candidate, copy structure, payment, and notes
- Generated question entries
- Copy details with progress, status transitions, overall remarks, and activity
- Mobile quick question evaluation with autosave, manual save, reusable remarks, and optional browser voice input
- Remarks library with search, create, favorite, usage tracking, and soft delete
- Payments page with batch payment recording and CSV export
- Settings page with profile/defaults/data sections

## Calculation Logic

- Expected amount: per-copy/fixed uses the rate amount; per-question uses rate amount times payable question count; custom uses the entered custom amount.
- Earned amount: completed, submitted, and archived copies.
- Outstanding amount: earned minus received, never below zero.
- Potential earnings: assigned and in-progress copies only.
- Copy progress: evaluated questions divided by total questions, rounded to the nearest whole number.

## Folder Structure

- `app/` route pages and API route handlers
- `components/` app shell, pages, and shared UI
- `lib/` database, validation, calculations, API helpers, queries
- `models/` Mongoose models
- `scripts/seed.ts` demo data
- `tests/` calculation tests

## Known Limitations

- This first version uses a demo user instead of full login/logout.
- It does not implement a full offline sync system.
- Institute management is available through APIs and copy selection, not a dedicated page.

## Local Dev Troubleshooting

If Next.js starts reporting missing files under `.next/server/...` or briefly says `package.json` is invalid while the file is actually valid, stop all running `next dev` processes and clear the generated `.next` cache:

```powershell
netstat -ano | Select-String ':3000|:3001'
Stop-Process -Id <PID> -Force
Remove-Item .next -Recurse -Force
npm run dev
```

Do not run `npm run build` while `npm run dev` is still running in the same workspace. Both commands write to `.next` and can leave the dev cache stale on Windows.
