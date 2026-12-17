# AMPF — Alight Motion Premium Free - 1 year..!!

Production-grade **Next.js 15 (App Router)** + **React 19** + **TypeScript (Strict)** + **Tailwind CSS v4** + **Motion (`motion/react`)** web application that orchestrates the 3-step Alight Motion Premium activation flow (`send-magiclink` → `verify-account` → `apply-premium`) with **Apple Design** physicality and **enterprise BFF security**.

---

## Key Features

- **Zero Client Secret Exposure (BFF Proxy)**: `ALIGHT_API_KEY` stays strictly server-side (`'server-only'`) inside `/api/alight/*` Route Handlers with 15s request timeouts, `Cache-Control: no-store`, and sliding-window rate limiting (`12 req / 60s` per IP).
- **3-Step Guided Activation State Machine**:
  1. **Send Magic Link** (`POST /api/alight/send-magiclink`): Inline Zod validation, `pointerdown` tactile feedback, and automatic 30s cooldown on `429`.
  2. **Verify Account** (`POST /api/alight/verify-account`): Pre-filled email, one-click **Paste Link** helper, URL prefix enforcement (`https://alightcreative.com/auth/`), automatic `idToken` extraction, and expired-link recovery.
  3. **Apply Premium** (`POST /api/alight/apply-premium`): Masked `TokenPreview` with one-click copy, manual operator edit toggle, calm **Activation Complete** summary, and instant session reset.
- **Apple Design Motion & Materials**:
  - Critically damped default springs (`bounce: 0, duration: 0.38`) and momentum-driven sheet springs (`bounce: 0.2, duration: 0.4`).
  - Draggable mobile **Activity Inspector Sheet** using Pointer Events (`setPointerCapture`), `grabOffset`, `projectVelocity`, and `rubberband()` boundaries, paired with a desktop translucent side-panel (`⌘I` / `Esc`).
  - Light & Dark themes with anti-FOUC initialization, `prefers-reduced-motion`, `prefers-reduced-transparency`, and `prefers-contrast` support.

---

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and set your live key:
   ```env
   ALIGHT_API_BASE_URL=https://alightfree.my.id/api/v1
   ALIGHT_API_KEY=your_alight_api_key_here
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Verification & Testing

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

---

## Docker Deployment

```bash
docker compose up --build -d
```

The app runs on port `3000` using Next.js `output: 'standalone'` under a non-root `nextjs` user.
