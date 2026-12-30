import { ApiError, GoogleGenAI, type GenerateContentParameters } from "@google/genai";

const FALLBACK_MODELS = ["gemini-3.6-flash", "gemini-3.5-flash-lite"];
/** 404 = model nai, 429 = oi model er limit sesh, 5xx = server busy */
const TRY_AGAIN = [404, 429, 500, 502, 503, 504];
const RETRY_DELAY_MS = 2000;
const TOTAL_TIME_MS = 110_000;
const ATTEMPT_TIME_MS = 60_000;

/** Busy hole ekoi model e abar try kore, tarpor onno model e jay. */
export async function generateWithRetry(apiKey: string, params: Omit<GenerateContentParameters, "model">) {
  const ai = new GoogleGenAI({ apiKey, apiVersion: "v1beta" });
  const main = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  // main model duibar, baki gulo ekbar kore
  const plan = [main, main, ...FALLBACK_MODELS.filter((model) => model !== main)];
  const deadline = Date.now() + TOTAL_TIME_MS;
  const skipped = new Set<string>();
  let lastError: unknown;

  for (const [index, model] of plan.entries()) {
    const timeLeft = deadline - Date.now();
    if (skipped.has(model)) continue;
    if (timeLeft < 5000) break;

    try {
      const response = await ai.models.generateContent({
        ...params,
        model,
        config: { ...params.config, httpOptions: { timeout: Math.min(timeLeft, ATTEMPT_TIME_MS) } },
      });
      return { response, model, usedFallback: model !== main };
    } catch (error) {
      const timedOut = error instanceof Error && /abort|timeout/i.test(`${error.name} ${error.message}`);
      const status = error instanceof ApiError ? error.status : undefined;
      if (!timedOut && !(status && TRY_AGAIN.includes(status))) throw error;

      lastError = error;
      console.warn(`${model} failed (${status ?? "timeout"}), attempt ${index + 1}/${plan.length}`);
      // limit sesh ba model na thakle ekoi model e abar try kore lav nai
      if (timedOut || status === 404 || status === 429) skipped.add(model);
      else if (plan[index + 1] === model) await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
  throw lastError;
}
