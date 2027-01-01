import { neon } from "@neondatabase/serverless";

/** Neon database. Sudhu server e chole, DATABASE_URL browser e jay na. */
export const dbConfigured = () => !!process.env.DATABASE_URL?.trim();

let ready: Promise<unknown> | undefined;

async function database() {
  const sql = neon(process.env.DATABASE_URL!.trim());
  // table na thakle nijei banay, alada kore kichu chalate hoy na
  ready ??= sql`CREATE TABLE IF NOT EXISTS app_data (
    key text PRIMARY KEY,
    value text NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`.catch((error) => {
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
