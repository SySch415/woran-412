import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import pool from './db.js';

const sessions = new Map(); // token -> userId (resets when the server restarts)

/** Use on any route that needs a logged-in user. Sets req.userId. */
export function requireAuth(req, res, next) {
  const token = req.get('authorization')?.replace('Bearer ', '');
  const userId = sessions.get(token);
  if (!userId) return res.status(401).json({ error: 'Please log in' });
  req.userId = userId;
  req.token = token;
  next();
}

const router = Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const { rows } = await pool.query(
    'SELECT user_id AS id, name, email, location FROM app_user WHERE email = $1 AND password = $2',
    [email, password],
  );
  if (!rows[0]) return res.status(401).json({ error: 'Invalid email or password' });
  const token = randomUUID();
  sessions.set(token, rows[0].id);
  res.json({ token, user: rows[0] });
});

router.get('/me', requireAuth, async (req, res) => {
  const { rows } = await pool.query(
    'SELECT user_id AS id, name, email, location FROM app_user WHERE user_id = $1',
    [req.userId],
  );
  res.json(rows[0]);
});

router.post('/logout', requireAuth, (req, res) => {
  sessions.delete(req.token);
  res.json({ ok: true });
});

export default router;