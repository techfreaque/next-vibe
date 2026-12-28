/** Sign-in state and sign-in of the providers that keep one login per machine. */
import "server-only";

import { join } from "node:path";

import { externalProcessEnv } from "next-vibe/env/derived-env";

import { resolveAgyBinary } from "../../ai-stream/providers/native-agent/antigravity/run";
import { listClaudeAccounts } from "../../ai-stream/providers/native-agent/claude/accounts";
import { resolveClaudeExecutable } from "../../ai-stream/providers/native-agent/claude/executable";
import { resolveCodexBinary } from "../../ai-stream/providers/native-agent/codex/process";
import { stateDir } from "../../ai-stream/providers/native-agent/runtime/paths";
import { finishCliLogin, runCli, startCliLogin } from "./cli-login";
import type { Subscription, SubscriptionState } from "./schema";
import type { SignInFailure } from "./sign-in";

type SingleLogin = Exclude<Subscription, "claude-code">;

const STATUS_TIMEOUT_MS = 10_000;

const LOGINS: Record<
  SingleLogin,
  {
    status: readonly string[];
    login: readonly string[];
    prompt: RegExp;
  }
> = {
  // The person types the code on the website. The CLI notices it itself.
  codex: {
    status: ["login", "status"],
    login: ["login", "--device-auth"],
    prompt:
      /(https:\/\/\S+\/codex\/device)[\s\S]*?\n\s*([A-Z0-9]{4}-[A-Z0-9]{4,6})\s*\n/,
  },
  antigravity: {
    status: ["login", "--status"],
    login: ["login", "--no-browser"],
    prompt: /(https:\/\/accounts\.google\.com\/\S+)\s/,
  },
};

function binaryOf(provider: SingleLogin): string | undefined {
  const binary =
    provider === "codex" ? resolveCodexBinary(process.env) : resolveAgyBinary();
  return typeof binary === "string" ? binary : undefined;
}

const loginDir = (provider: SingleLogin): string =>
  join(stateDir(), "logins", provider);

async function readState(provider: SingleLogin): Promise<SubscriptionState> {
  const binary = binaryOf(provider);
  if (!binary) {
    return { provider, installed: false, signedIn: false, email: null };
  }
  try {
    const { stdout, stderr } = await runCli(
      binary,
      [...LOGINS[provider].status],
      { env: externalProcessEnv(process.env), timeout: STATUS_TIMEOUT_MS },
    );
    return {
      provider,
      installed: true,
      signedIn: true,
      email: /[^\s@<(]+@[^\s@>),]+\w/.exec(`${stdout}\n${stderr}`)?.[0] ?? null,
    };
  } catch {
    return { provider, installed: true, signedIn: false, email: null };
  }
}

export async function readSubscriptions(): Promise<SubscriptionState[]> {
  const claude = listClaudeAccounts().find(({ signedIn }) => signedIn);
  return [
    {
      provider: "claude-code",
      installed: Boolean(resolveClaudeExecutable()),
      signedIn: claude !== undefined,
      email: claude?.email ?? null,
    },
    ...(await Promise.all([readState("codex"), readState("antigravity")])),
  ];
}

/** Returns the link, with the code to type there when the website asks for it. */
export async function startSubscriptionSignIn(
  provider: SingleLogin,
): Promise<{ url: string; userCode: string | null } | SignInFailure> {
  if (process.platform === "win32") {
    return { failure: "unsupported" };
  }
  const binary = binaryOf(provider);
  if (!binary) {
    return { failure: "no-cli" };
  }
  const { login, prompt } = LOGINS[provider];
  const found = await startCliLogin({
    dir: loginDir(provider),
    command: [binary, ...login],
    env: externalProcessEnv(process.env),
    prompt,
  });
  return "detail" in found
    ? { failure: "no-link", detail: found.detail }
    : { url: found[1] ?? found[0], userCode: found[2] ?? null };
}

export async function finishSubscriptionSignIn(
  provider: SingleLogin,
  code: string | undefined,
): Promise<SubscriptionState | SignInFailure> {
  const login = await finishCliLogin(loginDir(provider), code);
  if (login.state !== "ended") {
    return { failure: login.state };
  }
  const state = await readState(provider);
  return login.ok && state.signedIn
    ? state
    : { failure: "rejected", detail: login.detail };
}
