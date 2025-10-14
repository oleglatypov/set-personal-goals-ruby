# Goals App — Rails 8 API + React/Vite UI

A compact full-stack demo that mirrors a Betterment-style “Goals” product.

- **Backend:** Rails 8 JSON API (SQLite), background jobs (Solid Queue), caching (Solid Cache)  
- **Frontend:** React 19 + Vite + Tailwind v4  
- **Highlights:** Goals CRUD, archive/unarchive, filtering & pagination, forecasting with cache/async refresh, idempotent transaction import, tags/categories, user CRUD (create/show/delete), **0–5 star ratings**, and **DB-backed feature flags** with a React `useFlag` hook.

---

## Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [1) Backend (Rails)](#1-backend-rails)
  - [2) Frontend (React/Vite)](#2-frontend-reactvite)
- [API Reference](#api-reference)
  - [Goals](#goals)
  - [Transactions Import](#transactions-import)
  - [Users](#users)
  - [Feature Flags](#feature-flags)
- [Data Model](#data-model)
- [Feature Flags (Server & Client)](#feature-flags-server--client)
- [Development Tips](#development-tips)
- [Troubleshooting](#troubleshooting)
- [Scripts](#scripts)
- [License](#license)

---

## Features
- **Goals**
  - List with `status`, `tag`, `sort`, `page`, `per_page`
  - Create; Archive/Unarchive; Forecast endpoint
  - **Rating (0–5)** with DB check + model validation
  - Tags/Categories with filtering
- **Transactions**
  - Import endpoint with idempotency support
- **Users**
  - Create, Show, **Delete** (hard delete); ready for cascade FKs
- **Forecasting**
  - Cached service + background refresh job
- **Feature Flags**
  - DB table with `enabled` + `% rollout`
  - Rails service with cache + sticky bucketing
  - React provider + `useFlag()` hook
- **Frontend**
  - Goals dashboard, Create Goal, Import Transactions
  - Star rating UI with optimistic UX
  - React Router, Toasts, Tailwind styling

---

## Tech Stack
- **Rails 8** (`ActiveRecord::Migration[8.0]`), **SQLite**, Puma
- **Solid Cache**, **Solid Queue**, Action Mailbox/Active Storage (mounted)
- **React 19**, **Vite**, **Tailwind v4 (@tailwindcss/postcss)**
- **Node 18+** (works with Node 22), **npm**

---

## Prerequisites
- Ruby 3.2+ and Bundler
- Node 18+ and npm
- SQLite 3
- macOS/Linux/WSL (Windows may need extra setup for native gems)

---

## Getting Started

### 1) Backend (Rails)
From the Rails app root:

```bash
# Install gems
bundle install

# Set up DB
bin/rails db:setup  # creates + migrates + seeds

# (or if already created)
bin/rails db:migrate
bin/rails db:seed

# Run server
bin/rails s
# => http://localhost:3000
```

**Seeds include** a sample feature flag: `new_goals_sidebar` (disabled by default).

#### Useful Rails commands
```bash
# Print app routes (hide engines)
bin/rails routes | grep -v '^rails_'

# Tail logs during requests
tail -f log/development.log

# Restart server if routes/controllers changed
bin/rails restart
```

---

### 2) Frontend (React/Vite)
From the `goals-ui/` folder:

```bash
# Install deps
npm install

# Tailwind v4 postcss plugin (already in package.json)
# Ensure postcss.config.js exists with:
#   export default { plugins: { '@tailwindcss/postcss': {} } }

# Start dev server
npm run dev
# => http://localhost:5173
```

**Dev proxy** (Vite) forwards API calls to Rails. In `goals-ui/vite.config.js`:

```js
server: {
  proxy: {
    '/api/goals':        { target: 'http://localhost:3000', rewrite: p => p.replace(/^\\/api/, '') },
    '/api/transactions': { target: 'http://localhost:3000', rewrite: p => p.replace(/^\\/api/, '') },
    '/api/users':        { target: 'http://localhost:3000', rewrite: p => p.replace(/^\\/api/, '') },
    '/api/flags':        { target: 'http://localhost:3000', rewrite: p => p.replace(/^\\/api/, '') },
  }
}
```

Optional: set a different API base in prod with `VITE_API_BASE`.

---

## API Reference

### Goals
**List** (filters + pagination):
```
GET /goals?status=active|archived|all&tag=travel&sort=created_at|name&page=1&per_page=10
```
Response:
```json
{
  "data": [
    {
      "id": 2,
      "name": "Summer Trip",
      "target_cents": 300000,
      "rating": 4,
      "archived_at": null,
      "created_at": "2025-10-12T19:13:43.314Z",
      "goal_categories": [{ "id": 2, "name": "travel" }]
    }
  ],
  "meta": { "page":1, "per_page":10, "total": 12, "total_pages": 2 }
}
```

**Create**
```
POST /goals
{ "name":"Trip to Japan", "target_cents":500000, "tags":["travel","2026"] }
```

**Update (rating)**
```
PATCH /goals/:id
{ "rating": 5 }   # 0..5 enforced by DB + model validation
```

**Archive/Unarchive**
```
POST /goals/:id/archive
POST /goals/:id/unarchive
```

**Forecast**
```
GET /goals/:id/forecast?rate=0.05
```

---

### Transactions Import
```
POST /transactions/import
Headers: { "Idempotency-Key": "uuid-123" }  # optional but recommended
Body: { "transactions": [ ... ] }
```

---

### Users
**Create**
```
POST /users
{ "first_name":"Oleg", "last_name":"Latypov", "email":"oleg@example.com", "password":"secret1234" }
```

**Show**
```
GET /users/:id
```

**Delete (hard delete)**
```
DELETE /users/:id
```
> When you add FKs to `users` (e.g., `goals.user_id`), use **ON DELETE CASCADE** in migrations.

---

### Feature Flags
**List**
```
GET /api/flags
```
Response:
```json
{
  "flags": {
    "new_goals_sidebar": { "enabled": false, "rollout": 0 }
  }
}
```

**Update**
```
PATCH /api/flags/:key
{ "enabled": true, "rollout": 50, "description": "A/B sidebar" }
```
- `enabled=false` -> off for everyone
- `enabled=true, rollout=0` -> effectively off
- `enabled=true, rollout=100` -> fully on
- Between 1..99 uses sticky bucketing per `uid` (if provided)

---

## Data Model

**Goals**
- `id, name, target_cents, rating:int (0..5), archived_at, created_at`
- Associations:
  - `has_many :goal_categorizations`
  - `has_many :goal_categories, through: :goal_categorizations`

**Categories**
- `GoalCategory(name)` + join `GoalCategorization(goal_id, goal_category_id)`

**Users**
- `first_name, last_name, email (unique), password_digest`
- `has_secure_password`
- Hard delete supported; add DB **ON DELETE CASCADE** for any dependent FKs you introduce later.

**FeatureFlags**
- `key (unique), enabled:boolean, rollout:int(0..100), description`

---

## Feature Flags (Server & Client)

**Server service:** `app/services/feature_flags.rb`
```ruby
FeatureFlags.enabled?("new_goals_sidebar", uid: current_user&.id)
```
- Cached read (`Solid Cache`), invalidate on update.

**Client provider:** `goals-ui/src/flags/FlagsProvider.jsx`
```jsx
import { FlagsProvider, useFlag } from './flags/FlagsProvider'

function App() {
  const showSidebar = useFlag('new_goals_sidebar')
  return <>{showSidebar && <ExperimentalGoalsSidebar />}</>
}
```
- Fetches `/api/flags` once; `useFlag(key)` exposes a boolean to gate components.

---

## Development Tips
- **Consistent API base:** front-end calls `/api/...`; Vite rewrites to Rails `/...`.
- **Serialization:** Keep a `serialize(goal)` helper to DRY `index/create/update` responses.
- **Optimistic UI:** Update local state on success, or re-fetch after PATCH.
- **Background jobs:** Forecast compute can enqueue a refresh and serve cached results.
- **Testing:** Prefer request tests for controllers; model validations for `rating` and unique constraints.

---

## Troubleshooting

**Rails says “A server is already running … server.pid”**
```bash
rm -f tmp/pids/server.pid && bin/rails s
# Or
bin/rails restart
```

**Vite dev shows CORS/404 on API calls**
- Ensure you call `/api/...` from the browser.
- Confirm Vite proxy rules and Rails is running on `:3000`.
- Check Rails logs to see the path that arrived.

**Tailwind init error**
- Tailwind v4 uses PostCSS plugin; ensure `postcss.config.js` has:
  ```js
  export default { plugins: { '@tailwindcss/postcss': {} } }
  ```
- And `src/index.css` has:
  ```css
  @import "tailwindcss";
  ```

**Stars revert after click**
- Make sure `rating` is included in `index` JSON and `update` permits `:rating`.
- Update parent state after PATCH (`onRatingSaved`), or re-fetch goals.

**Flags 404**
- Flags route is `/api/flags` (not `/flags`).
- `bin/rails routes -g flags` should show:
  ```
  api_flags GET   /api/flags         api/flags#index
  api_flag  PATCH /api/flags/:id     api/flags#update
  ```

---

## Scripts

**Backend**
```bash
bin/rails db:setup         # create + migrate + seed
bin/rails db:migrate
bin/rails s                # start API
bin/rails test             # run tests
```

**Frontend**
```bash
npm run dev                # start Vite
npm run build              # production build
npm run preview            # serve built assets locally
```

---

## License
MIT (or your choice). Add your org/personal copyright.

---

### Notes
- Migrations use `ActiveRecord::Migration[8.0]`.
- For FKs to `users` or `goals`, prefer DB constraints with `on_delete: :cascade` to keep hard deletes safe.
- You can extend flags with per-environment defaults or an admin SPA to edit flags in-app.
