import { Router } from 'express';
import pool from './db.js';
import { requireAuth } from './auth.js';

const router = Router();
router.use(requireAuth);

const bad = (msg, status = 400) => Object.assign(new Error(msg), { status });

const SLOT = `CASE lower(COALESCE(p.name, c.name))
  WHEN 'tops' THEN 'top' WHEN 'bottoms' THEN 'bottom' WHEN 'accessories' THEN 'accessory'
  ELSE lower(COALESCE(p.name, c.name)) END`;

const OUTFIT_SQL = `
  SELECT o.outfit_id AS id, o.name, to_char(o.created_at, 'YYYY-MM-DD') AS "createdAt",
         oc.occasion_id AS "occasionId", oc.name AS occasion, oc.formality_level AS "formalityLevel",
         COALESCE(json_agg(json_build_object('id', ci.item_id, 'name', ci.name,
                  'image', ci.image_url, 'slot', oi.slot) ORDER BY oi.item_id)
                  FILTER (WHERE ci.item_id IS NOT NULL), '[]') AS items
  FROM outfit o
  JOIN occasion oc ON oc.occasion_id = o.occasion_id
  LEFT JOIN outfit_item oi ON oi.outfit_id = o.outfit_id
  LEFT JOIN clothing_item ci ON ci.item_id = oi.item_id
  WHERE o.user_id = $1 `;
const GROUP = ' GROUP BY o.outfit_id, oc.occasion_id ORDER BY o.created_at DESC, o.outfit_id DESC';

const getOutfits = (userId, extra = '', params = []) =>
  pool.query(OUTFIT_SQL + extra + GROUP, [userId, ...params]).then((r) => r.rows);

async function tx(work) {
  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    const out = await work(db);
    await db.query('COMMIT');
    return out;
  } catch (e) {
    await db.query('ROLLBACK');
    throw e;
  } finally {
    db.release();
  }
}

function cleanIds(value) {
  if (!Array.isArray(value)) throw bad('itemIds must be an array');
  const ids = [...new Set(value.map(Number))];
  if (ids.some((n) => !Number.isInteger(n) || n < 1)) throw bad('Invalid itemIds');
  return ids;
}

// Replace the outfit's items. Only the user's own items are accepted; slot comes from the category.
async function setItems(db, outfitId, userId, ids) {
  await db.query('DELETE FROM outfit_item WHERE outfit_id = $1', [outfitId]);
  if (!ids.length) return;
  const { rowCount } = await db.query(
    `INSERT INTO outfit_item (outfit_id, item_id, slot)
     SELECT $1, ci.item_id, ${SLOT}
     FROM clothing_item ci
     JOIN category c ON c.category_id = ci.category_id
     LEFT JOIN category p ON p.category_id = c.parent_category_id
     WHERE ci.owner_id = $2 AND ci.item_id = ANY($3::int[])`,
    [outfitId, userId, ids]);
  if (rowCount !== ids.length) throw bad('One or more items were not found');
}

router.get('/', async (req, res) => res.json(await getOutfits(req.userId)));

router.get('/:id', async (req, res) => {
  const [outfit] = await getOutfits(req.userId, 'AND o.outfit_id = $2', [req.params.id]);
  if (!outfit) throw bad('Outfit not found', 404);
  res.json(outfit);
});

router.post('/', async (req, res) => {
  const { name, occasionId, itemIds = [] } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) throw bad('Invalid name');
  if (!occasionId) throw bad('occasionId required');
  const ids = cleanIds(itemIds);
  const id = await tx(async (db) => {
    const { rows } = await db.query(
      'INSERT INTO outfit (user_id, name, occasion_id, created_at) VALUES ($1,$2,$3,CURRENT_DATE) RETURNING outfit_id',
      [req.userId, name.trim(), occasionId]);
    await setItems(db, rows[0].outfit_id, req.userId, ids);
    return rows[0].outfit_id;
  });
  res.status(201).json((await getOutfits(req.userId, 'AND o.outfit_id = $2', [id]))[0]);
});

router.put('/:id', async (req, res) => {
  const { name, occasionId, itemIds } = req.body ?? {};
  await tx(async (db) => {
    const r = await db.query(
      `UPDATE outfit SET name = COALESCE($3, name), occasion_id = COALESCE($4, occasion_id)
       WHERE outfit_id = $1 AND user_id = $2`,
      [req.params.id, req.userId, name?.trim() || null, occasionId ?? null]);
    if (!r.rowCount) throw bad('Outfit not found', 404);
    if (itemIds !== undefined) await setItems(db, req.params.id, req.userId, cleanIds(itemIds));
  });
  res.json((await getOutfits(req.userId, 'AND o.outfit_id = $2', [req.params.id]))[0]);
});

router.delete('/:id', async (req, res) => {
  const r = await pool.query('DELETE FROM outfit WHERE outfit_id = $1 AND user_id = $2', [req.params.id, req.userId]);
  if (!r.rowCount) throw bad('Outfit not found', 404);
  res.json({ ok: true });
});

export default router;