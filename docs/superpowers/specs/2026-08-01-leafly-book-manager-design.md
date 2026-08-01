# Leafly — Personal Book Manager

**Date:** 2026-08-01
**Status:** Approved
**Context:** Technical assignment for Thumbstack (MERN / Next.js frontend-focused role)

---

## 1. Goal and evaluation frame

Build a personal book manager that reads as a shipped SaaS product rather than a CRUD exercise.
Graded on: Next.js, frontend quality, UI/UX, code quality, authentication, database design,
responsiveness, clean architecture, product thinking.

The objective is **polish over surface area**. A small feature set executed flawlessly beats a
large one executed at 70%.

---

## 2. Established facts about the environment

These were verified against the installed packages and the shipped Next.js docs
(`apps/web/node_modules/next/dist/docs/`), not from memory. `client/AGENTS.md` warns that this
Next.js version diverges from model training data; that warning is accurate.

| Fact | Value | Consequence |
| --- | --- | --- |
| Next.js | **16.2.12** (not 15) | See breaking changes below |
| React | 19.2.4 | React Compiler available and stable |
| shadcn/ui | v4 on **`@base-ui/react`** | Not Radix; primitive APIs differ |
| Tailwind | v4 (`@theme inline` in `globals.css`) | Tokens are CSS vars, no `tailwind.config.js` |
| Express | 5.2.1 | Async errors propagate natively; no `express-async-handler` |
| Mongoose | 9.9.1 | |
| Node | v24.18.0 | |

### Next.js 16 breaking changes that affect this build

1. **`middleware.ts` is deprecated and renamed `proxy.ts`.** The file exports `proxy`, not
   `middleware`. Runtime is **Node.js and not configurable**; the edge runtime is unavailable in
   `proxy`. File lives at `apps/web/src/proxy.ts` (same level as `app/`).
2. **Async request APIs are enforced.** `cookies()`, `headers()`, `draftMode()`, and `params` /
   `searchParams` in pages and layouts are Promise-only. The synchronous fallback from 15 is gone.
3. **`next typegen`** generates global `PageProps<'/books/[id]'>`, `LayoutProps<…>`, and
   `RouteContext<…>` helpers. These are the idiomatic way to type route props.
4. **`images.domains` is deprecated** → `images.remotePatterns`. Required for Cloudinary covers.
5. **`images.qualities` defaults to `[75]`.** Any other `quality` prop is coerced to the nearest
   allowed value. Leave at default.
6. **`next lint` is removed**; `next build` no longer lints. ESLint runs as its own script.
7. **Turbopack is the default** for `dev` and `build`; the `--turbopack` flag is unnecessary.
8. **Smooth scrolling requires `data-scroll-behavior="smooth"`** on `<html>` for Next to manage
   scroll during navigation. Needed for the landing page's anchor navigation.
9. `reactCompiler: true` is a stable top-level `next.config.ts` option.
   `babel-plugin-react-compiler` is already installed.

---

## 3. Product scope

### Building

**Auth** — register, login, logout, server-side protected routes.

**Books** — create, read, update, delete; filter by status; filter by tag; search by title/author;
grid ↔ list view toggle.

**Dashboard** — four stat tiles (Total, Reading, Completed, Want to Read), a "Currently reading"
shelf, and a recent-additions preview.

**Book details** — cover, title, author, tags, status, plus `Added on` / `Last updated` derived
from Mongoose timestamps (no new fields, no new write path).

**Pages** — Landing, Login, Register, Dashboard, Books, Book Details, Add Book, Edit Book, 404.

### Explicitly cut

Cut from the mockups, each for a stated reason:

| Cut | Reason |
| --- | --- |
| Notifications bell | No backend; a fake badge is visible filler |
| Profile page | Not required; **the sidebar link is removed too** — a dead nav item is a bug |
| "Go Premium" card | Fake upsell in a portfolio piece reads as padding |
| Referral code field | Nothing to refer to |
| Google / GitHub / Apple OAuth | Dead buttons are worse than absent buttons |
| Dark-mode toggle | The app is dark-only; a switch that does nothing is a defect |
| Reading progress %, star rating, page count, publisher, notes | Declined during scoping |

### Landing page composition

The mockup's header links to Features, How it Works, About, and Contact but only renders a hero, a
four-card feature grid, and a footer. Shipping four nav links against two sections means two dead
anchors — the same defect as the Profile link.

