// woran API: one Express file with in-memory data.
// Later: swap the arrays in seed.js for Postgres queries (e.g. with `pg`).
import express from 'express';
import cors from 'cors';
import authRouter from './auth.js';
import { items, events, outfits, wearLogs, listings } from './seed.js';

const PORT = process.env.PORT || 4000;
const SIX_MONTHS = 182 * 24 * 60 * 60 * 1000;

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRouter);
app.use('/images', express.static(new URL('../public/images', import.meta.url).pathname));

const byId = (id) => items.find((i) => i.id === Number(id));
const expand = (ids) => ids.map(byId).filter(Boolean);
const isStale = (i) => !i.lastWornAt || Date.now() - Date.parse(i.lastWornAt) > SIX_MONTHS;
const nextId = (rows) => rows.length + 1;

// ---- closet ----
app.get('/api/items', (req, res) => {
  res.json(items.filter((i) => i.status === 'active')); // includes not-owned wishlist pieces
});

app.post('/api/items/:id/acquire', (req, res) => {
  const item = byId(req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  item.owned = true; // bought or borrowed
  res.json(item);
});

// ---- today ----
app.get('/api/today', (req, res) => {
  // Least-recently-worn casual pieces first, zipped into top/bottom/shoes outfits.
  const pool = items
    .filter((i) => i.status === 'active' && i.owned && i.occasion === 'casual' && !isStale(i))
    .sort((a, b) => a.lastWornAt.localeCompare(b.lastWornAt));
  const pick = (cat) => pool.filter((i) => i.category === cat);
  const [tops, bottoms, shoes] = [pick('top'), pick('bottom'), pick('shoes')];
  const n = Math.min(tops.length, bottoms.length, shoes.length);
  const suggestions = Array.from({ length: n }, (_, k) => [tops[k], bottoms[k], shoes[k]]);
  res.json({ weather: '52°F, cloudy', schedule: 'Class + work shift', suggestions }); // weather is stubbed
});

app.post('/api/wear', (req, res) => {
  const { itemIds } = req.body ?? {};
  if (!Array.isArray(itemIds) || itemIds.length === 0) return res.status(400).json({ error: 'itemIds required' });
  const wornAt = new Date().toISOString();
  expand(itemIds).forEach((i) => (i.lastWornAt = wornAt));
  const log = { id: nextId(wearLogs), itemIds, wornAt };
  wearLogs.push(log);
  res.status(201).json({ ...log, items: expand(itemIds) });
});

// ---- saved outfits ----
app.get('/api/outfits', (req, res) => {
  res.json([...outfits].reverse().map((o) => ({ ...o, items: expand(o.itemIds) })));
});

app.post('/api/outfits', (req, res) => {
  const { name, itemIds } = req.body ?? {};
  if (!name?.trim() || !Array.isArray(itemIds)) return res.status(400).json({ error: 'name and itemIds required' });
  const outfit = { id: nextId(outfits), name: name.trim(), itemIds, createdAt: new Date().toISOString() };
  outfits.push(outfit);
  res.status(201).json(outfit);
});

// ---- clear out + sell ----
app.get('/api/clear-out', (req, res) => {
  res.json(items.filter((i) => i.status === 'active' && i.owned && isStale(i)));
});

app.post('/api/clear-out', (req, res) => {
  // body: { decisions: { [itemId]: 'keep' | 'sell' | 'donate' } }
  const { decisions = {} } = req.body ?? {};
  for (const [id, action] of Object.entries(decisions)) {
    const item = byId(id);
    if (!item) continue;
    if (action === 'keep') item.lastWornAt = new Date().toISOString(); // reset the clock
    if (action === 'sell') item.status = 'to_sell';
    if (action === 'donate') item.status = 'donate';
  }
  res.json({ ok: true });
});

app.get('/api/sell', (req, res) => {
  res.json({
    toSell: items.filter((i) => i.status === 'to_sell'),
    listings: listings.map((l) => ({ ...l, item: byId(l.itemId) })),
    donate: items.filter((i) => i.status === 'donate'),
  });
});

app.post('/api/listings', (req, res) => {
  const { itemId, title, size, condition, price } = req.body ?? {};
  const item = byId(itemId);
  if (!item || !title?.trim() || !(Number(price) > 0)) {
    return res.status(400).json({ error: 'itemId, title and a positive price required' });
  }
  item.status = 'listed';
  const listing = { id: nextId(listings), itemId: item.id, title: title.trim(), size, condition, price: Number(price), createdAt: new Date().toISOString() };
  listings.push(listing);
  res.status(201).json(listing);
});

// ---- event plans ----
const withItems = (e) => ({ ...e, items: expand(e.itemIds) });

app.get('/api/events', (req, res) => res.json(events.map(withItems)));

app.get('/api/events/:id', (req, res) => {
  const event = events.find((e) => e.id === Number(req.params.id));
  if (!event) return res.status(404).json({ error: 'Event not found' });
  res.json(withItems(event));
});

app.put('/api/events/:id', (req, res) => {
  // body: { itemIds, status } — first itemId is the statement piece
  const event = events.find((e) => e.id === Number(req.params.id));
  if (!event) return res.status(404).json({ error: 'Event not found' });
  const { itemIds = event.itemIds, status = event.status } = req.body ?? {};
  if (status === 'ready' && expand(itemIds).some((i) => !i.owned)) {
    return res.status(400).json({ error: 'Every piece must be owned or borrowed first' });
  }
  Object.assign(event, { itemIds, status });
  res.json(withItems(event));
});

app.listen(PORT, '0.0.0.0', () => console.log(`woran API on http://0.0.0.0:${PORT}`));
