/**
 * The Claude Code sign-ins on this machine.
 *
 * Claude Code keeps one login per config directory and refreshes it itself. The
 * main account uses the CLI's own directory. Every added account gets a
 * numbered directory, so each stays signed in and keeps its own sessions.
 */
import "server-only";

import { readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

import { externalProcessEnv } from "next-vibe/env/derived-env";
import { z } from "zod";

export const MAIN_CLAUDE_ACCOUNT = "main";
export const addedClaudeAccountSchema = z.string().regex(/^[1-9]\d{0,3}$/);

export interface ClaudeAccount {
  id: string;
  /** `CLAUDE_CONFIG_DIR` of the account. Undefined leaves the CLI's default. */
  configDir: string | undefined;
  email: string | null;
  /** Identifies the subscription, to notice one that is signed in twice. */
  subscription: string | null;
  signedIn: boolean;
}

const configSchema = z.object({
  oauthAccount: z.object({
    accountUuid: z.string(),
    organizationUuid: z.string().optional(),
    emailAddress: z.string().optional(),
  }),
});

/** Also listed in the private home folders of `native-agent/workspace.ts`. */
export function claudeAccountsRoot(): string {
  return (
    process.env.PCV_CLAUDE_ACCOUNTS_DIR || join(homedir(), ".claude-accounts")
  );
}

/**
 * A vibe command started inside a session of an added account inherits that
 * account's directory, which must not become the main account.
 */
function mainConfigDir(): string | undefined {
  const inherited = process.env.CLAUDE_CONFIG_DIR;
  return inherited &&
    !resolve(inherited).startsWith(join(resolve(claudeAccountsRoot()), "/"))
    ? inherited
    : undefined;
}

export function claudeAccountDir(id: string): string | undefined {
  return id === MAIN_CLAUDE_ACCOUNT
    ? mainConfigDir()
    : join(claudeAccountsRoot(), addedClaudeAccountSchema.parse(id));
}

function readAccount(id: string): ClaudeAccount {
  const configDir = claudeAccountDir(id);
  let login: z.infer<typeof configSchema>["oauthAccount"] | undefined;
  try {
    login = configSchema.safeParse(
      JSON.parse(
        readFileSync(join(configDir ?? homedir(), ".claude.json"), "utf8"),
      ),
    ).data?.oauthAccount;
  } catch {
    // No config file: nobody has signed in here.
  }
  return {
    id,
    configDir,
    email: login?.emailAddress ?? null,
    subscription: login
      ? `${login.accountUuid}:${login.organizationUuid ?? ""}`
      : null,
    signedIn: login !== undefined,
  };
}

/** Every account, the main one first, including unfinished sign-ins. */
export function listClaudeAccounts(): ClaudeAccount[] {
  let added: string[] = [];
  try {
    added = readdirSync(claudeAccountsRoot())
      .filter((name) => addedClaudeAccountSchema.safeParse(name).success)
      .toSorted((left, right) => Number(left) - Number(right));
  } catch {
    // No account was added yet.
  }
  return [MAIN_CLAUDE_ACCOUNT, ...added].map(readAccount);
}

/** The accounts a run can use. Without any known login the CLI decides itself. */
export function usableClaudeAccounts(): ClaudeAccount[] {
  const accounts = listClaudeAccounts();
  const signedIn = accounts.filter((account) => account.signedIn);
  return signedIn.length > 0 ? signedIn : accounts.slice(0, 1);
}

/** Environment that makes the Claude CLI use the saved login of an account. */
export function claudeAccountEnv(id: string): NodeJS.ProcessEnv {
  const env = externalProcessEnv(process.env);
  delete env.CLAUDECODE;
  const configDir = claudeAccountDir(id);
  if (configDir) {
    env.CLAUDE_CONFIG_DIR = configDir;
  } else {
    delete env.CLAUDE_CONFIG_DIR;
  }
  if (id !== MAIN_CLAUDE_ACCOUNT) {
    // The CLI prefers these over the saved login of the chosen account.
    delete env.ANTHROPIC_API_KEY;
    delete env.ANTHROPIC_AUTH_TOKEN;
    delete env.ANTHROPIC_BASE_URL;
    delete env.CLAUDE_CODE_OAUTH_TOKEN;
    delete env.CLAUDE_CODE_USE_BEDROCK;
    delete env.CLAUDE_CODE_USE_VERTEX;
    delete env.CLAUDE_CODE_USE_FOUNDRY;
  }
  return env;
}