The landing page is therefore exactly four sections, and **the header links to the two that exist**:

1. **Hero** — badge, serif headline, subcopy, dual CTA, social-proof row, mockup's cinematic image
2. **Features** (`#features`) — the four cards as mocked
3. **How it Works** (`#how-it-works`) — three steps: add a book, set its status, watch it move
4. **Footer** — logo, copyright, social icons

Header: `Features` · `How it Works` · `Sign in` · `Get Started`. About and Contact are dropped.

### Deliberate divergences from the mockups

**D1 — Design language unified to dark + gold.** The mockup set contains two incompatible systems:
`landing`, `register`, `desktop_dashboard`, `mobile_dashboard`, `mobile_dashboard_sidebar_open` are
dark navy / warm gold / serif display; `book_page`, `add_book_page`, `mobile_book_page` are light /
indigo / all-sans. The brief specifies dark theme only. **Book Details and Add Book are redrawn in
the dark + gold language.** The light mockups remain reference for *layout and information
hierarchy*, never for color.

**D2 — Dashboard and Books are separated.** The desktop mockup places stats, filters, and the full
book grid on `/dashboard` while the sidebar also links to "My Books" — as drawn these are the same
screen. Resolution: `/dashboard` is stats + "Currently reading" + recent additions with a
*View all →* link; `/books` is the full library with search, filters, and view toggle.
Both screens then have a distinct purpose.

**D3 — No pagination.** The required feature list does not ask for it, and a personal library is
tens of books, not thousands. `GET /api/books` returns the full filtered set. Adding paging would
mean page state in the URL, page state in the query key, a pager component, and an empty-page edge
case — real cost against a problem this app does not have. If a library ever outgrew a single
response the fix is infinite scroll on the existing `createdAt` index, which the current shape does
not preclude.

---

## 4. Architecture

### 4.1 Request topology

The browser never contacts Express directly. `apps/web/next.config.ts` rewrites `/api/:path*` to
the Express origin:

```
browser ──▶ localhost:3000/api/books ──▶ [Next rewrite] ──▶ localhost:4000/api/books
             same-origin; cookie rides along automatically
```

**Why**, versus the two alternatives:

- *Browser → Express directly with CORS*: works locally (cookies key on domain, not port, so
  `localhost:3000` and `localhost:4000` share one cookie jar) but breaks in production whenever web
  and API sit on different registrable domains — the cookie is no longer sent to the web origin,
  `proxy.ts` cannot read it, and protected routes silently stop working. Correct on the dev machine,
  broken on submission.
- *JWT in `localStorage` with client-side guards*: no server-side protection, a visible flash of
  protected content on every load, and readable by any XSS. The weakest available answer to a
  criterion that is explicitly graded.

The rewrite gives same-origin cookies, **zero CORS configuration**, identical dev and prod behaviour
on any host pairing, and a `proxy.ts` that can actually read the session. Express remains a genuine,
independently runnable service. Cover uploads go browser → Cloudinary directly, so no large request
body ever crosses the proxy hop.

Express still sets a permissive-but-correct `cors` config for direct access during API testing.

### 4.2 Security layering

Two checks with two different jobs. Stating the split explicitly because conflating them is the
common failure:

- **`apps/web/src/proxy.ts`** checks only that the session cookie *exists*, and redirects
  accordingly. This is a **UX concern** — it prevents the flash of protected content and sends
  signed-in users away from `/login`. It never validates the signature. The web app does not hold
  the JWT secret.
- **Express `requireAuth` middleware** verifies the JWT signature on every single request. This is
  the **security boundary**. A forged or expired cookie fails here regardless of what `proxy.ts`
  concluded.

Cookie: `httpOnly`, `sameSite: 'lax'`, `secure` in production, host-only, 7-day expiry.
Single access token — no refresh rotation. Refresh tokens are real complexity that buys nothing at
this scope; the decision is deliberate and noted in the README.

Concretely, `proxy.ts` does exactly two things:

- **Cookie absent** and the path is under `/dashboard` or `/books` → redirect to
  `/login?next=<original-path>`. After a successful login the app returns to `next` when it is a
  safe same-origin path, otherwise `/dashboard`.
- **Cookie present** and the path is `/login` or `/register` → redirect to `/dashboard`.

Everything else passes through. `/` and the marketing route group are always public.

