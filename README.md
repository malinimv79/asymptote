# Asymptote

A personal productivity app for tracking habits, managing todos, and journaling — built with React, TypeScript, and Supabase.

The name *Asymptote* reflects the idea of continuously approaching your best self without ever fully arriving — always improving, never done.

---

## Features

- **Habits** — Create and manage daily or weekly habits with categories, colors, and icons. Mark completions and track streaks.
- **Todos** — Task list with priority levels (low / medium / high), optional due dates, inline editing, and overdue highlighting.
- **Journal** — Free-form daily journal entries with mood tracking.
- **Progress** — Visual charts showing habit completion rates and streaks over time (powered by Recharts).
- **Review** — Weekly and monthly review summaries of habit performance.
- **Dashboard** — At-a-glance view of today's habits and outstanding todos.
- **Authentication** — Email/password and Google OAuth sign-in via Supabase Auth.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build tool | Vite 8 |
| Styling | Tailwind CSS 4 |
| Routing | React Router v7 |
| Forms | React Hook Form |
| Charts | Recharts |
| Icons | Lucide React |
| Date handling | date-fns |
| Backend / Auth / DB | Supabase (PostgreSQL) |

---

## Architecture

```
src/
├── main.tsx              # App entry point
├── App.tsx               # Router definition
├── index.css             # Global styles (Tailwind)
├── assets/               # Static assets
├── components/
│   ├── Layout.tsx        # Shell with sidebar + outlet
│   └── Sidebar.tsx       # Navigation sidebar
├── hooks/
│   ├── useHabits.ts      # Habits CRUD + completions
│   ├── useJournal.ts     # Journal CRUD
│   └── useTodos.ts       # Todos CRUD
├── lib/
│   ├── supabase.ts       # Supabase client initialisation
│   ├── types.ts          # Shared TypeScript interfaces
│   └── habits.ts         # Habit utility helpers
└── pages/
    ├── Auth.tsx           # Login / sign-up page
    ├── Dashboard.tsx      # Today's summary
    ├── Habits.tsx         # Habit management
    ├── Todos.tsx          # Todo list
    ├── Journal.tsx        # Journal entries
    ├── Progress.tsx       # Charts & stats
    ├── Review.tsx         # Weekly/monthly review
    └── Settings.tsx       # User settings

supabase/
├── config.toml           # Local dev configuration
└── migrations/
    ├── 20240101000000_init.sql    # Core schema
    └── 20240102000000_todos.sql   # Todos table
```

### Data flow

Each page owns its data via a dedicated hook (`useHabits`, `useTodos`, `useJournal`). Hooks call Supabase directly using the JS client — there is no intermediate API layer. All queries are scoped to the authenticated user via Supabase Row Level Security (RLS) policies, so the client never sees another user's data.

```
Page component
  └── custom hook (useHabits / useTodos / useJournal)
        └── @supabase/supabase-js client
              └── Supabase PostgREST API
                    └── PostgreSQL (with RLS)
```

### Database schema

| Table | Purpose |
|---|---|
| `categories` | User-defined habit categories (name + colour) |
| `habits` | Habit definitions (frequency, target days, icon, colour) |
| `habit_completions` | One row per habit per completed date |
| `journal_entries` | Free-text journal entries with mood |
| `todos` | Tasks with priority, due date, and completion flag |

All tables use UUID primary keys, have `user_id` foreign-keyed to `auth.users`, and enforce RLS so every query is automatically filtered to the signed-in user.

---

## Local Development

### Prerequisites

- Node.js 18+
- [Supabase CLI](https://supabase.com/docs/guides/cli)
- Docker Desktop (for local Supabase)

### Setup

```bash
# Install dependencies
npm install

# Copy environment template and fill in values
cp .env.example .env.local

# Start local Supabase (applies migrations automatically)
supabase start

# Start the dev server
npm run dev
```

### Environment variables

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Local Supabase API URL (e.g. `http://127.0.0.1:54321`) |
| `VITE_SUPABASE_ANON_KEY` | Anon/public key printed by `supabase start` |
| `SUPABASE_AUTH_GOOGLE_CLIENT_ID` | Google OAuth client ID (used by `supabase/config.toml`) |
| `SUPABASE_AUTH_GOOGLE_SECRET` | Google OAuth client secret |

The last two are only needed if you want Google sign-in to work locally.

### Useful commands

```bash
# Reset the local database and re-run all migrations
supabase db reset

# Open Supabase Studio (local dashboard)
supabase studio

# Type-check
npx tsc --noEmit

# Lint
npm run lint

# Production build
npm run build
```
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
