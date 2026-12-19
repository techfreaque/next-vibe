/**
 * The calling chat turn's own credit holds, for code that runs inside one of
 * its tool calls. A paid tool reads them so the turn's own step hold is never
 * reported as "another request in progress" (prod 2026-12-19: 9 image calls
 * in 5 chats were told "let the reply finish, then send again" while the
 * only holder was the reply that called them; its cost stays spent, so
 * sending again could never work).
 */
import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

declare global {
  var __vibeTurnCreditHolds: AsyncLocalStorage<readonly string[]> | undefined;
}

function storage(): AsyncLocalStorage<readonly string[]> {
  globalThis.__vibeTurnCreditHolds ??= new AsyncLocalStorage();
  return globalThis.__vibeTurnCreditHolds;
}

export function runWithTurnCreditHolds<T>(
  holdIds: readonly string[] | undefined,
  run: () => T,
): T {
  return holdIds ? storage().run(holdIds, run) : run();
}

/** Hold ids of the turn this code runs for (empty outside a chat turn). */
export function currentTurnCreditHoldIds(): readonly string[] {
  return storage().getStore() ?? [];
}
