import { askConfirm } from "@/components/ConfirmDialog";
import { archiveRun, currentRun, worthSaving } from "./history";
import { RUN_KEY, type Run } from "./run";
import { writeStored } from "./sync";

/** Notun test run save kore; user na chaile false */
export async function startRun(run: Run): Promise<boolean> {
  if (run.items.length === 0) return false;
  try {
    const current = currentRun();
    const message = worthSaving(current)
      ? "Your current test run will be saved to History and replaced. Continue?"
      : "This will replace your current test run. Continue?";
    if (current && !(await askConfirm(message, { action: "Replace" }))) return false;
    if (!archiveRun(current)) throw new Error("History is full");
    writeStored(RUN_KEY, JSON.stringify(run));
    return true;
  } catch {
    await askConfirm("Could not save the test run in this browser.", { action: "OK", hideCancel: true });
    return false;
  }
}
