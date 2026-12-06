import { Router } from 'express';
import pool from './db.js';
import { requireAuth } from './auth.js';

const router = Router();
const list = (sql) => async (req, res) => res.json((await pool.query(sql)).rows);

router.get('/categories', requireAuth, list(
  'SELECT category_id AS id, name, parent_category_id AS "parentId" FROM category ORDER BY category_id'));
router.get('/tags', requireAuth, list('SELECT tag_id AS id, label FROM tag ORDER BY tag_id'));
router.get('/occasions', requireAuth, list(
  'SELECT occasion_id AS id, name, formality_level AS "formalityLevel" FROM occasion ORDER BY occasion_id'));

export default router;