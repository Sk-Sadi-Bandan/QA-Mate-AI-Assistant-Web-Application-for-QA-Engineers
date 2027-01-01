import { fail } from "@/lib/ai-api";
import { closePayment, createPayment, limitEnabled, settings } from "@/lib/billing";
import { safeMessage } from "@/lib/db";
import { newTranId, payConfigured, startSession } from "@/lib/sslcommerz";

// password chara ei route bondho (proxy.ts)
export async function POST(request: Request) {
  // onno site theke form diye payment soro kora jabe na
  if (!request.headers.get("content-type")?.includes("application/json")) return fail("Invalid request.", 415);
  if (!limitEnabled()) return fail("Payment needs the database. Add DATABASE_URL first.", 503);
  if (!payConfigured()) {
    return fail("Payment is not set up. Add SSLCOMMERZ_STORE_ID and SSLCOMMERZ_STORE_PASSWORD, then restart the server.", 503);
  }

  // price server thik kore, browser theke newa hoy na
  const { price, packRequests } = settings();
  const tranId = newTranId();
  const hostName = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const protocol = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.replace(":", "");

  try {
    await createPayment(tranId, price, packRequests);
    const url = await startSession(tranId, price, packRequests, `${protocol}://${hostName}`);
    return Response.json({ url });
  } catch (error) {
    console.error("Could not start the payment:", safeMessage(error));
    await closePayment(tranId, "FAILED").catch(() => {});
    return fail("Could not open the payment page. Check the SSLCommerz store ID and password (details are in the terminal).", 502);
  }
}
