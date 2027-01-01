import { fail, readBody } from "@/lib/ai-api";
import { saveSchema } from "@/lib/data-keys";
import { dbConfigured, readData, safeMessage, writeData } from "@/lib/db";

// password chara ei route bondho (proxy.ts)
export const dynamic = "force-dynamic";

const UNREACHABLE = "Could not reach the database. Check DATABASE_URL (details are in the terminal).";

export async function GET() {
  if (!dbConfigured()) return Response.json({ configured: false });
  try {
    return Response.json({ configured: true, data: await readData() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Database read failed:", safeMessage(error));
    return fail(UNREACHABLE, 502);
  }
}

export async function PUT(request: Request) {
  const body = await readBody(request, saveSchema);
  if (body instanceof Response) return body;
  if (!dbConfigured()) return fail("The database is not set up.", 503);
  try {
    await writeData(body.key, body.value);
    return Response.json({ saved: true });
  } catch (error) {
    console.error("Database write failed:", safeMessage(error));
    return fail(UNREACHABLE, 502);
  }
}
