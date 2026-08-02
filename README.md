# Leafly

A personal book manager — add books, tag them, track what you're reading, and see
your progress at a glance. Dark, calm, and built to feel like a shipped product
rather than a CRUD exercise.

> Technical assignment for Thumbstack · MERN / Next.js frontend-focused

---

## Stack

| | |
| --- | --- |
| **Web** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui on Base UI, TanStack Query, React Hook Form, Zod, Motion, Sonner |
| **API** | Express 5, TypeScript, Mongoose 9, MongoDB, JWT, bcrypt, Zod |
| **Repo** | Two apps, `client/` and `api/`, each installed and run independently |

---

## Setup

**Prerequisites:** Node 20+, pnpm, and a MongoDB connection string (Atlas or local).

### 1. API

```bash
cd api
npm install
cp .env.example .env      # then fill in the values below
npm run dev               # http://localhost:4000
```

`api/.env`:

```ini
NODE_ENV=development
PORT=4000
DATABASE_URL=mongodb://127.0.0.1:27017/leafly
JWT_SECRET=                # 32+ chars, see below
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Every variable is validated at boot — the process exits with a readable message
rather than starting half-configured.

### 2. Web

```bash
cd client
pnpm install
cp .env.example .env
pnpm dev                  # http://localhost:3000
```

`client/.env`:

```ini
API_ORIGIN=http://localhost:4000

# Optional — leave blank and cover upload falls back to pasting an image URL.
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=
```

Open **http://localhost:3000** and create an account.

> There is no seeded demo account — register one in about ten seconds. Cover
> upload needs an **unsigned** Cloudinary preset (Settings → Upload → Upload
> presets → Signing Mode: Unsigned); without one the app works fully and covers
> are entered by URL or generated from the title.

---

## Features

| Requirement | Where |
| --- | --- |
| Register / Login / Logout | `/register`, `/login`, account menu |
| Protected routes | `proxy.ts` guards `/dashboard` and `/books`, and bounces signed-in users away from the auth pages |
| Add / Edit / Delete book | `/books/new`, `/books/[id]/edit`, confirm dialog on delete |
| Filter by status | Books page — also reflected in the URL |
| Filter by tag | Books page, options drawn from your own tags |
| Search | Title and author, debounced into the URL |
| Dashboard counts | Total, Reading, Completed, Want to Read |
| Book details | Cover, title, author, tags, status, added/updated dates |
| Personal notes | Optional per-book note, up to 2000 characters |
| Look a book up | Opens an Open Library search — a search, not an availability claim |
| 404 | Any unmatched route |

Filters live in the URL, so a filtered view survives a refresh and can be shared.

---

## Scripts

```bash
# api
npm run dev         # watch mode
npm run build       # tsc → dist/
npm start           # run the build
npm run typecheck

# client
pnpm dev
pnpm build
pnpm start
pnpm lint
```

---

## Notable decisions

The browser never talks to Express directly — Next rewrites `/api/*` to the API,
which keeps the session cookie same-origin, removes CORS entirely, and lets the
route guard read it. Ownership is enforced in the data layer rather than checked
per-handler, and a book you don't own returns **404**, never 403.

Both are explained, along with everything else, in **[ARCHITECTURE.md](./ARCHITECTURE.md)**.
