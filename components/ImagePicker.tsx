"use client";

import { useEffect, useRef, useState } from "react";
import { toImageInput } from "@/lib/image";
import type { ImageInput } from "@/lib/report";

type Props = {
  label: string;
  images: ImageInput[];
  max: number;
  onChange: (images: ImageInput[]) => void;
  onError: (message: string) => void;
  /** Ctrl+V ei picker e jabe kina */
  acceptsPaste?: boolean;
};

export default function ImagePicker({ label, images, max, onChange, onError, acceptsPaste }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  async function add(files: File[]) {
    if (files.length === 0) return;
    try {
      if (images.length + files.length > max) onError(`You can add up to ${max} image(s) here.`);
      else onError("");
      const added = await Promise.all(files.slice(0, max - images.length).map(toImageInput));
      onChange([...images, ...added]);
    } catch (e) {
      onError((e as Error).message);
    }
  }

  useEffect(() => {
    if (!acceptsPaste) return;
    function onPaste(event: ClipboardEvent) {
      const files = [...(event.clipboardData?.files ?? [])].filter((file) => file.type.startsWith("image/"));
      if (files.length === 0) return;
      event.preventDefault();
      add(files);
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

  return (
    <div className="text-sm">
      <p className="font-medium">{label}</p>
      <div
        className={`mt-1 flex min-h-28 flex-wrap items-center gap-3 rounded-lg border-2 border-dashed p-3 ${dragging ? "border-indigo-500 bg-indigo-50" : "border-slate-300"}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          add([...e.dataTransfer.files]);
        }}
      >
        {images.map((image, index) => (
          <figure key={index} className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`data:${image.mimeType};base64,${image.data}`}
              alt={`${label} ${index + 1}`}
              className="h-24 max-w-48 rounded border border-slate-200 object-contain"
            />
            <button
              type="button"
              aria-label={`Remove ${label} ${index + 1}`}
              className="absolute -right-2 -top-2 size-6 rounded-full bg-slate-800 text-xs text-white hover:bg-red-600"
              onClick={() => onChange(images.filter((_, i) => i !== index))}
            >
              ✕
            </button>
          </figure>
        ))}
        {images.length < max && (
          <div className="flex flex-col items-start gap-1">
            <button type="button" className="button" onClick={() => input.current?.click()}>
              Choose image
            </button>
            <span className="text-xs text-slate-400">
              or drag and drop{acceptsPaste ? ", or paste with Ctrl+V" : ""}
            </span>
          </div>
        )}
        <input
          ref={input}
          type="file"
          accept="image/*"
          multiple={max > 1}
          aria-label={label}
          className="hidden"
          onChange={(e) => {
            add([...(e.target.files ?? [])]);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
