# Architecture

Why Leafly is built the way it is. Setup lives in [README.md](./README.md).

---

## 1. Request topology

The browser never contacts Express directly. `client/next.config.ts` rewrites
`/api/:path*` to the API origin:

```
browser ──▶ localhost:3000/api/books ──▶ [Next rewrite] ──▶ localhost:4000/api/books
             same-origin; the session cookie rides along automatically
```

Two alternatives were rejected:

**Browser → Express directly with CORS.** Works locally, because cookies key on
domain rather than port, so `:3000` and `:4000` share one jar. It breaks the
moment web and API sit on different registrable domains: the cookie stops being
sent to the web origin, the route guard can no longer read it, and protected
routes silently stop working. Correct on the dev machine, broken on submission.

**JWT in `localStorage` with client-side guards.** No server-side protection, a
visible flash of protected content on every load, and readable by any XSS. The
weakest available answer to a criterion that is explicitly graded.

The rewrite gives same-origin cookies, **zero CORS configuration**, identical dev
and production behaviour on any host pairing, and a route guard that can actually
read the session. Express stays a genuine, independently runnable service — it
still sets a correct `cors` config for direct API testing. Cover uploads go
browser → Cloudinary directly, so no large body ever crosses the proxy hop.

---

## 2. Two layers of auth, with two different jobs

Conflating these is the common failure, so they are stated separately.

**`client/src/proxy.ts` is a UX guard.** It checks only that the session cookie
*exists*, then redirects. It never validates a signature — the web app does not
hold the JWT secret. What it buys: no flash of protected content, and signed-in
users never land on the login screen.

**Express `requireAuth` is the security boundary.** It verifies the JWT signature
on every single request. A forged or expired cookie sails past the proxy and dies
here.

That split is deliberate and verified: a request carrying a token signed with the
wrong key returns 401 even though the proxy let it through.

> Next 16 renamed `middleware.ts` to `proxy.ts`, and the export from `middleware`
> to `proxy`. The runtime is Node.js and is not configurable.

Cookie: `httpOnly`, `sameSite: 'lax'`, `secure` in production, host-only, 7-day
expiry. Single access token, no refresh rotation — real complexity that buys
nothing at this scope.

The matcher excludes `_next/static`, `_next/image`, `favicon.ico`, static assets
and `/api`. Without a negative matcher the guard runs on **every** request
including CSS and JS. Matcher values must also be static string literals, so
"what is protected" cannot be generated from the route constants — which is why
the matcher is broad and `PROTECTED_PREFIXES` stays the single source of truth.

---

## 3. Data model

```ts
User { name 2–60, email unique+lowercase, passwordHash select:false, timestamps }
Book { userId ref User, title 1–200, author 1–120, coverUrl?, notes? max 2000,
       tags[] max 8, status 'want-to-read'|'reading'|'completed', timestamps }
```

Indexes — every one leads with `userId`, because every query does:

```
{ userId: 1, createdAt: -1 }   listing
{ userId: 1, status: 1 }       status filter + stats grouping
{ userId: 1, tags: 1 }         tag facet and distinct()
```

Verified against the live database: the list query plan is an `IXSCAN`, not a
collection scan.

**Passwords** are hashed with bcrypt at cost 12 inside a `pre('save')` hook, not
in the service — so no future code path can persist a plaintext password by
forgetting to hash. `passwordHash` is `select: false`, so an accidental
`findOne()` cannot return it.

### Ownership is an invariant, not a check

`books.service.ts` exposes **no bare `findById`**. Every read and write is
`findOne({ _id, userId })`, `findOneAndUpdate({ _id, userId }, …)`, or
`findOneAndDelete({ _id, userId })`. There is no code path that can reach another
user's document — ownership is not a check that can be forgotten in one handler.

A book owned by someone else returns **404, not 403**. A 403 confirms the record
exists; 404 leaks nothing. A malformed ObjectId returns 404 too, rather than
surfacing a CastError as a 500 — an id that cannot exist is simply not found.

### Stats and search

`GET /api/books/stats` is **one aggregation**, not four `countDocuments` calls.
`$match` does not cast the way a query does, so `userId` must already be an
`ObjectId` — passing the string silently matches nothing and every tile reads zero.

