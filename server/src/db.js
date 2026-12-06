import pg from 'pg';

pg.types.setTypeParser(1082, (v) => v); // keep DATE columns as 'YYYY-MM-DD'

const pool = new pg.Pool(
  process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : {},
);
pool.on('error', (e) => console.error('pg pool error', e));
export default pool;