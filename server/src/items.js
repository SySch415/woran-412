
import { Router } from 'express';
import pool from './db.js';
import { requireAuth } from './auth.js';

const router = Router();

router.use(requireAuth);

const categoryNames = new Map([
  ['general', 'General'],
  ['top', 'Tops'],
  ['tops', 'Tops'],
  ['bottom', 'Bottoms'],
  ['bottoms', 'Bottoms'],
  ['shoes', 'Shoes'],
  ['outerwear', 'Outerwear'],
  ['accessory', 'Accessories'],
  ['accessories', 'Accessories'],
]);

const itemSelect = `
  SELECT i.*, c.name AS category_name,
         CASE lower(COALESCE(p.name, c.name))
           WHEN 'tops' THEN 'top'
           WHEN 'bottoms' THEN 'bottom'
           WHEN 'accessories' THEN 'accessory'
           WHEN 'dresses' THEN 'dress'
           ELSE lower(COALESCE(p.name, c.name))
         END AS category,
         COALESCE(t.ids, ARRAY[]::integer[]) AS tag_ids,
         COALESCE(t.labels, ARRAY[]::varchar[]) AS tags
  FROM clothing_item i
  JOIN category c ON c.category_id = i.category_id
  LEFT JOIN category p
    ON p.category_id = c.parent_category_id
  LEFT JOIN LATERAL (
    SELECT array_agg(it.tag_id ORDER BY it.tag_id) AS ids,
           array_agg(tag.label ORDER BY it.tag_id) AS labels
    FROM item_tag it
    JOIN tag ON tag.tag_id = it.tag_id
    WHERE it.item_id = i.item_id
  ) t ON true
`;

function toItem(row) {
  return {
    id: row.item_id,
    name: row.name,
    category: row.category,
    categoryId: row.category_id,
    categoryName: row.category_name,
    material: row.material,
    brand: row.brand,
    size: row.size,
    image: row.image_url,
    imageUrl: row.image_url,
    price: row.price === null ? null : Number(row.price),
    dateAdded: row.date_added,
    tags: row.tags,
    tagIds: row.tag_ids,
    owned: true,
    status: 'active',
    lastWornAt: null,
    occasion: row.tags.includes('formal')
      ? 'formal'
      : row.tags.includes('casual')
        ? 'casual'
        : null,
  };
}

class InputError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function positiveId(value, field = 'id') {
  if (
    (typeof value !== 'number' && typeof value !== 'string') ||
    !/^\d+$/.test(String(value)) ||
    !Number.isSafeInteger(Number(value)) ||
    Number(value) < 1 ||
    Number(value) > 2147483647
  ) {
    throw new InputError(`${field} must be a positive integer`);
  }

  return Number(value);
}

function cleanText(value, field, max, required = false) {
  if (value === null && !required) return null;

  if (
    typeof value !== 'string' ||
    value.trim().length > max ||
    (required && !value.trim())
  ) {
    throw new InputError(`Invalid ${field}`);
  }

  return value.trim() || null;
}

function cleanPrice(value) {
  if (value === null) return null;

  if (
    (typeof value !== 'number' && typeof value !== 'string') ||
    !/^\d+(\.\d{1,2})?$/.test(String(value)) ||
    Number(value) > 99999999.99
  ) {
    throw new InputError('Invalid price');
  }

  return Number(value);
}

function cleanDate(value) {
  if (value === null) return null;

  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    throw new InputError('dateAdded must be YYYY-MM-DD');
  }

  const date = new Date(`${value}T00:00:00Z`);

  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value ||
    value.startsWith('0000')
  ) {
    throw new InputError('Invalid date');
  }

  return value;
}

const has = (obj, key) =>
  Object.prototype.hasOwnProperty.call(obj, key);

function bodyObject(req) {
  if (
    !req.body ||
    typeof req.body !== 'object' ||
    Array.isArray(req.body)
  ) {
    throw new InputError('A JSON object is required');
  }

  return req.body;
}

