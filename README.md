# woran

iPhone app built from `woran.fig`: Expo (React Native, JavaScript) frontend and Express backend.
Authentication runs against a PostgreSQL database (the CSE 412 Phase 2 schema). The remaining
routes are still being migrated from in-memory data to Postgres (see [Status](#status)).

```
server/   Express API, port 4000
  db/
    schema.sql      Phase 2 tables (re-running it resets the database)
    seed.sql        Phase 2 sample data
  src/
    db.js           Postgres connection pool
    auth.js         login / me / logout routes + requireAuth middleware
    seed.js         legacy in-memory data (being replaced by Postgres)
    index.js        routes
  .env.example      template for your local database credentials
  public/images/    garment photos exported from the .fig
mobile/   Expo app (expo-router)
  src/app/          screens; folder = tab (today, closet, plans, sell), plus login.js
  src/api.js        fetch helper, finds the API automatically, sends the auth token
  src/session.js    in-memory login session
  src/ui.js         colors + shared components
```

## Setup

You need Node 20.6 or newer and PostgreSQL (any install method: Homebrew, the EDB installer, or Postgres.app).
`psql` and `createdb` must be on your PATH. With the EDB installer they live in
`/Library/PostgreSQL/<version>/bin`, which you may need to add to your PATH.

Do **not** copy `node_modules` from another machine; run `npm install` yourself.

### 1. Database and API (terminal 1)

```sh
cd server
npm install
cp .env.example .env     # then edit .env with YOUR Postgres username and password
export PGUSER=postgres   # use your own username
export PGPASSWORD=your_password
npm run db:setup         # creates the "woran" database and loads schema + sample data
npm start                # → woran API on http://0.0.0.0:4000
```

- `.env` holds your own credentials and is git-ignored. **Never commit a password.**
- `psql` does not read `.env`, so `db:setup` needs `PGUSER` and `PGPASSWORD` exported in the same
  terminal. (Homebrew installs often need no password.)
- `npm run db:setup` is safe to run repeatedly. It drops and recreates every table, so it also works
  as a "reset my database" command. Any data you added by hand is lost.
- Everyone runs their own local database built from the same two files. If the schema changes,
  update `schema.sql` and everyone re-runs `db:setup`.
- If Homebrew Postgres and the EDB installer are both installed, they can fight over port 5432.
  Stop one of them.
- You can use a single `DATABASE_URL=postgres://user:pass@localhost:5432/woran` instead of the `PG*` variables.

### 2. The app (terminal 2)

```sh
cd mobile
npm install
npx expo start          # press  i  for the iOS Simulator, or  w  for the web version
npx expo start --ios    # opens the iPhone simulator immediately (macOS only)
```

The first launch installs Expo Go in the simulator. If macOS asks whether `node` may accept
incoming connections, click Allow. The iOS Simulator requires Xcode (install it, open it once,
and add a simulator under Xcode → Settings → Components).

If the app shows "Can't reach the API", check that terminal 1 is running and that
`curl localhost:4000/api/items` returns JSON. You can also point the app at the API by hand:
`EXPO_PUBLIC_API_URL=http://localhost:4000 npx expo start`.

### Windows note

The `db:setup` script uses Unix shell syntax. On Windows, run the equivalent commands from `server/`:

```sh
createdb woran
psql -v ON_ERROR_STOP=1 woran -f db/schema.sql -f db/seed.sql
```

The iOS Simulator only runs on macOS; on other systems use Expo Go on a phone or the web target.

## Test accounts

The app opens on a login screen. These users come from `server/db/seed.sql`:

| Name         | Email                  | Password |
| ------------ | ---------------------- | -------- |
| Ava Martinez | ava.martinez@email.com | 01234    |
| Liam Chen    | liam.chen@email.com    | 56789    |
| Sofia Patel  | sofia.patel@email.com  | abcde    |
| Noah Johnson | noah.johnson@email.com | abc12    |

Passwords are stored in plain text, which is acceptable for this class demo but not for a real app.

## Database

PostgreSQL, using the schema designed in CSE 412 Phase 2: `app_user`, `category`
(self-referencing parent category), `tag`, `occasion`, `clothing_item`, `item_tag`, `outfit`,
`outfit_item`, `recommendation`.

- `db/schema.sql` creates the tables. The primary keys of `app_user`, `clothing_item`, `outfit`,
  and `recommendation` auto-generate so the app can insert rows.
- `db/seed.sql` loads the Phase 2 sample data and then moves the ID counters past the hand-typed IDs.
- For a literal dump of the current data: `pg_dump woran > db/woran_dump.sql`.

## Status

| Area                          | State                                                      |
| ----------------------------- | ---------------------------------------------------------- |
| Postgres connection           | Done (`src/db.js`)                                         |
| Login / logout / session      | Done (`src/auth.js`, `login.js`)                           |
| Closet (query/filter)         | Planned: still in-memory                                   |
| Closet (insert/update/delete) | Planned                                                    |
| Outfits                       | Planned: still in-memory                                   |
| Recommendations               | Planned: replaces the Today stub                           |
| Sell / clear-out / events     | Legacy from the class example app; to be removed or reworked to fit the Phase 2 schema |

## What's stubbed

- Weather and schedule on Today ("52°F, cloudy", "Class + work shift").
- Buy/Borrow just marks the item as owned (legacy in-memory data).
- The Figma's five Plans screens are one screen: `plans/[id].js`.
- Sessions are held in server memory and in the app's memory, so restarting either one logs you out.
- No signup or logout button yet.

## API

Implemented against Postgres:

| Method | Path             |                                                      |
| ------ | ---------------- | ---------------------------------------------------- |
| POST   | /api/auth/login  | `{email, password}` → `{token, user}`                |
| GET    | /api/auth/me     | current user (needs `Authorization: Bearer <token>`) |
| POST   | /api/auth/logout | ends the session                                     |

Legacy routes (still served from in-memory data in `seed.js` until migrated):

| Method   | Path                         |                                                                      |
| -------- | ---------------------------- | -------------------------------------------------------------------- |
| GET      | /api/items                   | closet items (incl. not-owned wishlist)                              |
| POST     | /api/items/:id/acquire       | buy/borrow a missing piece                                           |
| GET      | /api/today                   | weather + outfit suggestions                                         |
| POST     | /api/wear                    | `{itemIds}` log an outfit as worn                                    |
| GET/POST | /api/outfits                 | saved outfits `{name, itemIds}`                                      |
| GET/POST | /api/clear-out               | items unworn 6+ months / `{decisions:{id:"keep"\|"sell"\|"donate"}}` |
| GET      | /api/sell                    | items to list, listings, donate bag                                  |
| POST     | /api/listings                | `{itemId, title, size, condition, price}`                            |
| GET      | /api/events, /api/events/:id | event plans                                                          |
| PUT      | /api/events/:id              | `{itemIds, status}` (first id = statement piece)                     |

## Contributions

Figma protoype was designed by CSE 463 - group 7 team:

- Simon Schmidt
- Manisha Chakraborty
- Therese Fagre
- Skylar Rogers
- Will Cai
- Rayan Lekeme

Development team (CSE 412 - Group 18):

- Simon Schmidt
- Isaiah Reeves
- Rithvik Uppala
- Rujun Li