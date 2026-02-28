import { Pool } from 'pg';
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export default { query: (t: string, p?: any[]) => pool.query(t, p), pool };
