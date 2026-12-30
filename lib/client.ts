"use client";

import { useEffect, useState } from "react";

/** API password chaile (401) ei event jay */
export const LOCKED_EVENT = "qa-mate:locked";

export function checkLocked(response: Response) {
  if (response.status === 401) window.dispatchEvent(new Event(LOCKED_EVENT));
}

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
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value, loaded]);

  return [value, setValue] as const;
}
