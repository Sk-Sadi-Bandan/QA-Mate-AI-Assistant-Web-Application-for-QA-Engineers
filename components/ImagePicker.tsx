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
  /** dile box e click kore Ctrl+V er jayga bachai kora jay */
  onSelect?: () => void;
};

export default function ImagePicker({ label, images, max, onChange, onError, acceptsPaste, onSelect }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  async function add(files: File[]) {
    if (files.length === 0) return;
    // ek image er box e notun image ager ta bodle dey
    const kept = max === 1 ? [] : images;
    try {
      if (kept.length + files.length > max) onError(`You can add up to ${max} image(s) here.`);
      else onError("");
      const added = await Promise.all(files.slice(0, max - kept.length).map(toImageInput));
      onChange([...kept, ...added]);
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
        role="group"
        aria-label={`${label} area`}
        tabIndex={onSelect ? 0 : undefined}
        onMouseDown={onSelect}
        onKeyDown={(e) => {
          if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onSelect?.();
          }
        }}
        className={`mt-1 flex min-h-28 flex-wrap items-center gap-3 rounded-lg border-2 border-dashed p-3 ${
          dragging ? "border-indigo-500 bg-indigo-50" : onSelect && acceptsPaste ? "border-indigo-500 bg-indigo-50/50" : onSelect ? "cursor-pointer border-slate-300" : "border-slate-300"
        }`}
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
              or drag and drop{!onSelect && acceptsPaste ? ", or paste with Ctrl+V" : ""}
            </span>
          </div>
        )}
        {onSelect && (
          <p className={`w-full text-xs ${acceptsPaste ? "font-medium text-indigo-700" : "text-slate-400"}`}>
            {acceptsPaste ? "Selected: press Ctrl+V to paste here" : "Click this box, then press Ctrl+V to paste here"}
          </p>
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
