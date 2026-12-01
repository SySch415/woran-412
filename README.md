# woran

iPhone app built from `woran.fig`: Expo (React Native, JavaScript) frontend and Express backend.
Data lives in memory and resets when the server restarts. Postgres comes later.

```
server/   Express API, port 4000
  src/seed.js     fake data (each array = a future table)
  src/index.js    all routes
  public/images/  garment photos exported from the .fig
mobile/   Expo app (expo-router)
  src/app/        screens; folder = tab (today, closet, plans, sell)
  src/api.js      fetch helper, finds the API automatically
  src/ui.js       colors + shared components
```

## Run it on a Mac (iOS Simulator)

One-time setup: install Xcode from the App Store, open it once, and add an iOS
Simulator under Xcode → Settings → Components. You also need Node 20 or newer.

Do **not** copy `node_modules` from another machine; run `npm install` on the Mac.

Terminal 1, the API:

```sh
cd server
npm install
npm start          # → woran API on http://0.0.0.0:4000
```

Terminal 2, the app:

```sh
cd mobile
npm install
npx expo start     # then press  i  to open the iOS Simulator
npx expo start --ios # this runs the iphone simulator immediately (only on MacOS!!)

```

The first launch installs Expo Go in the simulator. If macOS asks whether `node`
may accept incoming connections, click Allow.

If the app shows "Can't reach the API", check that terminal 1 is running. You can
also point the app at the API by hand: `EXPO_PUBLIC_API_URL=http://localhost:4000 npx expo start`.

## What's stubbed

- Weather and schedule on Today ("52°F, cloudy", "Class + work shift").
- Buy/Borrow just marks the item as owned.
- The Figma's five Plans screens (timeline, pick, build, try-on, saved) are one screen: `plans/[id].js`.

## API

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
