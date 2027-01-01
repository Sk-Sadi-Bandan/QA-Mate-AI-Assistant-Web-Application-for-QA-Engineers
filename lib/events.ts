/** API password chaile (401) ei event jay */
export const LOCKED_EVENT = "qa-mate:locked";
/** AI request shesh hole (402) */
export const LIMIT_EVENT = "qa-mate:limit";
/** Kono API uttor ashle baki request er sonkha notun kore ane */
export const USAGE_EVENT = "qa-mate:usage";

export function checkLocked(response: Response) {
  if (response.status === 401) return void window.dispatchEvent(new Event(LOCKED_EVENT));
  if (response.status === 402) window.dispatchEvent(new Event(LIMIT_EVENT));
  // data save e AI request lage na
  if (!response.url.includes("/api/store")) window.dispatchEvent(new Event(USAGE_EVENT));
}
