import { z } from "zod";

export const CHAT_KEY = "qa-mate:chat";
export const MAX_QUESTION = 4000;
export const MAX_ANSWER = 8000;
/** AI ke shesh koyta message pathano hoy */
export const CONTEXT_MESSAGES = 11;
/** browser e koyta message save thake */
export const MAX_SAVED = 60;

const messageSchema = z.object({ role: z.enum(["user", "model"]), text: z.string().max(MAX_ANSWER) });

export const chatRequestSchema = z
  .object({ messages: z.array(messageSchema).min(1).max(CONTEXT_MESSAGES) })
  .refine((body) => {
    const last = body.messages.at(-1);
    return !!last && last.role === "user" && last.text.trim().length > 0 && last.text.length <= MAX_QUESTION;
  }, { message: "Write a question of up to 4,000 characters." });

export const chatAiSchema = z.object({ answer: z.string() });

export type ChatMessage = z.infer<typeof messageSchema>;
