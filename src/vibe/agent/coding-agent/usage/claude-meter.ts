/** Each Claude account's quota meter, fed by the account's own runs. */
import "server-only";

import { MAIN_CLAUDE_ACCOUNT } from "../../ai-stream/providers/native-agent/claude/accounts";
import { saveQuotaSnapshot } from "../../ai-stream/providers/native-agent/runtime/journal";
import { stateDir } from "../../ai-stream/providers/native-agent/runtime/paths";
import { QuotaProvider } from "./schema";
import { parseClaudeUsage, snapshotTime } from "./snapshots";

/** Journal key of an account's snapshot. The main account keeps the provider's key. */
export function claudeQuotaKey(account: string): string {
  return account === MAIN_CLAUDE_ACCOUNT
    ? QuotaProvider.CLAUDE_CODE
    : `${QuotaProvider.CLAUDE_CODE}:${account}`;
}

/**
 * Claude reports its windows in the stream of every run. Saving them keeps the
 * meters current while agents work, so the next launch sees what this one used.
 */
export function recordClaudeQuota(account: string, line: string): void {
  if (!line.includes('"rate_limit_event"')) {
    return;
  }
  const snapshot = parseClaudeUsage(line, Date.now() / 1000);
  // An event about one window must not hide the known weekly usage.
  if (!snapshot?.rate_limits?.seven_day) {
    return;
  }
  try {
    saveQuotaSnapshot(
      stateDir(),
      claudeQuotaKey(account),
      snapshotTime(snapshot),
      JSON.stringify(snapshot),
    );
  } catch {
    // The run matters more than its meter. The next event or probe updates it.
  }
}
