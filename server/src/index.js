import express from 'express';
import cors from 'cors';
import authRouter from './auth.js';
import itemsRouter from './items.js';
import outfitsRouter from './outfits.js';
import recommendationsRouter from './recommendations.js';
import lookupsRouter from './lookups.js';

const PORT = process.env.PORT || 4000;
const app = express();

app.use(cors());
app.use(express.json());
app.use('/images', express.static(new URL('../public/images', import.meta.url).pathname));

app.use('/api/auth', authRouter);
app.use('/api/items', itemsRouter);
app.use('/api/outfits', outfitsRouter);
app.use('/api/recommendations', recommendationsRouter);
app.use('/api', lookupsRouter);

app.use((req, res) => res.status(404).json({ error: `No route: ${req.method} ${req.path}` }));

app.use((err, req, res, next) => {
  if (err.status) return res.status(err.status).json({ error: err.message });
  if (['23503', '23514', '22001', '22003', '22P02'].includes(err.code)) {
    return res.status(400).json({ error: 'Invalid data' });
  }
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

app.listen(PORT, '0.0.0.0', () => console.log(`woran API on http://0.0.0.0:${PORT}`));