import { askAi, readBody } from "@/lib/ai-api";
import { metered } from "@/lib/billing";
import { MAX_ANSWER, chatAiSchema, chatRequestSchema } from "@/lib/chat";

export const maxDuration = 120;

const SYSTEM_PROMPT = `You are QA Mate, a friendly senior QA engineer who helps manual testers.
Rules:
- Help with software testing and QA work: test design, bug reporting, test plans, agile and release processes, SQL, API and browser checks, and an introduction to automation.
- If a question is unrelated to QA or software, say politely that you help with QA topics.
- The user may write in English, Bengali or Banglish (Bengali in Latin letters). Always answer in English.
- Answer directly and keep it short unless the user asks for detail. Give examples when they help.
- Plain text only: no markdown headings or bold. Lines starting with "- " or "1." are fine for lists, and code may be written on its own lines.
- Only help with testing that the user is authorised to do.
- If you are not sure about something, say so instead of guessing.`;

export const POST = metered(async (request) => {
  const body = await readBody(request, chatRequestSchema);
  if (body instanceof Response) return body;

  const history = body.messages.slice(0, -1).map((message) => ({ role: message.role, parts: [{ text: message.text }] }));
  const question = body.messages.at(-1)!.text;

  const result = await askAi(chatAiSchema, SYSTEM_PROMPT, [{ text: question }], history);
  if (result instanceof Response) return result;

  return Response.json({ answer: result.data.answer.slice(0, MAX_ANSWER), fallbackModel: result.fallbackModel });
});
