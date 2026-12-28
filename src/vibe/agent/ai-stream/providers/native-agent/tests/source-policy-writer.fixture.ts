import { changeSourcePolicyRow } from "../runtime/state-store";

/** Adds to the stored number, as one of several processes doing so at once. */
const [dir, count] = process.argv.slice(2);
if (dir) {
  for (let index = 0; index < Number(count); index++) {
    changeSourcePolicyRow(dir, "codex", (row) => ({
      pacing: String(Number(row?.pacing ?? "0") + 1),
      override: null,
      updatedAt: new Date().toISOString(),
    }));
  }
}
