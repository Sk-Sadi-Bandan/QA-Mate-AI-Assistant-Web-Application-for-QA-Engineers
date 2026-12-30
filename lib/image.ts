"use client";

import type { ImageInput } from "@/lib/report";

const MAX_SIDE = 2000;

/** Upload er age browser ei screenshot choto kore JPEG banay */
export async function toImageInput(file: File): Promise<ImageInput> {
  if (!file.type.startsWith("image/")) throw new Error("Only image files are supported.");
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("This image could not be read. Use a PNG or JPG screenshot.");
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return { mimeType: "image/jpeg", data: canvas.toDataURL("image/jpeg", 0.9).split(",")[1] };
}
