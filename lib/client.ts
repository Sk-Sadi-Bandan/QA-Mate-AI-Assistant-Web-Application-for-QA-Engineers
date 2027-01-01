"use client";

import { useEffect, useState } from "react";
import { checkLocked } from "./events";
import { writeStored } from "./sync";

export { LOCKED_EVENT, checkLocked } from "./events";

export async function postJson(url: string, body: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  // bhul password er 401 e kichu korar nai
  if (url !== "/api/access") checkLocked(response);
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error ?? "Server error. Please try again.");
  return data;
}

export function saveFile(data: Blob, name: string) {
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Server theke file baniye download kore */
export async function downloadFrom(url: string, body: unknown, name: string) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  checkLocked(response);
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.error ?? "Server error. Please try again.");
  }
  saveFile(await response.blob(), name);
}

/** Page refresh dileo jate result na haray */
export function useStored<T>(key: string) {
  const [value, setValue] = useState<T | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      setValue(JSON.parse(localStorage.getItem(key) ?? "null"));
    } catch {}
    setLoaded(true);
  }, [key]);

  useEffect(() => {
    if (!loaded) return;
    try {
      writeStored(key, value === null ? null : JSON.stringify(value));
    } catch {}
  }, [key, value, loaded]);

  return [value, setValue] as const;
}
