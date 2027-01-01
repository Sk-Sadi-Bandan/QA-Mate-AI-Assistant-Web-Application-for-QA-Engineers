import { neon } from "@neondatabase/serverless";

/** Neon database. Sudhu server e chole, DATABASE_URL browser e jay na. */
export const dbConfigured = () => !!process.env.DATABASE_URL?.trim();

const TABLES = [
  `CREATE TABLE IF NOT EXISTS app_data (
    key text PRIMARY KEY,
    value text NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  // free request koyta use hoyeche, din onujayi
  `CREATE TABLE IF NOT EXISTS usage_days (day text PRIMARY KEY, used integer NOT NULL)`,
  // kon module koita request niyeche, din onujayi
  `CREATE TABLE IF NOT EXISTS usage_modules (day text NOT NULL, module text NOT NULL, used integer NOT NULL, PRIMARY KEY (day, module))`,
  // taka diye kena request er balance (puro app er ekta)
  `CREATE TABLE IF NOT EXISTS app_credits (id integer PRIMARY KEY, balance integer NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS payments (
    tran_id text PRIMARY KEY,
    amount integer NOT NULL,
    requests integer NOT NULL,
    status text NOT NULL DEFAULT 'PENDING',
    val_id text,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
];

let ready: Promise<unknown> | undefined;

export async function database() {
  const sql = neon(process.env.DATABASE_URL!.trim());
  // table na thakle nijei banay, alada kore kichu chalate hoy na
  ready ??= (async () => {
    for (const table of TABLES) await sql.query(table);
  })().catch((error) => {
    ready = undefined;
    throw error;
  });
  await ready;
  return sql;
}

export async function readData(): Promise<Record<string, string>> {
  const sql = await database();
  const rows = await sql`SELECT key, value FROM app_data`;
  return Object.fromEntries(rows.map((row) => [row.key as string, row.value as string]));
}

export async function writeData(key: string, value: string) {
  const sql = await database();
  await sql`INSERT INTO app_data (key, value) VALUES (${key}, ${value})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
}

/** log e jeno database password na jay */
export const safeMessage = (error: unknown) =>
  String(error instanceof Error ? error.message : error).replace(/postgres(ql)?:\/\/\S+/gi, "[connection string]");
