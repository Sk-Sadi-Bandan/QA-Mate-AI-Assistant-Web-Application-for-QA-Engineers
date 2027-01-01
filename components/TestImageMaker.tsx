"use client";

import { useEffect, useRef, useState } from "react";
import {
  FORMATS,
  MAX_BYTES,
  MAX_SIDE,
  drawCanvas,
  encodeCanvas,
  padToSize,
  type Format,
} from "@/lib/test-image";

const UNITS = { Bytes: 1, KB: 1024, MB: 1024 * 1024 };
type Unit = keyof typeof UNITS;
type Made = { name: string; size: number; url: string; preview: boolean };

const formatBytes = (bytes: number) => `${bytes.toLocaleString("en-US")} bytes`;

type Props = {
  photo: string;
  /** AI Image Generator er shesh chobi */
  aiImage: string;
  onUsePhoto: () => void;
  onRemovePhoto: () => void;
};

export default function TestImageMaker({ photo, aiImage, onUsePhoto, onRemovePhoto }: Props) {
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [format, setFormat] = useState<Format>("png");
  const [size, setSize] = useState("");
  const [unit, setUnit] = useState<Unit>("MB");
  const [boundary, setBoundary] = useState(false);
  const [showLabel, setShowLabel] = useState(true);
  const [files, setFiles] = useState<Made[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const sizeInput = useRef<HTMLInputElement>(null);

  // background bodlale purono file gulo ar thik na
  useEffect(() => {
    setFiles([]);
    setError("");
  }, [photo]);

  // Purono file er memory chere dewa
  useEffect(() => () => files.forEach((file) => URL.revokeObjectURL(file.url)), [files]);

  const made = (name: string, data: BlobPart, type: string, preview = true): Made => {
    const blob = new Blob([data], { type });
    return { name, size: blob.size, url: URL.createObjectURL(blob), preview };
  };

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setFiles([]);
    setLoading(true);
    try {
      const target = size ? Math.round(Number(size) * UNITS[unit]) : 0;
      if (target && (target < 1 || target > MAX_BYTES)) throw new Error("The file size must be 50 MB or less.");
      if (boundary && !target) throw new Error("Enter the upload limit as the file size.");

      // limit er 1 byte kom, thik limit, ar 1 byte beshi
      const targets = boundary ? [target - 1, target, target + 1] : [target];
      const suffixes = boundary ? ["below-limit", "at-limit", "above-limit"] : [""];
      // AI chobir upor kono lekha boshbe na
      const label = showLabel && !photo ? `${width} x ${height} ${FORMATS[format].label}` : "";
      const base = await encodeCanvas(await drawCanvas(width, height, label, photo), format);

      setFiles(
        targets.map((bytes, i) => {
          const data = bytes ? padToSize(base, format, bytes) : base;
          const name = ["test", `${width}x${height}`, suffixes[i] || (bytes && `${data.length}-bytes`)]
            .filter(Boolean)
            .join("-");
          return made(`${name}.${format}`, data, FORMATS[format].mime);
        }),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function createInvalidFiles() {
    setError("");
    setFiles([
      made("empty-file.png", "", "image/png", false),
      made("text-renamed-to-image.jpg", "This is a text file, not an image.", "image/jpeg", false),
    ]);
  }

  return (
    <div className="space-y-4">
      <form onSubmit={create} className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 md:p-6">
        <div className="flex flex-wrap gap-4 text-sm font-medium">
          <label>
            Width (px)
            <input type="number" className="field mt-1 w-28" required min={1} max={MAX_SIDE} value={width || ""} onChange={(e) => setWidth(Number(e.target.value))} />
          </label>
          <label>
            Height (px)
            <input type="number" className="field mt-1 w-28" required min={1} max={MAX_SIDE} value={height || ""} onChange={(e) => setHeight(Number(e.target.value))} />
          </label>
          <label>
            Format
            <select className="field mt-1 w-28" value={format} onChange={(e) => setFormat(e.target.value as Format)}>
              {Object.entries(FORMATS).map(([id, item]) => <option key={id} value={id}>{item.label}</option>)}
            </select>
          </label>
          <label>
            {boundary ? "Upload limit" : "Exact file size"}{" "}
            <span className={`font-normal ${boundary ? "text-red-600" : "text-slate-400"}`}>{boundary ? "(required)" : "(optional)"}</span>
            <span className="mt-1 flex gap-2">
              <input
                ref={sizeInput}
                type="number"
                className={`field w-32 ${boundary && !size ? "border-red-400!" : ""}`}
                required={boundary}
                min={0}
                step="any"
                value={size}
                onChange={(e) => {
                  setSize(e.target.value);
                  setError("");
                }}
                placeholder="e.g. 5"
              />
              <select aria-label="Size unit" className="field w-24" value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
                {Object.keys(UNITS).map((u) => <option key={u}>{u}</option>)}
              </select>
            </span>
          </label>
        </div>

        <div className="space-y-2 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={boundary}
              onChange={(e) => {
                setBoundary(e.target.checked);
                setError("");
                // limit lekha na thakle oi box e niye jay
                if (e.target.checked && !size) sizeInput.current?.focus();
              }}
            />
            Make a boundary set for this size (1 byte below, exact, 1 byte above)
          </label>
          {boundary && !size && <p className="text-xs text-red-600">Type the upload limit above, for example 5 MB.</p>}
          {photo ? (
            <div className="flex max-w-xl items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3">
              <img src={photo} alt="AI image used as background" className="size-14 shrink-0 rounded-lg border border-white object-cover shadow-sm" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-indigo-900">AI image background</p>
                <p className="text-xs text-slate-500">The whole picture will fit in your test images, with no text on it.</p>
              </div>
              <button type="button" className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50" onClick={onRemovePhoto}>
                Remove
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={showLabel} onChange={(e) => setShowLabel(e.target.checked)} />
                Write the dimensions on the image
              </label>
              {aiImage && (
                <button type="button" className="button" onClick={onUsePhoto}>Use AI image</button>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs text-slate-400">1 KB = 1,024 bytes. Files are created in your browser and are not uploaded.</p>
          <button type="button" className="button ml-auto" onClick={createInvalidFiles}>Make invalid files</button>
          <button className="button-primary" disabled={loading}>{loading ? "Creating..." : "Create Image"}</button>
        </div>
      </form>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      {files.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {files.map((file) => (
            <li key={file.url} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 text-sm">
              <div className="flex h-56 items-center justify-center overflow-hidden rounded-lg bg-slate-100 p-2">
                {file.preview ? (
                  <a href={file.url} target="_blank" rel="noreferrer" title="Open full size" className="flex h-full w-full items-center justify-center">
                    <img src={file.url} alt={file.name} className="max-h-full max-w-full object-contain" />
                  </a>
                ) : (
                  <p className="text-center text-slate-500">No preview. This file is invalid on purpose.</p>
                )}
              </div>
              <div>
                <p className="break-all font-medium">{file.name}</p>
                <p className="text-slate-500">{formatBytes(file.size)}</p>
              </div>
              <a className="button mt-auto text-center" href={file.url} download={file.name}>Download</a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