The matcher excludes `_next/static`, `_next/image`, `favicon.ico`, and `public/` assets. Without a
negative matcher, `proxy` runs on **every** request including static files, which would block CSS,
JS, and images from loading.

### 4.3 Repository layout

Renamed to match the brief (`client/` → `apps/web`, `api/` → `apps/api`) and unified on **pnpm**
via a root workspace. `pnpm -r --parallel dev` starts both. This is a pnpm workspace, **not
Turborepo**.

```
apps/api/src/
  config/          env.ts (zod-validated), db.ts
  models/          User.ts, Book.ts
  schemas/         auth.schema.ts, book.schema.ts        ← zod, wire shapes
  middleware/      requireAuth.ts, validate.ts, errorHandler.ts
  modules/
    auth/          auth.routes.ts, auth.controller.ts, auth.service.ts
    books/         books.routes.ts, books.controller.ts, books.service.ts
  utils/           AppError.ts, jwt.ts
  app.ts           server.ts           seed.ts

apps/web/src/
  app/
    layout.tsx                      fonts, providers, <html data-scroll-behavior="smooth">
    globals.css                     Tailwind v4 @theme tokens
    not-found.tsx
    (marketing)/  layout.tsx  page.tsx
    (auth)/       layout.tsx  login/page.tsx  register/page.tsx
    (app)/        layout.tsx  dashboard/page.tsx
                  books/page.tsx  books/new/page.tsx
                  books/[id]/page.tsx  books/[id]/edit/page.tsx
  components/
    ui/           shadcn primitives (already installed)
    layout/       app-sidebar.tsx, mobile-tabbar.tsx, user-menu.tsx
    books/        book-card.tsx, books-grid.tsx, book-form.tsx,
                  status-select.tsx, tag-input.tsx, filters-bar.tsx, cover-input.tsx
    shared/       empty-state.tsx, page-header.tsx, confirm-dialog.tsx
  hooks/          use-books.ts, use-auth.ts
  lib/            api.ts, query-keys.ts, utils.ts
  types/          book.ts, user.ts
  proxy.ts                          ← NOT middleware.ts
```

Route groups `(marketing)`, `(auth)`, `(app)` give each area its own shell without adding URL
segments.

In the API, **controllers parse HTTP and services own Mongo**. That boundary is what makes the
ownership invariant (§5.2) enforceable in exactly one place.

### 4.4 Deliberately not shared

**No `packages/shared` for Zod schemas.** Web schemas are *form* schemas — they carry
`confirmPassword` and a `File` object for the cover. API schemas are *wire* schemas — they carry a
`coverUrl` string and no confirmation field. Same names, genuinely different shapes. Extracting them
would add a TS project-references build step to enforce a similarity that does not exist. This is
false DRY and is rejected.

---

## 5. Data model

```ts
User {
  name          string   required, trim, 2–60
  email         string   required, unique, lowercase, trim, indexed
  passwordHash  string   required, select: false
  timestamps
}

Book {
  userId    ObjectId  ref 'User', required, indexed
  title     string    required, trim, 1–200
  author    string    required, trim, 1–120
  coverUrl  string    optional
  tags      string[]  max 8
  status    enum      'want-to-read' | 'reading' | 'completed', default 'want-to-read'
  timestamps
}
```

Indexes: `{ userId: 1, createdAt: -1 }` (list), `{ userId: 1, status: 1 }` (status filter),
`{ userId: 1, tags: 1 }` (tag facet).

### 5.1 Password handling

bcrypt, cost 12, hashed in a `pre('save')` hook so it cannot be bypassed by a code path that forgets.
`passwordHash` is `select: false`, so it is never returned by an accidental `findOne()`.

### 5.2 Ownership is an invariant, not a check

`books.service.ts` exposes **no bare `findById`**. Every read and every write is
`findOne({ _id, userId })` / `findOneAndUpdate({ _id, userId }, …)` /
`findOneAndDelete({ _id, userId })`. There is no code path that can reach another user's document.

A request for a book owned by someone else returns **404, not 403**. A 403 confirms the record
exists; 404 leaks nothing.

### 5.3 Stats

`GET /api/books/stats` is **one aggregation**, not four `countDocuments` calls:
`$match { userId }` → `$group by status` → shape into `{ total, reading, completed, wantToRead }`
in the service.

### 5.4 Search

Case-insensitive `$regex` on `title` and `author`, always after `$match { userId }`.

