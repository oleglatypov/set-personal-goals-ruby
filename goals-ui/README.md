# goals-io (React 19 + Vite + Tailwind)

A lightweight SPA for managing **Goals** that talks to a Rails 8 JSON API. Features include listing, creating, archiving/unarchiving goals, **0–5 star ratings**, transactions import, and a **DB-backed feature flag** system exposed in the client via a `FlagsProvider` + `useFlag()` hook.

> Backend is expected at `http://localhost:3000`. In development, Vite proxies `/api/*` to Rails (see [API Proxy](#api-proxy-dev)).

---

## Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [API Proxy (dev)](#api-proxy-dev)
- [Available Scripts](#available-scripts)
- [Key Components](#key-components)
- [Routing](#routing)
- [Feature Flags](#feature-flags)
- [Styling (Tailwind v4)](#styling-tailwind-v4)
- [Troubleshooting](#troubleshooting)
- [Deployment](#deployment)

---

## Features
- Goals Dashboard (list, filter, paginate, sort)
- Create Goal (name, target, tags)
- Archive / Unarchive actions
- Forecast dialog (fetches computed projections from API)
- **Star Rating** control (0–5) with PATCH `/goals/:id`
- Transactions import with idempotency key
- **Feature Flags** from server (`/api/flags`) exposed with `useFlag()`
- Toast notifications for UX feedback
- Client-side routing via React Router 7

---

## Tech Stack
- **React 19**
- **Vite 7**
- **Tailwind CSS v4** (via `@tailwindcss/postcss`)
- **React Router 7**
- Minimal state handled with `useState`/`useEffect` + simple contexts (Toast, Flags)

---

## Prerequisites
- Node **18+** (tested with Node 22) and npm
- Backend Rails API running locally at `http://localhost:3000`

---

## Getting Started

```bash
# From the goals-io project directory
npm install
npm run dev
# => http://localhost:5173
```

The app expects the Rails API. Make sure Rails is running:
```bash
# In the backend repo
bin/rails s
# => http://localhost:3000
```

---

## Project Structure

```
goals-io/
├─ src/
│  ├─ api.js                  # All client fetch helpers
│  ├─ App.jsx                 # Goals dashboard shell
│  ├─ main.jsx                # Router + Providers
│  ├─ index.css               # Tailwind v4 entry (@import "tailwindcss")
│  ├─ flags/
│  │  └─ FlagsProvider.jsx    # Flags context + hook
│  ├─ components/
│  │  ├─ CreateGoal.jsx
│  │  ├─ Filters.jsx
│  │  ├─ ForecastDialog.jsx
│  │  ├─ GoalsTable.jsx
│  │  ├─ LikeButton.jsx       # (example from earlier features, optional)
│  │  ├─ Pagination.jsx
│  │  ├─ StarRating.jsx
│  │  └─ TransactionImport.jsx
│  ├─ pages/
│  │  ├─ Profile.jsx          # User profile page (example)
│  │  └─ Users.jsx            # Users admin (optional)
│  ├─ ToastContext.jsx        # Simple toast provider
│  └─ ...other utilities
├─ index.html
├─ package.json
├─ postcss.config.js
├─ vite.config.js
└─ README.md
```

---

## Environment Variables

Optional: override API base for production builds.

- `VITE_API_BASE` — defaults to `/api`. Example: `https://api.example.com`

Usage in code (see `src/api.js`):
```js
const API_BASE = import.meta.env.VITE_API_BASE || '/api'
```

---

## API Proxy (dev)

`vite.config.js` proxies `/api/*` to Rails and strips the `/api` prefix:

```js
export default {
  server: {
    proxy: {
      '/api/goals':        { target: 'http://localhost:3000', rewrite: p => p.replace(/^\/api/, '') },
      '/api/transactions': { target: 'http://localhost:3000', rewrite: p => p.replace(/^\/api/, '') },
      '/api/users':        { target: 'http://localhost:3000', rewrite: p => p.replace(/^\/api/, '') },
      '/api/flags':        { target: 'http://localhost:3000', rewrite: p => p.replace(/^\/api/, '') },
    }
  }
}
```

This means a browser call to `/api/goals` → Rails `/goals` in dev.

---

## Available Scripts

```bash
npm run dev       # start Vite dev server (http://localhost:5173)
npm run build     # production build (dist/)
npm run preview   # serve built dist locally
npm run lint      # eslint
```

---

## Key Components

- **`App.jsx`** — root dashboard: Create Goal, Filters, GoalsTable, ForecastDialog.
- **`GoalsTable.jsx`** — renders goals; includes **StarRating** for inline updates.
- **`StarRating.jsx`** — click/hover stars; invokes API PATCH on change.
- **`CreateGoal.jsx`** — form to create new goals.
- **`TransactionImport.jsx`** — uploads transactions JSON; supports idempotency key.
- **`FlagsProvider.jsx`** — fetches `/api/flags` once; exposes `useFlag(key)`.
- **`ToastContext.jsx`** — simple toast/toaster for feedback.

---

## Routing

Using **React Router 7** (see `src/main.jsx`):

- `/` → redirects to `/goals`
- `/goals` → main dashboard
- `/users/:id` → example profile page (optional)

Example:
```jsx
<BrowserRouter>
  <Routes>
    <Route path="/" element={<Navigate to="/goals" replace />} />
    <Route path="/goals" element={<App />} />
    <Route path="*" element={<div className="container my-12">Not found</div>} />
  </Routes>
</BrowserRouter>
```

---

## Feature Flags

Client fetches **`/api/flags`** and exposes a tiny hook:

```jsx
import { FlagsProvider, useFlag } from './flags/FlagsProvider'

export default function Root() {
  const uid = localStorage.getItem('uid') || null
  return (
    <FlagsProvider uid={uid}>
      <App />
    </FlagsProvider>
  )
}

function SomeComponent() {
  const showSidebar = useFlag('new_goals_sidebar')
  return showSidebar ? <ExperimentalGoalsSidebar /> : null
}
```

Server provides flags via Rails:
- `GET /api/flags` — list
- `PATCH /api/flags/:key` — toggle/rollout

---

## Styling (Tailwind v4)

- **index.css**
  ```css
  @import "tailwindcss";
  ```

- **postcss.config.js**
  ```js
  export default {
    plugins: {
      '@tailwindcss/postcss': {},
      autoprefixer: {}
    }
  }
  ```

- **Global utility classes used here:**
  - `.container`, `.card`, `.btn`, `.btn-secondary`, `.table`, `.th`, `.td`
  - You can add a small layer of base styles to map these to Tailwind utilities.

---

## Troubleshooting

**API calls 404/CORS**
- Ensure you call `/api/...` in the browser (dev).
- Rails running at `:3000`? Check `tail -f log/development.log`.
- Confirm `vite.config.js` proxy rules match your paths.

**Stars revert after click**
- Rails `index` JSON must include `rating`.
- Rails `update` must permit `:rating` and return updated goal.
- In React, update parent state on success (or re-fetch).

**Flags not loading**
- Endpoint is `/api/flags` (not `/flags`).
- Check `bin/rails routes -g flags` on the server:
  - `GET /api/flags`, `PATCH /api/flags/:id`

**Tailwind v4 init issues**
- Ensure PostCSS plugin is configured (see above).
- `@import "tailwindcss";` must be at the top of `index.css`.

---

## Deployment

- **Static hosting** (Vercel/Netlify/S3) — deploy the built `dist/` folder.
- Set `VITE_API_BASE=https://your-api.example.com` at build time:
  ```bash
  VITE_API_BASE=https://your-api.example.com npm run build
  ```
- On Netlify/Vercel, add a rewrite rule so `/goals` (client routes) all serve `index.html`.

---

## License
MIT (or your preference).