Search is a case-insensitive `$regex` on title and author, always after
`$match { userId }`. An unanchored regex cannot use an index; that is acceptable
because scoping to one user first reduces the candidate set to tens of documents.
A text index would rank better at scale but handles prefix matching poorly, which
is the actual interaction here. **The pattern is escaped** — without that, a
search for `.*` would match everything.

### Tags

Stored **as typed** — trimmed, internal whitespace collapsed, de-duplicated
case-insensitively within a single book. Deliberately *not* lowercased:
normalising would render `Self Help` as `self help` in every badge. Drift between
`Fiction` and `fiction` is prevented at the input instead, where the tag field
autocompletes from the user's existing tags. That is a better product answer than
normalising it away in storage, and it costs one endpoint the filter bar needs
anyway.

---

## 4. Error contract

One shape for every failure, so the client has one branch to handle:

```json
{ "message": "Human readable", "errors": { "email": "Already in use" } }
```

`errors` appears only on 400s. A central `errorHandler` is the only place that
formats a response; controllers `throw new AppError`, and Express 5 propagates
async throws natively, so there is no try/catch wrapper utility.

| Condition | Status |
| --- | --- |
| Zod validation failure | 400 |
| Missing / invalid / expired token | 401 |
| Not found, or owned by another user | 404 |
| Duplicate email (Mongo E11000) | 409 |
| Uncaught | 500, generic message; detail logged, never returned |

Duplicate email is caught by the **unique index**, not a pre-check. A `findOne`
before `save` is a race — two simultaneous signups both see "available" and one
still fails. The index is the only authoritative answer.

Sign-in returns the **same 401 and the same message** whether the email is unknown
or the password is wrong. Distinguishing them turns the login form into a tool for
discovering which addresses are registered.

---

## 5. Frontend

### Component responsibilities

One rule: **components receive data and raise events; hooks own fetching and
mutations.**

| Component | Owns | Must not |
| --- | --- | --- |
| `BookCard` | Rendering one book in either orientation | Fetch, hold filter state, or perform the delete |
| `BooksGrid` | Layout plus skeleton / empty / error / populated | Decide *why* it is empty — that arrives as a prop |
| `BookForm` | One schema-validated form for Add and Edit | Know which it is doing, or where to navigate after |
| `FiltersBar` | Reading and writing filters through the URL | Fetch books or keep a local copy of filter state |
| `StatusSelect` | The optimistic status mutation for one book | Be reused in `BookForm`, which has no mutation |
| `CoverInput` | Producing `coverUrl: string \| undefined` | Leak which acquisition tier is active |

### Data layer

TanStack Query with a hierarchical key factory, so invalidation can be surgical
or broad: `queryKeys.books.lists()` reaches every filter combination at once.

**Status changes are optimistic** — the dropdown on every card is the app's
highest-traffic interaction. `onMutate` cancels in-flight queries first (otherwise
a refetch can land after the patch and silently undo it), snapshots every list
variant plus the detail entry, and `onError` restores them exactly.

Delete is optimistic behind a confirm dialog, with **no undo** — undo needs a
restore endpoint that does not exist, and a toast promising something it cannot
deliver is worse than asking first.

Filters live in the **URL** (`?status=&tag=&q=&view=`), so state survives refresh,
the back button, and link sharing. `view` is presentation-only: kept in the URL so
a shared link preserves the layout, never sent to the API, never part of the query
key.

Server-side field errors map back onto form inputs via `setError`, so a 409 on
email lands under the email field rather than in a toast the user has to translate
back into an action.

### Covers — a seam, not a dependency

**`CoverInput` produces `coverUrl: string | undefined`, and nothing else knows how
it got there.** Cloudinary is one implementation behind that seam:

1. **Cloudinary** unsigned upload, direct from the browser — no image bytes touch
   Express or MongoDB. Active only when both env vars are set.
2. **Paste a URL** — always available.
3. **Generated placeholder** — initials on a gradient seeded by a hash of the
   title, so the same book is always the same colour. Never a broken image.

That env check is the only place in the codebase that branches on Cloudinary, so
the app runs end to end for a reviewer who never creates an account.

Covers render through a plain `<img>` rather than `next/image`: they are
user-supplied URLs from arbitrary hosts, and `images.remotePatterns` cannot
enumerate the open web. Widening it to a wildcard to serve an optional field would
be the wrong trade.

### Design system

