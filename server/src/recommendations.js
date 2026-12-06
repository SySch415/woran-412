import { Router } from 'express';
import pool from './db.js';
import { requireAuth } from './auth.js';

const router = Router();
router.use(requireAuth);

const bad = (msg, status = 400) => Object.assign(new Error(msg), { status });

router.get('/', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT r.recommendation_id AS id, r.weather_context AS "weatherContext",
            r.compatibility_score::float AS score, o.outfit_id AS "outfitId", o.name AS "outfitName",
            oc.name AS occasion,
            COALESCE(json_agg(json_build_object('id', ci.item_id, 'name', ci.name,
                     'image', ci.image_url, 'slot', oi.slot) ORDER BY oi.item_id)
                     FILTER (WHERE ci.item_id IS NOT NULL), '[]') AS items
     FROM recommendation r
     JOIN outfit o ON o.outfit_id = r.outfit_id
     JOIN occasion oc ON oc.occasion_id = r.occasion_id
     LEFT JOIN outfit_item oi ON oi.outfit_id = o.outfit_id
     LEFT JOIN clothing_item ci ON ci.item_id = oi.item_id
     WHERE r.user_id = $1
     GROUP BY r.recommendation_id, o.outfit_id, oc.occasion_id
     ORDER BY r.compatibility_score DESC, r.recommendation_id DESC`, [req.userId]);
  res.json(rows);
});

// Which item tag suits the weather text.
const weatherTag = (w) => {
  w = w.toLowerCase();
  if (/rain|wet|storm|drizzle/.test(w)) return 'waterproof';
  if (/cold|snow|wind|freez|chill/.test(w)) return 'winter';
  if (/hot|sunny|humid|warm/.test(w)) return 'summer';
  return null;
};

// Score = 60 if the outfit's occasion matches + up to 40 for the share of its items tagged for the weather.
router.post('/generate', async (req, res) => {
  const { weatherContext, occasionId } = req.body ?? {};
  if (typeof weatherContext !== 'string' || !weatherContext.trim() || !occasionId) {
    throw bad('weatherContext and occasionId required');
  }
  const weather = weatherContext.trim();
  const tag = weatherTag(weather);

  const { rows } = await pool.query(
    `SELECT o.outfit_id, o.occasion_id, COUNT(oi.item_id)::int AS n,
            COUNT(oi.item_id) FILTER (WHERE EXISTS (
              SELECT 1 FROM item_tag it JOIN tag t ON t.tag_id = it.tag_id
              WHERE it.item_id = oi.item_id AND t.label = $2::text))::int AS hits
     FROM outfit o LEFT JOIN outfit_item oi ON oi.outfit_id = o.outfit_id
     WHERE o.user_id = $1 GROUP BY o.outfit_id`, [req.userId, tag]);

  let created = 0;
  for (const o of rows) {
    const score = (o.occasion_id === Number(occasionId) ? 60 : 0) + (o.n && tag ? (40 * o.hits) / o.n : 0);
    if (score <= 0) continue;
    await pool.query(
      'DELETE FROM recommendation WHERE user_id = $1 AND outfit_id = $2 AND weather_context = $3',
      [req.userId, o.outfit_id, weather]);
    await pool.query(
      `INSERT INTO recommendation (user_id, outfit_id, occasion_id, weather_context, compatibility_score)
       VALUES ($1,$2,$3,$4,$5)`, [req.userId, o.outfit_id, occasionId, weather, score.toFixed(2)]);
    created++;
  }
  res.status(201).json({ created });
});

router.delete('/:id', async (req, res) => {
  const r = await pool.query(
    'DELETE FROM recommendation WHERE recommendation_id = $1 AND user_id = $2', [req.params.id, req.userId]);
  if (!r.rowCount) throw bad('Recommendation not found', 404);
  res.json({ ok: true });
});

export default router;