/** Server only: SSLCommerz payment gateway. Store password browser e jay na. */
import { randomBytes } from "node:crypto";
import { closePayment, completePayment, findPayment } from "@/lib/billing";

const credentials = () => ({
  store_id: process.env.SSLCOMMERZ_STORE_ID?.trim() ?? "",
  store_passwd: process.env.SSLCOMMERZ_STORE_PASSWORD?.trim() ?? "",
});

export const payConfigured = () => Object.values(credentials()).every(Boolean);

/** "false" na lekha porjonto sob sandbox (test mode) */
export const sandbox = () => process.env.SSLCOMMERZ_SANDBOX?.trim().toLowerCase() !== "false";

const host = () => (sandbox() ? "https://sandbox.sslcommerz.com" : "https://securepay.sslcommerz.com");

export const newTranId = () => `QAM-${Date.now().toString(36)}-${randomBytes(6).toString("hex")}`.toUpperCase();

/** Payment page er link ane */
export async function startSession(tranId: string, amount: number, requests: number, origin: string) {
  const callback = (result: string) => `${origin}/api/pay/return?result=${result}`;
  // nijer computer e IPN pouchate pare na, tai pathai na
  const local = /\/\/(localhost|127\.0\.0\.1)(:|$)/.test(origin);
  const body = new URLSearchParams({
    ...credentials(),
    tran_id: tranId,
    total_amount: String(amount),
    currency: "BDT",
    success_url: callback("success"),
    fail_url: callback("fail"),
    cancel_url: callback("cancel"),
    ...(local ? {} : { ipn_url: `${origin}/api/pay/ipn` }),
    product_name: `${requests} AI requests`,
    product_category: "Software",
    product_profile: "non-physical-goods",
    shipping_method: "NO",
    num_of_item: "1",
    // app e alada user account nai, tai shadharon tottho
    cus_name: "QA Mate User",
    cus_email: "user@example.com",
    cus_add1: "Dhaka",
    cus_city: "Dhaka",
    cus_postcode: "1000",
    cus_country: "Bangladesh",
    cus_phone: "01700000000",
  });

  const response = await fetch(`${host()}/gwprocess/v4/api.php`, { method: "POST", body, signal: AbortSignal.timeout(20_000) });
  const data = await response.json().catch(() => null);
  const url: unknown = data?.GatewayPageURL;
  if (data?.status !== "SUCCESS" || typeof url !== "string" || !url.startsWith("http")) {
    throw new Error(`SSLCommerz refused the session: ${data?.failedreason ?? response.status}`);
  }
  return url;
}

/**
 * Browser ba IPN ja pathay ta bishwas kora hoy na: SSLCommerz ke sorasori jiggesh kore,
 * transaction ar taka mille tobei request jog hoy.
 */
export async function verifyPayment(tranId: string, valId: string): Promise<"success" | "held" | "failed"> {
  const payment = await findPayment(tranId);
  if (!payment || !valId) return "failed";
  if (payment.status === "PAID") return "success";

  const query = new URLSearchParams({ val_id: valId, ...credentials(), format: "json" });
  const response = await fetch(`${host()}/validator/api/validationserverAPI.php?${query}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  const data = await response.json().catch(() => null);

  const valid =
    (data?.status === "VALID" || data?.status === "VALIDATED") &&
    data.tran_id === tranId &&
    (data.currency_type || data.currency) === "BDT" &&
    Number(data.currency_amount || data.amount) === payment.amount;
  if (!valid) return "failed";

  // SSLCommerz jhukipurno bolle request jog kora hoy na
  if (String(data.risk_level) === "1") {
    await closePayment(tranId, "ON HOLD");
    return "held";
  }
  await completePayment(tranId, valId);
  return "success";
}
