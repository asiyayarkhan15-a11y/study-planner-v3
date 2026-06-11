# Study Planner v3

A complete reimagining: dark warm palette, dashboard home, agenda timeline, focus zone, insights, and a library with mastery tracking. **Plus guest mode** — use it fully offline with zero setup, or run the backend for sync.

## What's new in v3

**New features**
- **Dashboard home** — today hero, quick stats, up next card, 90-day consistency heatmap, subject pulse rings
- **Agenda screen** — horizontal week strip + vertical hour timeline with NOW indicator
- **Focus zone** — distraction-free full-screen mode with daily quote, ambient sound chips, large ring timer
- **Insights** — weekly hero with sparkline, KPI cards, peak hour pattern with callout, subject balance bars
- **Library** — notes with subject color stripes, subjects grid with mastery %, three-state mastery checklist (not started → in progress → mastered)
- **Quick capture FAB** — center tab button opens a bottom sheet to add task / note / event / focus session in one place
- **Guest mode** — works fully offline; data on device only via AsyncStorage

**Design changes**
- Dark warm palette (#0E0C0A bg, #E8B98F accent, #FF8C5A hot accent, #A8C490 sage, #FF7B5F rust)
- Three font families: Fraunces serif, Inter sans, JetBrains Mono
- 5-tab bar with glowing FAB in the middle

## Folder structure

```
study-planner-v3/
├── backend/         Node/Express + MongoDB API
└── mobile/          Expo React Native app
```

## Setup

### Option A: Guest mode (zero setup)

Just run the mobile app — no backend, no MongoDB, no signup needed.

```bash
cd mobile
rm -rf node_modules package-lock.json   # if upgrading from v2
npm install
npx expo start -c
```

On first launch, pick **Guest mode** in onboarding. All your data stays on the phone. You can sign up later to start syncing.

### Option B: Online sync (backend + MongoDB)

**1. Backend**
```bash
cd backend
cp .env.example .env
# edit .env: set MONGODB_URI and a real JWT_SECRET
npm install
npm start
```

You should see `[OK] Connected to MongoDB` and `[OK] API listening on http://localhost:4000`.

Generate a real JWT secret with:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**2. Mobile**

Same as Option A — but on the onboarding **mode choice** step, pick **Online sync** instead. You'll then be asked for the backend URL.

Find your computer's IP:
- Windows: `ipconfig` → look for "IPv4 Address" under your Wi-Fi adapter
- Mac/Linux: `ifconfig | grep inet`

Then enter `http://YOUR_IP:4000` (e.g. `http://192.168.1.23:4000`). The phone and computer must be on the same Wi-Fi.

### What if the backend URL is wrong?

No problem. On the **Auth screen**, there's a small URL pill at the top — tap "Change" and it takes you back to onboarding so you can re-enter the URL. You're never locked out.

## Architecture notes

### Storage adapter
Every screen calls methods on `storage` (from `AuthContext`) rather than the API client directly. The storage adapter automatically routes calls to either:
- **The REST API** (when signed in)
- **AsyncStorage** (when in guest mode)

This is in `src/lib/storage.js`. Same method names work in both modes, so adding new screens doesn't require any if-guest branching.

### Mode states
The `AuthContext` tracks three states:
- `loading` — reading AsyncStorage on app start
- `guest` — `isGuest = true`, no token, data is local
- `remote` — signed in, has token, data syncs

### Backend endpoints
- `POST /auth/signup`, `POST /auth/login`, `GET /auth/me`, `PATCH /auth/me`
- `GET /subjects`, `POST /subjects`, `PATCH /subjects/:id`, `DELETE /subjects/:id`
- `GET /tasks`, `POST /tasks`, `POST /tasks/:id/toggle`, `DELETE /tasks/:id`
- `GET /sessions`, `POST /sessions`
- `GET /notes`, `POST /notes`, `PATCH /notes/:id`, `DELETE /notes/:id`
- `GET /topics`, `POST /topics`, `PATCH /topics/:id`, `DELETE /topics/:id`
- `GET /streak` — current streak + active days
- `GET /patterns/hours?days=30` — minutes per hour of day across last N days

### Tab bar layout
```
[Home] [Agenda] [FAB+] [Stats] [Library]
```
Long-press the rightmost tab, or tap the small avatar icon above it, to open your profile.

## Project status

- v1: monolithic single-user prototype
- v2: editorial paper-and-ink design with auth + multi-user
- **v3: dark dashboard rebuild + guest mode + mastery tracking + insights patterns** ← you are here

## Troubleshooting

**"Could not connect" when entering the backend URL**
- Make sure backend is running (`npm start` shows the OK messages)
- Phone and computer on same Wi-Fi
- Use the computer's IP, not `localhost` (phones can't see localhost)
- Windows firewall may block port 4000 — allow Node.js through it

**Fonts look wrong**
- Run `npx expo start -c` to clear the cache after install

**Want to switch from guest to signed-in?**
- Profile tab → "Sign up or sign in"
- Your guest data stays on the device but won't auto-merge with your new account

**Want to wipe local data?**
- Profile tab → Danger zone → Wipe local data (guest mode only)
