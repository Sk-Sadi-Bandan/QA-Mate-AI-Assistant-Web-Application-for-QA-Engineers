/** API password chaile (401) ei event jay */
export const LOCKED_EVENT = "qa-mate:locked";

export function checkLocked(response: Response) {
  if (response.status === 401) window.dispatchEvent(new Event(LOCKED_EVENT));
}
