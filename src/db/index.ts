import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
  __arenaNextJsPostgresqlDb?: ReturnType<typeof drizzle>;
};

function getPool(): Pool {
  const existing = globalForDb.__arenaNextJsPostgresqlPool;
  if (existing) return existing;

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
  }

  const isLocal = /127\.0\.0\.1|localhost/.test(databaseUrl);
  const max = Number.parseInt(process.env.DB_POOL_MAX ?? "5", 10);
  const created = new Pool({
    connectionString: databaseUrl,
    max: Number.isFinite(max) && max > 0 ? max : 5,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 10_000,
    ...(isLocal ? {} : { ssl: { rejectUnauthorized: false } }),
  });
  globalForDb.__arenaNextJsPostgresqlPool = created;
  return created;
}

function getDb(): ReturnType<typeof drizzle> {
  const existing = globalForDb.__arenaNextJsPostgresqlDb;
  if (existing) return existing;

  const created = drizzle(getPool());
  globalForDb.__arenaNextJsPostgresqlDb = created;
  return created;
}

export const pool = new Proxy({} as Pool, {
  get(_target, prop) {
    const instance = getPool();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export const db = new Proxy({} as ReturnType<typeof drizzle>, {
  get(_target, prop) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
