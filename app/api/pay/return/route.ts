import { closePayment } from "@/lib/billing";
import { safeMessage } from "@/lib/db";
import { verifyPayment } from "@/lib/sslcommerz";

// SSLCommerz theke customer ekhane fire ashe, tai password lage na; taka server theke verify hoy
export async function POST(request: Request) {
  const result = new URL(request.url).searchParams.get("result");
  const form = await request.formData().catch(() => null);
  const tranId = String(form?.get("tran_id") ?? "").slice(0, 100);
  const valId = String(form?.get("val_id") ?? "").slice(0, 100);
  let outcome = "failed";

  try {
    if (result === "success") {
      outcome = await verifyPayment(tranId, valId);
    } else {
      outcome = result === "cancel" ? "cancelled" : "failed";
      await closePayment(tranId, result === "cancel" ? "CANCELLED" : "FAILED");
    }
  } catch (error) {
    console.error("Payment check failed:", safeMessage(error));
    outcome = "unverified";
  }

  // 303: browser GET diye Billing page e jay
  return new Response(null, { status: 303, headers: { Location: `/billing?payment=${outcome}` } });
}
