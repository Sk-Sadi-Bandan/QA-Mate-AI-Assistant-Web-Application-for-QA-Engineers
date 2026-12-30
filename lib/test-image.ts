/**
 * Test image banay ar file size thik byte e ane.
 * Image ta jate khole, tai faka data format er nijer "comment/extra" ongshe rakha hoy.
 */
export const FORMATS = {
  png: { label: "PNG", mime: "image/png" },
  jpg: { label: "JPG", mime: "image/jpeg" },
  webp: { label: "WEBP", mime: "image/webp" },
  bmp: { label: "BMP", mime: "image/bmp" },
} as const;

export type Format = keyof typeof FORMATS;
type Bytes = Uint8Array<ArrayBuffer>;

export const MAX_SIDE = 6000;
export const MAX_BYTES = 50 * 1024 * 1024;

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function join(parts: Uint8Array[]): Bytes {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

/** PNG: IEND er age ekta private chunk */
function padPng(file: Bytes, extra: number): Bytes {
  if (extra < 12) return join([file, new Uint8Array(extra)]);
  const chunk = new Uint8Array(extra);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, extra - 12);
  chunk.set([0x70, 0x61, 0x44, 0x64], 4); // "paDd"
  view.setUint32(extra - 4, crc32(chunk.subarray(4, extra - 4)));
  const end = file.length - 12;
  return join([file.subarray(0, end), chunk, file.subarray(end)]);
}

/** JPG: header er pore comment segment */
function padJpg(file: Bytes, extra: number): Bytes {
  if (extra < 4) return join([file, new Uint8Array(extra)]);
  const hasApp0 = file[2] === 0xff && file[3] === 0xe0;
  const at = hasApp0 ? 4 + ((file[4] << 8) | file[5]) : 2;

  const segments: Uint8Array[] = [];
  let left = extra;
  while (left > 0) {
    let size = Math.min(left, 65537);
    if (left - size > 0 && left - size < 4) size -= 4; // sesh segment e kompokkhe 4 byte lage
    const segment = new Uint8Array(size);
    segment.set([0xff, 0xfe, (size - 2) >> 8, (size - 2) & 0xff]);
    segments.push(segment);
    left -= size;
  }
  return join([file.subarray(0, at), ...segments, file.subarray(at)]);
}

/** WEBP: "JUNK" chunk. RIFF jor sonkhar hoy, tai bijor hole sheshe 1 byte */
function padWebp(file: Bytes, extra: number): Bytes {
  const inside = extra - (extra % 2);
  if (inside < 8) return join([file, new Uint8Array(extra)]);
  const chunk = new Uint8Array(inside);
  chunk.set([0x4a, 0x55, 0x4e, 0x4b]); // "JUNK"
  new DataView(chunk.buffer).setUint32(4, inside - 8, true);
  const out = join([file, chunk, new Uint8Array(extra - inside)]);
  new DataView(out.buffer).setUint32(4, file.length - 8 + inside, true);
  return out;
}

function padBmp(file: Bytes, extra: number): Bytes {
  const out = join([file, new Uint8Array(extra)]);
  new DataView(out.buffer).setUint32(2, out.length, true);
  return out;
}

const PADDERS = { png: padPng, jpg: padJpg, webp: padWebp, bmp: padBmp };

export function padToSize(file: Bytes, format: Format, target: number): Bytes {
  if (target < file.length) {
    throw new Error(
      `This image is already ${file.length.toLocaleString("en-US")} bytes. Use a smaller width and height or a larger file size.`,
    );
  }
  return target === file.length ? file : PADDERS[format](file, target - file.length);
}

/** Canvas BMP banate pare na, tai nijei 24-bit BMP */
function encodeBmp(canvas: HTMLCanvasElement): Bytes {
  const { width, height } = canvas;
  const pixels = canvas.getContext("2d")!.getImageData(0, 0, width, height).data;
  const row = Math.ceil((width * 3) / 4) * 4;
  const out = new Uint8Array(54 + row * height);
  const view = new DataView(out.buffer);
  out.set([0x42, 0x4d]);
  view.setUint32(2, out.length, true);
  view.setUint32(10, 54, true);
  view.setUint32(14, 40, true);
  view.setInt32(18, width, true);
  view.setInt32(22, height, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  view.setUint32(34, row * height, true);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const from = (y * width + x) * 4;
      const to = 54 + (height - 1 - y) * row + x * 3;
      out[to] = pixels[from + 2];
      out[to + 1] = pixels[from + 1];
      out[to + 2] = pixels[from];
    }
  }
  return out;
}

export async function encodeCanvas(canvas: HTMLCanvasElement, format: Format): Promise<Bytes> {
  if (format === "bmp") return encodeBmp(canvas);
  const { mime, label } = FORMATS[format];
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, 0.9));
  if (!blob || blob.type !== mime) throw new Error(`Your browser cannot create ${label} files. Use Chrome.`);
  return new Uint8Array(await blob.arrayBuffer());
}

export async function drawCanvas(width: number, height: number, label: string, photo?: string) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  context.fillStyle = photo ? "#ffffff" : "#e0e7ff";
  context.fillRect(0, 0, width, height);

  if (photo) {
    const image = new Image();
    image.src = photo;
    await image.decode();
    // puro chobi dekhate fit kora hoy, faka jayga shada thake
    const scale = Math.min(width / image.width, height / image.height);
    const w = image.width * scale;
    const h = image.height * scale;
    context.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
  }

  if (label) {
    const size = Math.max(8, Math.min(width / (label.length * 0.6), height / 4, 64));
    context.font = `bold ${size}px sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "#3730a3";
    context.fillText(label, width / 2, height / 2);
  }
  return canvas;
}
