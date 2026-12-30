import type { ImageInput } from "@/lib/report";

/** Ek page theke onno page e data pathanor jonno (refresh dile muche jay) */
type Handoff = {
  bugReport?: { notes: string; images: ImageInput[]; environment?: string };
  testCases?: { requirement: string };
};

const pending: Handoff = {};

export function sendTo<K extends keyof Handoff>(target: K, data: Handoff[K]) {
  pending[target] = data;
}

export function takeFor<K extends keyof Handoff>(target: K): Handoff[K] {
  const data = pending[target];
  delete pending[target];
  return data;
}
