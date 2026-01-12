// Serverless Architecture: PostgreSQL database connection
// Connection pool for serverless functions (Next.js API routes)
import { config } from 'dotenv';
import { Pool } from 'pg';

// Load environment variables (Next.js loads .env.local automatically, but this helps in scripts)
if (typeof window === 'undefined') {
  config({ path: '.env.local' });
}

// Create connection pool
// In serverless environments, connections are reused efficiently
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Only use SSL if DATABASE_URL explicitly requires it (e.g., cloud databases)
  // For local PostgreSQL, SSL is usually not needed
  ssl: process.env.DATABASE_URL?.includes('sslmode=require') || 
       process.env.DATABASE_URL?.includes('ssl=true') ||
       (process.env.NODE_ENV === 'production' && process.env.DATABASE_URL?.includes('amazonaws.com'))
    ? { rejectUnauthorized: false } 
    : false,
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection cannot be established
});

// Handle pool errors
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Export query function for database operations
export async function query(text: string, params?: any[]) {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Executed query', { text, duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('Database query error', { text, error });
    throw error;
  }
}

// Export pool for direct access if needed
export { pool };

// Graceful shutdown
if (typeof process !== 'undefined') {
  process.on('SIGINT', async () => {
    await pool.end();
    process.exit(0);
  });
}