async function categoryId(db, body) {
  if (has(body, 'categoryId')) {
    const id = positiveId(body.categoryId, 'categoryId');

    const { rows } = await db.query(
      'SELECT category_id FROM category WHERE category_id = $1',
      [id]
    );

    if (!rows.length) {
      throw new InputError('Unknown categoryId');
    }

    return id;
  }

  if (has(body, 'category')) {
    const name = cleanText(body.category, 'category', 100, true);

    const { rows } = await db.query(
      'SELECT category_id FROM category WHERE lower(name) = lower($1)',
      [categoryNames.get(name.toLowerCase()) ?? name]
    );

    if (!rows.length) {
      throw new InputError('Unknown category');
    }

    return rows[0].category_id;
  }

  throw new InputError('categoryId or category is required');
}

async function fields(db, body, creating) {
  const result = {};

  if (creating || has(body, 'name')) {
    result.name = cleanText(body.name, 'name', 100, true);
  }

  if (
    creating ||
    has(body, 'categoryId') ||
    has(body, 'category')
  ) {
    result.category_id = await categoryId(db, body);
  }

  for (const [key, max] of [
    ['material', 100],
    ['brand', 100],
    ['size', 50],
  ]) {
    if (has(body, key)) {
      result[key] = cleanText(body[key], key, max);
    }
  }

  if (has(body, 'imageUrl') || has(body, 'image')) {
    result.image_url = cleanText(
      has(body, 'imageUrl') ? body.imageUrl : body.image,
      'imageUrl',
      500
    );
  }

  if (has(body, 'price')) {
    result.price = cleanPrice(body.price);
  }

  if (has(body, 'dateAdded')) {
    result.date_added = cleanDate(body.dateAdded);
  }

  return result;
}

async function replaceTags(db, id, value) {
  if (!Array.isArray(value)) {
    throw new InputError('tagIds must be an array');
  }

  const ids = [
    ...new Set(value.map(v => positiveId(v, 'tagId')))
  ];

  const { rows } = await db.query(
    'SELECT tag_id FROM tag WHERE tag_id = ANY($1::integer[])',
    [ids]
  );

  if (rows.length !== ids.length) {
    throw new InputError('Unknown tagId');
  }

  await db.query(
    'DELETE FROM item_tag WHERE item_id = $1',
    [id]
  );

  if (ids.length) {
    await db.query(
      `INSERT INTO item_tag (item_id, tag_id)
       SELECT $1, unnest($2::integer[])`,
      [id, ids]
    );
  }
}

async function transaction(work) {
  const db = await pool.connect();

  try {
    await db.query('BEGIN');

    const result = await work(db);

    await db.query('COMMIT');

    return result;
  } catch (error) {
    await db.query('ROLLBACK');
    throw error;
  } finally {
    db.release();
  }
}

async function getItem(db, owner, id) {
  const { rows } = await db.query(
    `${itemSelect}
     WHERE i.owner_id = $1 AND i.item_id = $2`,
    [owner, id]
  );

  if (!rows.length) {
    throw new InputError('Item not found', 404);
  }

  return toItem(rows[0]);
}

// Get all clothing items
router.get('/', async (req, res) => {
  const values = [req.userId];
  const conditions = ['i.owner_id = $1'];

  const bind = value => {
    values.push(value);
    return `$${values.length}`;
  };

  if (req.query.search !== undefined) {
    const term = cleanText(req.query.search, 'search', 100);

    if (term) {
      conditions.push(
        `strpos(
          lower(concat_ws(' ', i.name, i.brand, i.material, i.size)),
          lower(${bind(term)})
        ) > 0`
      );
    }
  }

  if (req.query.categoryId !== undefined) {
    const ref = bind(
      positiveId(req.query.categoryId, 'categoryId')
    );

    conditions.push(
      `(c.category_id = ${ref}
        OR c.parent_category_id = ${ref})`
    );
  }

  if (req.query.category !== undefined) {
    const name = cleanText(
      req.query.category,
      'category',
      100,
      true
    );

    const ref = bind(
      categoryNames.get(name.toLowerCase()) ?? name
    );

    conditions.push(
      `(lower(c.name) = lower(${ref})
        OR lower(p.name) = lower(${ref}))`
    );
  }

  if (req.query.tagId !== undefined) {
    conditions.push(
      `${bind(positiveId(req.query.tagId, 'tagId'))}
       = ANY(t.ids)`
    );
  }

  const { rows } = await pool.query(
    `${itemSelect}
     WHERE ${conditions.join(' AND ')}
     ORDER BY i.item_id`,
    values
  );

  res.json(rows.map(toItem));
});