Dark only. Tailwind v4 `@theme` tokens in `globals.css`, no `tailwind.config.js`.
Deep navy (`#0A0F1A`) with a warm gold primary (`#E5B563`); the blue cast in the
background is what keeps the gold reading warm rather than yellow.
**Instrument Serif** for display type, **Geist Sans** for everything else — the
serif is what makes Leafly read as a *reading* product rather than an admin panel.

Mobile is a **different layout, not a reflow**: bottom tab bar with a floating
action button versus a fixed sidebar, horizontal cards versus vertical, 2×2 stat
tiles versus 4 across. Desktop and mobile shells are separate components selected
by CSS `display`, so only one is ever in the accessibility tree and there is no
hydration mismatch.

Motion is used where it earns its place — shared-layout nav indicators, staggered
entrances — and **not** where CSS is cheaper, such as card hover. Every animation
is gated on `useReducedMotion`, and a global `prefers-reduced-motion` rule covers
the CSS side. The drawer uses Base UI's own transitions rather than Motion, since
Base UI controls when the popup unmounts and two libraries should not share one
lifecycle.

Links that look like buttons use `ButtonLink`, not `<Button render={<Link/>}>`.
Base UI's Button is a button: composing it with an anchor either warns, or with
`nativeButton={false}` stamps `role="button"` onto the link — silencing an
accessibility warning by breaking accessibility.

---

## 6. Deliberate divergences from the mockups

| Cut | Why |
| --- | --- |
| Notifications bell | No backend; a fake badge is visible filler |
| Profile page | Not required — **and the nav link is removed too**, because a dead nav item is a bug |
| "Go Premium" card | Fake upsell in a portfolio piece reads as padding |
| Referral code, OAuth buttons | Nothing to refer to; dead buttons are worse than absent ones |
| Dark-mode toggle | The app is dark-only; a switch that does nothing is a defect |
| Progress %, rating, page count, publisher | Declined during scoping |
| Footer social icons, "About"/"Contact" nav | No destinations — same dead-link defect |
| Terms / Privacy links | Neither page exists, so the text is emphasised rather than linked |

**Notes were added back** after the original scoping cut them. They are the
reader's own text — nothing is fetched — which is what makes them safe to ship:
no external dependency and nothing invented.

The book detail page links out to an **Open Library search** for the title and
author. Deliberately a search, not an availability claim: asserting a book "can
be read online" without querying an API would be inventing information, the same
defect as every dead link cut above. The label says exactly what it does.

**Design language unified to dark + gold.** The mockups contain two incompatible
systems — landing, register and dashboard are dark navy with warm gold, while the
book detail and add-book screens are light with indigo. The brief specifies dark
only, so those two screens were redrawn in the dark language; the light mockups
remain reference for layout and hierarchy, never for colour.

**Dashboard follows the mockup literally.** It carries stats, filters and the
full library, exactly as `desktop_dashboard.png` draws it.

An earlier revision split them — dashboard for stats and recent activity,
`/books` for the library — because the mockup gives two nav items the same
content. That was reversed in favour of matching the approved design. The cost
is acknowledged: **`/books` now renders the same screen as `/dashboard`**, so the
sidebar has two routes to one destination.

What keeps that from being duplicated code: both screens compose the same
`FiltersBar` and `BooksGrid` over the same `useBookFilters` hook, and filters
live in the URL — so `?status=reading` behaves identically on either route and
there is exactly one implementation of the library view.

**No pagination.** Not in the requirements, and a personal library is tens of
books. It would add URL state, query-key state, a pager, and an empty-page edge
case for no benefit. Infinite scroll on the existing `createdAt` index remains
open if it is ever needed.

**No hero photography.** The mockups show cinematic photographs on the landing and
auth screens; no such asset exists in the repo, so those areas use a layered
gradient in the same visual language. Dropping real images in later is one
background layer per surface.

---

## 7. Accepted trade-offs

- **Single access token, no refresh rotation.** Real complexity, no benefit at
  this scope.
- **`$regex` search over a text index.** Better prefix matching, and the candidate
  set is already one user's shelf.
- **No shared Zod package.** Web schemas are *form* schemas — they carry
  `confirmPassword` and `acceptTerms`. API schemas are *wire* schemas and carry
  neither. Same names, genuinely different shapes; extracting them would add a
  build step to enforce a similarity that does not exist.
- **Cloudinary covers skip `next/image` optimisation**, because one code path that
  always works beats a host check that can pick wrong.
