import { Pool } from 'pg';

declare global {
  // eslint-disable-next-line no-var
  var __opsdeskPgPool: Pool | undefined;
}

export function getPgPool(): Pool {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not configured on the server.');
  }

  if (!global.__opsdeskPgPool) {
    global.__opsdeskPgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl:
        process.env.DATABASE_URL.includes('localhost') ||
        process.env.DATABASE_URL.includes('127.0.0.1')
          ? undefined
          : { rejectUnauthorized: false },
    });
  }

  return global.__opsdeskPgPool;
}