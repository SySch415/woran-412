import pg from 'pg';

const pool = new pg.Pool(
  process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : {},
);
pool.on('error', (e) => console.error('pg pool error', e));
export default pool;