// Get a single clothing item
router.get('/:id', async (req, res) => {
  const item = await getItem(
    pool,
    req.userId,
    positiveId(req.params.id)
  );

  res.json(item);
});

// Add a clothing item
router.post('/', async (req, res) => {
  const body = bodyObject(req);

  const item = await transaction(async db => {
    const data = await fields(db, body, true);

    const columns = ['owner_id', ...Object.keys(data)];
    const values = [req.userId, ...Object.values(data)];

    const placeholders = values.map(
      (_, index) => `$${index + 1}`
    );

    if (!has(data, 'date_added')) {
      columns.push('date_added');
      placeholders.push('CURRENT_DATE');
    }

    const { rows } = await db.query(
      `INSERT INTO clothing_item (${columns.join(', ')})
       VALUES (${placeholders.join(', ')})
       RETURNING item_id`,
      values
    );

    const id = rows[0].item_id;

    if (has(body, 'tagIds')) {
      await replaceTags(db, id, body.tagIds);
    }

    return getItem(db, req.userId, id);
  });

  res.status(201).json(item);
});

// Update a clothing item
router.put('/:id', async (req, res) => {
  const id = positiveId(req.params.id);
  const body = bodyObject(req);

  const item = await transaction(async db => {
    const { rows } = await db.query(
      `SELECT item_id FROM clothing_item
       WHERE owner_id = $1 AND item_id = $2
       FOR UPDATE`,
      [req.userId, id]
    );

    if (!rows.length) {
      throw new InputError('Item not found', 404);
    }

    const data = await fields(db, body, false);
    const keys = Object.keys(data);

    if (!keys.length && !has(body, 'tagIds')) {
      throw new InputError('No supported fields to update');
    }

    if (keys.length) {
      const assignments = keys.map(
        (key, index) => `${key} = $${index + 3}`
      );

      await db.query(
        `UPDATE clothing_item
         SET ${assignments.join(', ')}
         WHERE owner_id = $1 AND item_id = $2`,
        [req.userId, id, ...Object.values(data)]
      );
    }

    if (has(body, 'tagIds')) {
      await replaceTags(db, id, body.tagIds);
    }

    return getItem(db, req.userId, id);
  });

  res.json(item);
});

// Delete a clothing item
router.delete('/:id', async (req, res) => {
  const { rowCount } = await pool.query(
    `DELETE FROM clothing_item
     WHERE owner_id = $1 AND item_id = $2`,
    [req.userId, positiveId(req.params.id)]
  );

  if (!rowCount) {
    throw new InputError('Item not found', 404);
  }

  res.json({ ok: true });
});

// Legacy acquire route
// Existing database items are already owned by the user.
router.post('/:id/acquire', async (req, res) => {
  const item = await getItem(
    pool,
    req.userId,
    positiveId(req.params.id)
  );

  res.json(item);
});

// Error handling
router.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof InputError) {
    return res.status(error.status).json({
      error: error.message,
    });
  }

  if (
    [
      '23503',
      '23514',
      '22001',
      '22003',
      '22007',
      '22P02',
    ].includes(error.code)
  ) {
    return res.status(400).json({
      error: 'Invalid item data',
    });
  }

  console.error('Closet API error:', error);

  res.status(500).json({
    error: 'Database operation failed',
  });
});

export default router;
