"use client";

import { useState } from "react";
import { postJson } from "@/lib/client";
import { IMAGE_STYLES } from "@/lib/image-request";

type Props = {
  image: string;
  onImage: (dataUrl: string) => void;
  onUse: () => void;
};

export default function ImageGenerator({ image, onImage, onUse }: Props) {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState<(typeof IMAGE_STYLES)[number]["id"]>("photo");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await postJson("/api/image", { prompt, style });
      onImage(`data:${data.image.mimeType};base64,${data.image.data}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function download(type: "jpg" | "png") {
    let url = image;
    if (type === "png") {
      const source = new Image();
      source.src = image;
      await source.decode();
      const canvas = document.createElement("canvas");
      canvas.width = source.width;
      canvas.height = source.height;
      canvas.getContext("2d")!.drawImage(source, 0, 0);
      url = canvas.toDataURL("image/png");
    }
    const link = document.createElement("a");
    link.href = url;
    link.download = `ai-image.${type}`;
    link.click();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={generate} className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 md:p-6">
        <label className="block text-sm font-medium">
          Describe the image (English works best)
          <textarea
            className="field mt-1 min-h-24"
            required
            minLength={3}
            maxLength={1500}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A red water bottle on a white background"
          />
        </label>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <label className="flex items-center gap-2">
            Style
            <select className="field w-44" value={style} onChange={(e) => setStyle(e.target.value as typeof style)}>
              {IMAGE_STYLES.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </label>
          <button className="button-primary ml-auto" disabled={loading}>
            {loading ? "Generating..." : "Generate Image"}
          </button>
        </div>
        <p className="text-xs text-slate-400">
          Images are 1024 x 1024. Text inside AI images is often unreadable. Do not describe real people or confidential screens.
        </p>
      </form>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}
      {loading && (
        <p role="status" className="animate-pulse text-center text-sm text-slate-500">QA Mate is drawing the image...</p>
      )}

      {image && !loading && (
        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="Generated image" className="mx-auto w-full max-w-md rounded-lg" />
          <div className="flex flex-wrap justify-center gap-2">
            <button className="button" onClick={() => download("jpg")}>Download JPG</button>
            <button className="button" onClick={() => download("png")}>Download PNG</button>
            <button className="button" onClick={onUse}>Use in Test Image Maker</button>
          </div>
          <p className="text-center text-xs text-slate-500">This image is also set as the background in Test Image Maker.</p>
        </section>
      )}
    </div>
  );
}
