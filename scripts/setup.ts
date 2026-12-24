/* Crea las tablas y, si no existe ninguno, el primer supervisor.  Uso: npm run db:setup */
import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import { Pool } from "pg";
import { DEFAULT_USER, LOCAL_DOMAIN } from "../src/features/auth/login-name.ts";
import { authOptions } from "../src/features/auth/options.ts";
import { initialState, type WorkshopState } from "../src/features/workshop/state.ts";
import { connectionString } from "../src/server/db.ts";
import { lockWorkshop, readState, writeChanges } from "../src/server/repository.ts";
import { schema } from "../src/server/schema.ts";

if (!process.env.DATABASE_URL || !process.env.BETTER_AUTH_SECRET) {
  console.error("Completa DATABASE_URL y BETTER_AUTH_SECRET en .env.local");
  process.exit(1);
}

const pool = new Pool({ connectionString: connectionString(process.env.DATABASE_URL), max: 1 });
const options = authOptions(pool);

/** La primera vez llena las tablas: con lo que hubiera en el registro antiguo, o con los datos iniciales. */
async function moveData() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await lockWorkshop(client);
    const { rows: done } = await client.query("SELECT 1 FROM counters LIMIT 1");
    if (done.length === 0) {
      const { rows: old } = await client.query("SELECT to_regclass('workshop_state') AS name");
      const saved = old[0].name ? (await client.query<{ data: WorkshopState }>("SELECT data FROM workshop_state WHERE id = 1")).rows[0]?.data : undefined;
      const data = saved ?? initialState();
      // Una persona, una asignación: se descartan las viejas de órdenes terminadas.
      data.assignments = data.assignments.filter((a) => data.orders.some((o) => o.code === a.code && o.status !== "done"));
      await writeChanges(client, await readState(client), data);
      // El registro antiguo se conserva como copia.
      if (saved) await client.query("ALTER TABLE workshop_state RENAME TO workshop_state_backup");
      console.log(saved ? "Datos movidos a las tablas nuevas." : "Datos iniciales cargados.");
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
const { runMigrations } = await getMigrations(options);
await runMigrations();
await pool.query(schema);
await moveData();
const { rows } = await pool.query(`SELECT 1 FROM "user" WHERE role = 'supervisor' LIMIT 1`);
if (rows.length === 0) {
  // Cuenta por defecto pedida para arrancar. Es la primera que alguien probaría: cámbiala.
  await betterAuth(options).api.createUser({
    body: { name: "Administrador", email: `${DEFAULT_USER}@${LOCAL_DOMAIN}`, password: "admin", role: "supervisor" },
  });
  console.log("Administrador creado. Usuario: admin · Contraseña: admin");
  console.log("IMPORTANTE: entra y cambia la contraseña antes de publicar la app.");
} else {
  console.log("Ya existe un supervisor; no se creó otro.");
}
await pool.end();
if (rows.length > 0) console.log("Ya existe un supervisor.");