Unanchored regex cannot use an index. This is acceptable and deliberate: scoping to a single user's
books first reduces the candidate set to tens of documents. A MongoDB text index would rank better
at scale but handles prefix / type-ahead matching poorly, which is the actual interaction here. The
trade-off is documented in the README rather than hidden.

### 5.5 Tags

Stored **as typed** — trimmed, internal whitespace collapsed, de-duplicated case-insensitively
*within a single book*. Deliberately **not** lowercased: normalization would render `Self Help` as
`self help` in the badges.

Drift between `Fiction` and `fiction` is prevented at the input, not in the database: the tag input
autocompletes from `GET /api/books/tags` (the user's existing tags). Preventing divergence in the UI
is a better product answer than normalizing it away in storage, and it costs one endpoint the filter
bar already needs.

---

## 6. API surface

```
POST   /api/auth/register     { name, email, password }  → 201, sets cookie, returns user
POST   /api/auth/login        { email, password }        → 200, sets cookie, returns user
POST   /api/auth/logout                                  → 204, clears cookie
GET    /api/auth/me                                      → 200 current user | 401

GET    /api/books             ?status= &tag= &q=
                              → { items, total }
POST   /api/books             → 201 created book
GET    /api/books/stats       → { total, reading, completed, wantToRead }
GET    /api/books/tags        → string[]  (distinct, scoped to user)
GET    /api/books/:id         → 200 | 404
PATCH  /api/books/:id         → 200 | 404
DELETE /api/books/:id         → 204 | 404
```

**`/stats` and `/tags` must be registered before `/:id`.** Otherwise Express matches `stats` as an
`:id` value and the aggregation endpoints 404 or throw a CastError.

All book routes sit behind `requireAuth`.

### 6.1 Error contract

Single shape for every failure, so the frontend has one branch to handle:

```json
{ "message": "Human readable", "errors": { "email": "Already in use" } }
```

`errors` is present only for 400 validation failures.

| Condition | Status |
| --- | --- |
| Zod validation failure | 400 |
| Missing / invalid / expired token | 401 |
| Not found, or owned by another user | 404 |
| Duplicate email (Mongo E11000) | 409 |
| Uncaught | 500, generic message; detail logged, never returned |

A central `errorHandler` is the only place that formats responses. Controllers `throw new AppError`;
Express 5 propagates async throws natively, so no `try/catch` wrapper utility is needed.

---

## 7. Frontend behaviour

### 7.1 Data layer

TanStack Query with a `queryKeys` factory in `lib/query-keys.ts`:
`auth.me()`, `books.list(filters)`, `books.detail(id)`, `books.stats()`, `books.tags()`.

Axios instance in `lib/api.ts` with `baseURL: '/api'` — same-origin, so no `withCredentials` gymnastics.
A response interceptor catches 401, clears the query cache, and redirects to `/login`.

**Status changes are optimistic.** The dropdown on each card is the app's highest-traffic
interaction: `onMutate` cancels in-flight queries and patches the cache, `onError` rolls back from
the snapshot, `onSettled` invalidates both the list and `books.stats()`. This is what makes the app
feel native rather than like a form over a database.

Delete uses a confirm dialog and optimistic removal. **No undo** — undo requires a restore endpoint
that does not exist, and a toast promising undo that cannot deliver is worse than a confirm step.

Filters and search live in the **URL** (`?status=&tag=&q=&view=`), so state survives refresh, back
button, and link sharing. One `useBookFilters` hook owns the read/write; search input is debounced
300ms before it reaches the URL.

`view` is presentation-only (`grid` | `list`, default `grid`). It is read by the client, kept in the
URL so a shared link preserves the layout, and **never sent to the API** — it is not part of the
query key. The other three params are.

### 7.2 Forms

React Hook Form + Zod via `@hookform/resolvers`. Field-level errors from the API map back onto form
fields via `setError`, so a 409 on email lands under the email input rather than in a toast.

Sonner for mutation feedback: success, and failure with the server's message.

### 7.3 Covers — a seam, not a dependency

The contract is one line: **`CoverInput` produces `coverUrl: string | undefined`, and nothing else
in the system knows how it got there.** The `Book` model stores a string; the API validates a
string; `BookCard` and the detail page render a string or fall back. Cloudinary is one
implementation behind that seam, not an architectural commitment.

Three tiers, degrading without touching anything outside this component:

1. **Cloudinary (target).** Unsigned upload direct from the browser — drag-and-drop plus
   click-to-browse, live preview, remove affordance, matching the mockup. No image bytes touch
   Express or MongoDB. Guards: `image/png | image/jpeg | image/webp`, max 5MB per the mockup's
   stated limit.
2. **URL paste (fallback).** A text field with live preview and broken-image handling. Ships if
   Cloudinary configuration or time runs short.
3. **Placeholder (always).** Cover is optional at every tier. Books without one render a
   **typographic placeholder derived from the title** — initials on a gradient seeded by a hash of
   the title, so the same book is always the same colour. Never a broken image, never a grey box.

Tier 1 activates only when `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` and
`NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` are both present; otherwise `CoverInput` renders tier 2. That
check is the *only* place in the codebase that branches on it, so the app runs correctly for a
reviewer who never creates a Cloudinary account.

`next.config.ts` needs `images.remotePatterns` for `res.cloudinary.com` (`images.domains` is
deprecated in 16). Tier 2 permits arbitrary hosts, so those covers render through a plain `<img>`
with `loading="lazy"` rather than `next/image` — `remotePatterns` cannot enumerate the open web, and
weakening it to a wildcard to satisfy an optional fallback would be the wrong trade.

---

## 8. Component responsibilities

One rule underneath the table: **components receive data and raise events; hooks own fetching and
mutations.** A component that calls `useQuery` for data its parent already has is the failure mode
this section exists to prevent.

| Component | Owns | Must not |
| --- | --- | --- |
| `BookCard` | Rendering one book in `vertical` or `horizontal` orientation; hover/focus affordances; links to detail and edit | Fetch anything, hold filter state, or perform the delete — it renders `StatusSelect` and raises `onDelete` |
| `BooksGrid` | Layout for a collection, and the four states: skeleton, empty, error, populated | Decide *why* the list is empty — "no books yet" vs "no matches" arrives as a prop; it never calls the API |
| `BookForm` | One schema-validated form serving both Add and Edit; mapping server field errors back onto inputs | Know whether it is creating or updating, or decide where to navigate on success — it takes `defaultValues` and `onSubmit` |
| `FiltersBar` | Rendering the status, tag, search, and view controls; reading/writing them through `useBookFilters` | Fetch books, or keep a local copy of filter state — the URL is the single source of truth |
| `StatusSelect` | The optimistic status mutation for one persisted book: cache patch, rollback, toast, stats invalidation | Be reused inside `BookForm` — the form's status field is a plain controlled input with no mutation |
| `TagInput` | Tag entry, in-book dedupe, the max-8 cap, autocomplete from `books.tags()` | Lowercase or otherwise normalize input (§5.5), or write to the server |
| `CoverInput` | Producing `coverUrl: string \| undefined` by whichever tier is configured (§7.3) | Leak its tier to any caller — consumers see a string or nothing |
| `AppSidebar` / `MobileTabbar` | Navigation, active-route highlighting, logout trigger | Be one component that branches on breakpoint — they are two components with different structures, chosen by viewport |
| `EmptyState` | Illustration, message, one primary action | Contain screen-specific copy — it is passed in |
| `ConfirmDialog` | Focus trap, confirm/cancel, pending state | Perform the destructive action — it takes `onConfirm` |
| `PageHeader` | Title, optional description, optional action slot | Contain page logic of any kind |

## 9. Design system

Dark only. Replaces the default shadcn greys currently in `globals.css`. Tailwind v4 `@theme inline`
tokens; no `tailwind.config.js`.

| Token | Value | Use |
| --- | --- | --- |
| `--background` | `#0A0F1A` deep navy-black | page |
| `--card` | `#111A2E` | elevated surfaces |
| `--border` | `white / 8%` | hairlines |
| `--primary` | `#E5B563` warm gold | CTAs, active nav, focus rings |
| `--foreground` | near-white, faint blue cast | body text |
| `--muted-foreground` | mid slate | secondary text |
| status: total | violet | stat tile 1 |
| status: reading | blue | stat tile 2 |
| status: completed | green | stat tile 3 |
| status: want-to-read | gold | stat tile 4 |

**Type:** **Instrument Serif** (`next/font/google`, single weight) for the hero, page titles, and
the landing-page section headings; **Geist Sans** — already wired in the root layout — for all UI,
body, and form text. No third face.

The brief cites Notion, Linear, and Arc — all sans — but the mockups use serif and they are right:
the serif is what makes Leafly read as a *reading* product rather than a generic admin panel. The
pairing is deliberate, not accidental.

**Motion** (`motion` v12): 12px rise + fade, 300–400ms, 50ms stagger between siblings. Card hover is
**pure CSS** (border brightening + 1px lift) — cheaper than a JS-driven animation for the most
frequently hovered element on screen. `useReducedMotion` is respected everywhere. The landing hero
gets one considered entrance sequence, not a carnival.

**Every list surface ships four states:** loading skeleton (matching the real layout's dimensions,
not a generic bar), empty, error, populated. Empty states are illustrated and offer the next action.

### 9.1 Responsiveness

Mobile is a **different layout, not a reflow**, per the mockups:

| | Mobile | Desktop |
| --- | --- | --- |
| Navigation | bottom tab bar + gold FAB | fixed sidebar with quote card |
| Sidebar | slide-over sheet | always visible |
| Book card | horizontal — cover left, meta right | vertical — cover on top |
| Stat tiles | 2×2 grid | 4 across |
| Add / Edit | full-screen | centred panel |

Breakpoints follow Tailwind defaults. Every interactive target is ≥44px on touch.

### 9.2 Accessibility

Full keyboard reachability; visible gold focus rings on every interactive element; dialogs trap
focus and restore it on close (handled by Base UI primitives); all icon-only buttons carry
`aria-label`; form errors are wired via `aria-describedby`; body text meets WCAG AA against
`--background`.

---

## 10. Testing

No broad unit suite — that is not what this assignment rewards. **Three integration tests**
(Vitest + supertest, `mongodb-memory-server`), each proving a claim made elsewhere in this document
rather than exercising a line of code:

| # | Test | Proves |
| --- | --- | --- |
| 1 | **Auth round trip** — register sets an httpOnly cookie; the cookie authenticates a book request; a wrong password returns 401 and sets no cookie; book routes without a cookie return 401 | §4.2 — the cookie is the session, and Express is the boundary |
| 2 | **Ownership isolation** — user A's `GET`, `PATCH`, and `DELETE` against user B's book all return **404**, and B's document is unchanged afterwards | §5.2 — the invariant holds, and 404 leaks nothing |
| 3 | **Stats aggregation** — `GET /api/books/stats` against a known fixture returns exact counts, scoped to the requesting user only | §5.3 — the aggregation is correct and user-scoped |

Test 2 is the one that matters. Every other claim in this spec is an assertion; that one is a
demonstration.

`apps/api/src/seed.ts` populates a demo account with ~12 books across all three statuses, so a
reviewer opening the app sees the populated dashboard rather than an empty state. Empty states are
still reachable via filters and are still designed.

---

## 11. Deliverables

Two documents, because they serve two different readers. A reviewer's first job is to *run the
thing*; burying that under a design essay costs goodwill in the first ninety seconds, and cutting
the essay to protect the setup steps throws away the reasoning the brief explicitly asks for.

**`README.md`** — reviewer-facing, deliberately short. Skimmable in under a minute:

- One-line description and a screenshot of the dashboard
- Stack, stated plainly
- Setup: prerequisites → `pnpm install` → env vars → `pnpm seed` → `pnpm dev`
- **Demo credentials** for the seeded account, so a reviewer can sign in immediately
- Feature list, mapped to the assignment's requirements
- `pnpm test` and what the three tests cover
- A closing link: *"Design decisions and trade-offs → ARCHITECTURE.md"*

**`ARCHITECTURE.md`** — the reasoning, for whoever wants it:

- Request topology, and why direct-CORS and `localStorage` were rejected (§4.1)
- The two-layer security model (§4.2)
- Data model, indexes, and ownership-as-404 (§5)
- Component responsibilities and the receive-data/raise-events rule (§8)
- Accepted trade-offs, each with its reasoning: single access token with no refresh rotation,
  `$regex` search over a text index, no shared Zod package, no pagination, cover tiers
- Next.js 16 divergences that shaped the code (`proxy.ts`, async request APIs, `remotePatterns`)
- What was cut from the mockups, and why (§3)

Also:

- `.env.example` in both apps — both `.env` files are currently 0 bytes and need populating
- `pnpm dev` at the root runs both apps via `pnpm -r --parallel`

## 12. Out of scope

Refresh-token rotation, rate limiting, email verification, password reset, social auth, real-time
sync, offline support, i18n, light theme, and every feature listed as cut in §3.
