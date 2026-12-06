# woran

Wardrobe app for CSE 412 (Group 18). Expo (React Native) frontend, Express backend, PostgreSQL database built from our Phase 2 schema.

```
server/
  db/schema.sql, seed.sql    Phase 2 tables + sample data
  src/
    index.js                 mounts routers, error handling
    db.js                    Postgres pool
    auth.js                  login / me / logout, requireAuth
    items.js                 closet CRUD
    outfits.js               outfits (outfit + outfit_item + occasion)
    recommendations.js       scored outfit recommendations
    lookups.js               categories, tags, occasions
  public/images/
mobile/
  src/app/login.js
  src/app/(tabs)/          today (For you), closet, outfits, profile
  src/api.js, session.js, ui.js
```

## Setup

Requires Node 20.6+ and PostgreSQL (with `psql` and `createdb` on your PATH).

**Terminal 1: database and API**

```sh
cd server
npm install
cp .env.example .env          # set your own PGUSER / PGPASSWORD
export PGUSER=postgres PGPASSWORD=your_password   # psql doesn't read .env
npm run db:setup              # creates the "woran" database, loads schema + data
npm start                     # http://localhost:4000
```

`db:setup` drops and recreates all tables, so it also works as a reset. Never commit `.env`. On Windows, run `createdb woran` and `psql woran -f db/schema.sql -f db/seed.sql` manually.

**Terminal 2: app**

```sh
cd mobile
npm install
npx expo start                # press w (web) or i (iOS Simulator, macOS only)
```

If the app shows an API error, check that the server is running. To point at a different API: `EXPO_PUBLIC_API_URL=http://localhost:4000 npx expo start`.

## Test accounts

| Email                  | Password |
| ---------------------- | -------- |
| ava.martinez@email.com | 01234    |
| liam.chen@email.com    | 56789    |
| sofia.patel@email.com  | abcde    |
| noah.johnson@email.com | abc12    |

Passwords are plain text in the database. Sessions are kept in memory, so restarting the server logs everyone out.

## Features

| Screen   | Database operations                                                           |
| -------- | ----------------------------------------------------------------------------- |
| Login    | Query `app_user`                                                              |
| Closet   | Search/filter (query), add (insert), edit (update), delete; tags via `item_tag` |
| Outfits  | List with join across `outfit`, `outfit_item`, `clothing_item`, `occasion`; create (insert), delete |
| For you  | Generate scores for outfits by weather and occasion (insert), list, remove (delete) |
| Profile  | Show user, log out                                                            |

Recommendation score: 60 points if the outfit's occasion matches, plus up to 40 for the share of its items tagged for the weather (`summer`, `winter`, `waterproof`). Every query is scoped to the logged-in user.

## API

All routes except login require `Authorization: Bearer <token>`.

| Method          | Path                            |
| --------------- | ------------------------------- |
| POST            | /api/auth/login, /logout        |
| GET             | /api/auth/me                    |
| GET/POST        | /api/items                      |
| GET/PUT/DELETE  | /api/items/:id                  |
| GET/POST        | /api/outfits                    |
| GET/PUT/DELETE  | /api/outfits/:id                |
| GET             | /api/recommendations            |
| POST            | /api/recommendations/generate   |
| DELETE          | /api/recommendations/:id        |
| GET             | /api/categories, /tags, /occasions |

## Database

Tables: `app_user`, `category` (self-referencing), `tag`, `occasion`, `clothing_item`, `item_tag`, `outfit`, `outfit_item`, `recommendation`. Primary keys on `app_user`, `clothing_item`, `outfit` and `recommendation` auto-generate. A data dump is in `server/db/woran_dump.sql`.

## Team

Development (CSE 412 - Group 18): Simon Schmidt, Isaiah Reeves, Rithvik Uppala, Rujun Li

Figma prototype (CSE 463 - Group 7): Simon Schmidt, Manisha Chakraborty, Therese Fagre, Skylar Rogers, Will Cai, Rayan Lekeme