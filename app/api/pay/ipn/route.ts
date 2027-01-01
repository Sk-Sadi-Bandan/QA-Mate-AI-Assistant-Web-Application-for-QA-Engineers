import { safeMessage } from "@/lib/db";
import { verifyPayment } from "@/lib/sslcommerz";

// SSLCommerz er server ekhane janay (browser bondho korleo). Verify na kore kichu bishwas kora hoy na.
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const status = String(form?.get("status") ?? "");
  if (status !== "VALID" && status !== "VALIDATED") return Response.json({ received: true });

  try {
    await verifyPayment(String(form?.get("tran_id") ?? "").slice(0, 100), String(form?.get("val_id") ?? "").slice(0, 100));
    return Response.json({ received: true });
  } catch (error) {
    console.error("IPN check failed:", safeMessage(error));
    return Response.json({ received: false }, { status: 502 });
  }
}
