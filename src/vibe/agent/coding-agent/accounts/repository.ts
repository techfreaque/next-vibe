import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import type { Subscription } from "../../ai-stream/providers/native-agent/accounts/schema";
import {
  finishClaudeSignIn,
  removeClaudeAccount,
  type SignInFailure,
  startClaudeSignIn,
} from "../../ai-stream/providers/native-agent/accounts/sign-in";
import {
  finishSubscriptionSignIn,
  startSubscriptionSignIn,
} from "../../ai-stream/providers/native-agent/accounts/subscriptions";
import { listClaudeAccounts } from "../../ai-stream/providers/native-agent/claude/accounts";
import {
  readClaudeAccounts,
  summarizeClaudeAccounts,
} from "../../ai-stream/providers/native-agent/quota/repository";
import { QuotaProvider } from "../../ai-stream/providers/native-agent/quota/schema";
import { readSourcePolicy } from "../../usage-policy/repository";
import { scopedTranslation } from "../i18n";
import type {
  ClaudeAccountRemoveRequest,
  ClaudeAccountRemoveResponse,
  ClaudeAccountSignInRequest,
  ClaudeAccountSignInResponse,
  ClaudeAccountsResponse,
} from "./definition";

export async function getClaudeAccounts(
  signal: AbortSignal | undefined,
  locale: CountryLanguage,
): Promise<ResponseType<ClaudeAccountsResponse>> {
  const [measured, policy] = await Promise.all([
    readClaudeAccounts(signal),
    readSourcePolicy(QuotaProvider.CLAUDE_CODE, Date.now(), locale),
  ]);
  if (!policy.success) {
    return policy;
  }
  const usage = summarizeClaudeAccounts(measured, policy.data, Date.now());
  return success({
    accounts: listClaudeAccounts().map(
      (account) =>
        usage.find(({ id }) => id === account.id) ?? {
          id: account.id,
          email: account.email,
          signedIn: false,
          next: false,
          weekly: null,
          fiveHour: null,
          capturedAt: null,
          stale: true,
          probeError: null,
          reason: null,
        },
    ),
  });
}

function signInFailure(
  result: SignInFailure,
  locale: CountryLanguage,
  subscription: Subscription = "claude-code",
): ResponseType<never> {
  const { t } = scopedTranslation.scopedT(locale);
  const provider = t(`codingAgent.accounts.providers.${subscription}`);
  switch (result.failure) {
    case "unsupported":
      return fail({
        message: t("codingAgent.accounts.errors.unsupported"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    case "no-cli":
      return fail({
        message: t("codingAgent.accounts.errors.noCli", { provider }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    case "main-account":
      return fail({
        message: t("codingAgent.accounts.errors.mainAccount"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    case "unknown-account":
      return fail({
        message: t("codingAgent.accounts.errors.unknownAccount"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    case "no-link":
      return fail({
        message: t("codingAgent.accounts.errors.noLink", {
          provider,
          detail: result.detail,
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    case "expired":
      return fail({
        message: t("codingAgent.accounts.errors.expired"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    case "waiting":
      return fail({
        message: t("codingAgent.accounts.errors.waiting"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    case "rejected":
      return fail({
        message: t("codingAgent.accounts.errors.rejected", {
          detail: result.detail,
        }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    case "duplicate":
      break;
  }
  return fail({
    message: t("codingAgent.accounts.errors.duplicate", {
      email: result.email,
    }),
    errorType: ErrorResponseTypes.CONFLICT,
  });
}

/** Without a code: start a login and return its link. With one: finish it. */
export async function signInClaudeAccount(
  data: ClaudeAccountSignInRequest,
  signal: AbortSignal,
  locale: CountryLanguage,
): Promise<ResponseType<ClaudeAccountSignInResponse>> {
  const code = data.code?.trim();
  const provider = data.provider ?? "claude-code";
  if (provider !== "claude-code") {
    if (!code && !data.finish) {
      const started = await startSubscriptionSignIn(provider);
      return "failure" in started
        ? signInFailure(started, locale, provider)
        : success({ accountOut: provider, email: null, ...started });
    }
    const state = await finishSubscriptionSignIn(provider, code || undefined);
    return "failure" in state
      ? signInFailure(state, locale, provider)
      : success({
          accountOut: provider,
          url: null,
          userCode: null,
          email: state.email,
        });
  }
  if (!code) {
    const started = await startClaudeSignIn(data.account);
    return "failure" in started
      ? signInFailure(started, locale)
      : success({
          accountOut: started.id,
          url: started.url,
          userCode: null,
          email: null,
        });
  }
  const account = await finishClaudeSignIn(data.account, code);
  if ("failure" in account) {
    return signInFailure(account, locale);
  }
  // Measure it now, so the next run can already choose it.
  await readClaudeAccounts(signal);
  return success({
    accountOut: account.id,
    url: null,
    userCode: null,
    email: account.email,
  });
}

export async function deleteClaudeAccount(
  data: ClaudeAccountRemoveRequest,
  locale: CountryLanguage,
): Promise<ResponseType<ClaudeAccountRemoveResponse>> {
  return (await removeClaudeAccount(data.account))
    ? success({ removed: true })
    : signInFailure({ failure: "unknown-account" }, locale);
}
