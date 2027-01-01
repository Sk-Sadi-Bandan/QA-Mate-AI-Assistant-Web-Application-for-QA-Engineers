import { fail, readBody } from "@/lib/ai-api";
import { metered } from "@/lib/billing";
import { IMAGE_STYLES, imageRequestSchema } from "@/lib/image-request";

export const maxDuration = 90;

const MODEL = "@cf/black-forest-labs/flux-1-schnell";

export const POST = metered(async (request) => {
  const body = await readBody(request, imageRequestSchema);
  if (body instanceof Response) return body;

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (!accountId || !token) {
    return fail("Cloudflare keys are missing. Add CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN to .env.local and restart the server.", 500);
  }
  if (!/^[0-9a-f]{32}$/i.test(accountId)) {
    return fail("CLOUDFLARE_ACCOUNT_ID looks wrong. It is 32 letters and numbers. Check that it is not swapped with the token.", 500);
  }

  const style = IMAGE_STYLES.find((item) => item.id === body.style)!;

  try {
    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${MODEL}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: style.prefix + body.prompt, steps: 6 }),
      signal: AbortSignal.timeout(75_000),
    });
    const data = await response.json().catch(() => null);
    const image: unknown = data?.result?.image;

    if (!response.ok || typeof image !== "string") {
      console.error("Image generation failed:", response.status, JSON.stringify(data?.errors));
      if (response.status === 401 || response.status === 403) {
        return fail("Cloudflare rejected the keys. Check the API token and the Account ID.", 502);
      }
      if (response.status === 429) return fail("The Cloudflare free daily image limit has been reached. Try again tomorrow.", 429);
      if (response.status === 400) return fail("Cloudflare could not use this description. Try different words.", 400);
      return fail("The image service is busy. Please try again shortly.", 503);
    }

    return Response.json({ image: { mimeType: "image/jpeg", data: image } });
  } catch (error) {
    console.error("Image generation failed:", error);
    return fail("Could not reach the image service. Check your internet connection and try again.", 502);
  }
});
