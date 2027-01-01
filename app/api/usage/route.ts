import { fail } from "@/lib/ai-api";
import { limitEnabled, readUsage } from "@/lib/billing";
import { safeMessage } from "@/lib/db";

// password chara ei route bondho (proxy.ts)
export const dynamic = "force-dynamic";

export async function GET() {
  if (!limitEnabled()) return Response.json({ enabled: false });
  try {
    return Response.json({ enabled: true, ...(await readUsage()) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Usage read failed:", safeMessage(error));
    return fail("Could not reach the database. Please try again.", 502);
  }
}
