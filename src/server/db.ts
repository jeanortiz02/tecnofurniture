import { Pool } from "pg";

let pool: Pool | undefined;

export const isDatabaseConfigured = () => Boolean(process.env.DATABASE_URL && process.env.BETTER_AUTH_SECRET);

/** Exige verificar el certificado del servidor, también con «sslmode=require» (el de Neon por defecto). */
export const connectionString = (url: string) => url.replace(/sslmode=(require|prefer|verify-ca)\b/, "sslmode=verify-full");

/** Una sola conexión compartida. Sirve para Neon o cualquier Postgres. */
export function getPool() {
  if (!process.env.DATABASE_URL) throw new Error("Falta DATABASE_URL en .env.local");
  pool ??= new Pool({
    connectionString: connectionString(process.env.DATABASE_URL),
    max: Number(process.env.DATABASE_POOL_MAX ?? 5),
  });
  return pool;
}
