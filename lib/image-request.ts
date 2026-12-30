import { z } from "zod";

export const IMAGE_STYLES = [
  { id: "photo", label: "Dummy photo", prefix: "Realistic photo. " },
  { id: "illustration", label: "Illustration", prefix: "Simple flat illustration. " },
  { id: "mockup", label: "UI mockup", prefix: "Clean low-fidelity wireframe mockup of a user interface, flat grey boxes, front view. " },
] as const;

export const imageRequestSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(3, "Describe the image you need.")
    .max(1500, "Keep the description within 1,500 characters."),
  style: z.enum(["photo", "illustration", "mockup"]),
});
