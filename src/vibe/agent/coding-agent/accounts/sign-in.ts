/** Signs Claude accounts in and out with the CLI's own login. */
import "server-only";

import { rmSync } from "node:fs";
import { join } from "node:path";

import {
  addedClaudeAccountSchema,
  type ClaudeAccount,
  claudeAccountEnv,
  claudeAccountsRoot,
  listClaudeAccounts,
  MAIN_CLAUDE_ACCOUNT,
} from "../../ai-stream/providers/native-agent/claude/accounts";
import { resolveClaudeExecutable } from "../../ai-stream/providers/native-agent/claude/executable";
import { stateDir } from "../../ai-stream/providers/native-agent/runtime/paths";
import {
  endCliLogin,
  finishCliLogin,
  hasCliLogin,
  runCli,
  startCliLogin,
} from "./cli-login";

const LINK = /https:\/\/\S+\/oauth\/authorize\?\S+/;

export type SignInFailure =
  | { failure: "unsupported" }
  | { failure: "no-cli" }
  | { failure: "main-account" }
  | { failure: "unknown-account" }
  | { failure: "no-link"; detail: string }
  | { failure: "expired" }
  | { failure: "waiting" }
  | { failure: "rejected"; detail: string }
  | { failure: "duplicate"; email: string };

function loginDir(id: string): string {
  if (id === MAIN_CLAUDE_ACCOUNT) {
    return join(stateDir(), "logins", "claude-code");
  }
  return join(claudeAccountsRoot(), addedClaudeAccountSchema.parse(id));
}

/** A new sign-in takes over the directory of one that was never finished. */
function accountToSignIn(
  requested: string | undefined,
): { id: string } | SignInFailure {
  const accounts = listClaudeAccounts();
  if (
    requested === MAIN_CLAUDE_ACCOUNT &&
    accounts.some(({ id, signedIn }) => id === requested && signedIn)
  ) {
    return { failure: "main-account" };
  }
  if (requested) {
    return accounts.some(({ id }) => id === requested)
      ? { id: requested }
      : { failure: "unknown-account" };
  }
  const added = accounts.filter(({ id }) => id !== MAIN_CLAUDE_ACCOUNT);
  const unfinished = added.find(({ signedIn }) => !signedIn);
  // The main account is number 1.
  return {
    id:
      unfinished?.id ??
      String(Math.max(1, ...added.map(({ id }) => Number(id))) + 1),
  };
}

export async function startClaudeSignIn(
  requested: string | undefined,
): Promise<{ id: string; url: string } | SignInFailure> {
  if (process.platform === "win32") {
    return { failure: "unsupported" };
  }
  const binary = resolveClaudeExecutable();
  if (!binary) {
    return { failure: "no-cli" };
  }
  const account = accountToSignIn(requested);
  if ("failure" in account) {
    return account;
  }
  const { id } = account;
  const link = await startCliLogin({
    dir: loginDir(id),
    command: [binary, "auth", "login", "--claudeai"],
    env: claudeAccountEnv(id),
    prompt: LINK,
  });
  return "detail" in link
    ? { failure: "no-link", detail: link.detail }
    : { id, url: link[0] };
}

/** The account whose login waits for a code. */
function waitingAccount(requested: string | undefined): string | undefined {
  return listClaudeAccounts()
    .map(({ id }) => id)
    .find(
      (id) => (!requested || id === requested) && hasCliLogin(loginDir(id)),
    );
}

export async function finishClaudeSignIn(
  requested: string | undefined,
  code: string,
): Promise<ClaudeAccount | SignInFailure> {
  const id = waitingAccount(requested);
  if (!id) {
    return { failure: "expired" };
  }
  const login = await finishCliLogin(loginDir(id), code);
  if (login.state !== "ended") {
    return { failure: login.state };
  }
  const accounts = listClaudeAccounts();
  const account = accounts.find((candidate) => candidate.id === id);
  if (!login.ok || !account?.signedIn) {
    return { failure: "rejected", detail: login.detail };
  }
  // The same subscription twice would be counted as twice the quota.
  const twin = accounts.find(
    (other) => other.id !== id && other.subscription === account.subscription,
  );
  if (twin && id === MAIN_CLAUDE_ACCOUNT) {
    await removeClaudeAccount(twin.id);
  } else if (twin) {
    await removeClaudeAccount(id);
    return { failure: "duplicate", email: account.email ?? twin.id };
  }
  return account;
}

/** Sign an added account out and delete its directory. */
export async function removeClaudeAccount(id: string): Promise<boolean> {
  if (
    id === MAIN_CLAUDE_ACCOUNT ||
    !listClaudeAccounts().some((account) => account.id === id)
  ) {
    return false;
  }
  endCliLogin(loginDir(id));
  const binary = resolveClaudeExecutable();
  if (binary) {
    await runCli(binary, ["auth", "logout"], {
      env: claudeAccountEnv(id),
      timeout: 15_000,
    }).catch(() => undefined);
  }
  rmSync(loginDir(id), { recursive: true, force: true });
  return true;
}
