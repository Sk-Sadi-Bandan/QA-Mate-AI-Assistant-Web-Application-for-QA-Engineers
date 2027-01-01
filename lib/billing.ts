/** Server only: free limit, kena request ar payment er hisab */
import { database, dbConfigured, safeMessage } from "@/lib/db";
import { AI_ROUTES, type UsageModule } from "@/lib/usage-modules";

const whole = (value: string | undefined, fallback: number, min: number) => {
  const number = Number(value?.trim() || fallback);
  return Number.isInteger(number) && number >= min ? number : fallback;
};

export const settings = () => ({
  freeLimit: whole(process.env.FREE_REQUESTS_PER_DAY, 2, 0),
  // SSLCommerz 10 taka-r niche payment ney na
  price: whole(process.env.PACK_PRICE_BDT, 10, 10),
  packRequests: whole(process.env.PACK_REQUESTS, 4, 1),
});

/** Database na thakle hisab rakha jay na, tai limit o nai */
export const limitEnabled = dbConfigured;

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

export type Ticket = { source: "free"; day: string } | { source: "paid" };

/** Ekta request er jayga ney. Kichu baki na thakle null. */
async function take(): Promise<Ticket | null> {
  const sql = await database();
  const { freeLimit } = settings();
  const day = today();
  if (freeLimit > 0) {
    // ek query tei check ar barano, tai eksathe onek request asleo limit par hoy na
    const free = await sql`INSERT INTO usage_days (day, used) VALUES (${day}, 1)
      ON CONFLICT (day) DO UPDATE SET used = usage_days.used + 1 WHERE usage_days.used < ${freeLimit}
      RETURNING used`;
    if (free.length) return { source: "free", day };
  }
  const paid = await sql`UPDATE app_credits SET balance = balance - 1 WHERE id = 1 AND balance > 0 RETURNING balance`;
  return paid.length ? { source: "paid" } : null;
}

/** AI uttor dite na parle request ferot */
async function giveBack(ticket: Ticket) {
  try {
    const sql = await database();
    if (ticket.source === "free") await sql`UPDATE usage_days SET used = used - 1 WHERE day = ${ticket.day} AND used > 0`;
    else await sql`UPDATE app_credits SET balance = balance + 1 WHERE id = 1`;
  } catch (error) {
    console.error("Could not return a request to the balance:", safeMessage(error));
  }
}

/** Safol request ta kon module er, seta likhe rakhe (hisab fail holeo uttor jabe) */
async function record(request: Request) {
  const module = AI_ROUTES[new URL(request.url).pathname];
  if (!module) return;
  try {
    const sql = await database();
    await sql`INSERT INTO usage_modules (day, module, used) VALUES (${today()}, ${module}, 1)
      ON CONFLICT (day, module) DO UPDATE SET used = usage_modules.used + 1`;
  } catch (error) {
    console.error("Could not record the module usage:", safeMessage(error));
  }
}

/** AI route er upor boshe: limit check kore, fail hole count kore na */
export function metered(handler: (request: Request) => Promise<Response>) {
  return async (request: Request) => {
    if (!limitEnabled()) return handler(request);

    let ticket: Ticket | null;
    try {
      ticket = await take();
    } catch (error) {
      console.error("Usage check failed:", safeMessage(error));
      return Response.json({ error: "Could not check the usage limit. Please try again shortly." }, { status: 503 });
    }
    if (!ticket) {
      return Response.json(
        { error: "You have used all your AI requests. Buy more on the Billing page, or try again tomorrow." },
        { status: 402 },
      );
    }

    try {
      const response = await handler(request);
      if (response.ok) await record(request);
      else await giveBack(ticket);
      return response;
    } catch (error) {
      await giveBack(ticket);
      throw error;
    }
  };
}

export type Payment = { tranId: string; amount: number; requests: number; status: string; createdAt: string };

export async function readUsage() {
  const sql = await database();
  const [used, credits, payments, modules] = await Promise.all([
    sql`SELECT used FROM usage_days WHERE day = ${today()}`,
    sql`SELECT balance FROM app_credits WHERE id = 1`,
    sql`SELECT tran_id, amount, requests, status, floor(extract(epoch FROM created_at))::bigint::text AS seconds
      FROM payments ORDER BY created_at DESC LIMIT 10`,
    sql`SELECT module, sum(used)::int AS total, sum(CASE WHEN day = ${today()} THEN used ELSE 0 END)::int AS today
      FROM usage_modules GROUP BY module`,
  ]);
  return {
    ...settings(),
    freeLeft: Math.max(0, settings().freeLimit - Number(used[0]?.used ?? 0)),
    paidLeft: Number(credits[0]?.balance ?? 0),
    modules: Object.fromEntries(
      modules.map((row) => [row.module as string, { total: Number(row.total), today: Number(row.today) }]),
    ) as Partial<Record<UsageModule, { total: number; today: number }>>,
    payments: payments.map(
      (row): Payment => ({
        tranId: row.tran_id,
        amount: Number(row.amount),
        requests: Number(row.requests),
        status: row.status,
        createdAt: new Date(Number(row.seconds) * 1000).toISOString(),
      }),
    ),
  };
}

export async function createPayment(tranId: string, amount: number, requests: number) {
  const sql = await database();
  await sql`INSERT INTO payments (tran_id, amount, requests) VALUES (${tranId}, ${amount}, ${requests})`;
}

export async function findPayment(tranId: string) {
  const sql = await database();
  const [row] = await sql`SELECT amount, status FROM payments WHERE tran_id = ${tranId}`;
  return row ? { amount: Number(row.amount), status: row.status as string } : null;
}

/** Ek statement e PAID kora ar request jog kora; duibar ashleo ekbar e jog hoy */
export async function completePayment(tranId: string, valId: string) {
  const sql = await database();
  await sql`WITH paid AS (
      UPDATE payments SET status = 'PAID', val_id = ${valId} WHERE tran_id = ${tranId} AND status <> 'PAID'
      RETURNING requests
    )
    INSERT INTO app_credits (id, balance) SELECT 1, requests FROM paid
    ON CONFLICT (id) DO UPDATE SET balance = app_credits.balance + EXCLUDED.balance`;
}

/** Sudhu PENDING payment er status bodlay, PAID kokhono na */
export async function closePayment(tranId: string, status: "FAILED" | "CANCELLED" | "ON HOLD") {
  const sql = await database();
  await sql`UPDATE payments SET status = ${status} WHERE tran_id = ${tranId} AND status = 'PENDING'`;
}
