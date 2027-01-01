import { ApiError, type Content, type Part } from "@google/genai";
import { z } from "zod";
import { generateWithRetry } from "@/lib/gemini";

export const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Request check kore; bhul hole Response ferot dey */
export async function readBody<T>(request: Request, schema: z.ZodType<T>): Promise<T | Response> {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return fail("Invalid request.", 415);
  }
  const body = schema.safeParse(await request.json().catch(() => null));
  return body.success ? body.data : fail(body.error.issues[0].message, 400);
}

/** Gemini ke call kore schema onujayi uttor ane */
export async function askAi<T>(schema: z.ZodType<T>, systemInstruction: string, parts: Part[], history: Content[] = []) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return fail("GEMINI_API_KEY is missing. Add it to .env.local and restart the server.", 500);
  }

  try {
    const { response, model, usedFallback } = await generateWithRetry(apiKey, {
      contents: [...history, { role: "user", parts }],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseJsonSchema: z.toJSONSchema(schema),
      },
    });
    return {
      data: schema.parse(JSON.parse(response.text ?? "")),
      fallbackModel: usedFallback ? model : null,
    };
  } catch (error) {
    console.error("AI request failed:", error);
    if (error instanceof ApiError) {
      if (error.status === 429) return fail("The Gemini free limit has been reached. Please try again later.", 429);
      if ([400, 401, 403].includes(error.status)) {
        return fail("Gemini rejected the request. Check your API key and model name (details are in the terminal).", 502);
      }
      if (error.status === 404) return fail("Model not found. Check GEMINI_MODEL.", 502);
      if (error.status >= 500) return fail("Gemini is busy right now. Please try again shortly.", 503);
    }
    return fail("Could not get a result. Please try again (details are in the terminal).", 502);
  }
}
