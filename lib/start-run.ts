import { askConfirm } from "@/components/ConfirmDialog";
import { RUN_KEY, type Run } from "./run";
import { writeStored } from "./sync";

/** Notun test run save kore; user na chaile false */
export async function startRun(run: Run): Promise<boolean> {
  if (run.items.length === 0) return false;
  try {
    if (localStorage.getItem(RUN_KEY) && !(await askConfirm("This will replace your current test run and its results. Continue?", { action: "Replace" }))) {
      return false;
    }
    writeStored(RUN_KEY, JSON.stringify(run));
    return true;
  } catch {
    await askConfirm("Could not save the test run in this browser.", { action: "OK", hideCancel: true });
    return false;
  }
}
