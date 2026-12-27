import "server-only";

import { createHash } from "node:crypto";

import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  createWhopPaymentRule,
  getWhopAccountId,
  listWhopPaymentRules,
  replaceWhopPaymentRule,
  type WhopPaymentRule,
  type WhopPaymentRuleCondition,
} from "../../providers/whop/api";
import { getWhopCredentials } from "../../providers/whop/config";
import { WhopRuleChange, type WhopRuleChangeValue } from "./enum";
import {
  MANAGED_RULE_METADATA_KEY,
  ManagedWhopRule,
  type ManagedWhopRuleInput,
  managedWhopRules,
  type ManagedWhopRuleValue,
  SAVED_CARD_WATCH_EMPTY,
} from "./policy";
import { loadSavedCardWatchEmails } from "./watchlist";

export interface WhopRulePlanEntry {
  key: ManagedWhopRuleValue;
  name: string;
  action: string;
  /** Human-readable conditions; email lists show only their size. */
  conditions: string;
  change: typeof WhopRuleChangeValue;
  /** Whop rule id after apply (or the existing one). */
  ruleId: string | null;
  /** Whop status of the existing rule (active / inactive). */
  status: string | null;
  error: string | null;
}

export interface WhopRulePlan {
  environment: "production" | "sandbox";
  applied: boolean;
  watchedEmails: number;
  rules: WhopRulePlanEntry[];
}

type PlanResult =
  | { ok: true; plan: WhopRulePlan }
  | { ok: false; message: string };

function describeConditions(conditions: WhopPaymentRuleCondition[]): string {
  return conditions
    .map((condition) => {
      const emails = Array.isArray(condition.value)
        ? condition.value.filter((email) => email !== SAVED_CARD_WATCH_EMPTY)
        : [];
      const value = Array.isArray(condition.value)
        ? condition.field === "customer_email"
          ? `[${emails.length} ${emails.length === 1 ? "address" : "addresses"}]`
          : `[${condition.value.join(", ")}]`
        : String(condition.value);
      return `${condition.field} ${condition.operator} ${value}`;
    })
    .join(" and ");
}

function normalize(conditions: WhopPaymentRuleCondition[]): string {
  return JSON.stringify(
    conditions
      .map((condition) => ({
        field: condition.field,
        operator: condition.operator,
        value: Array.isArray(condition.value)
          ? [...condition.value].toSorted()
          : condition.value,
      }))
      .toSorted((a, b) => a.field.localeCompare(b.field)),
  );
}

function sameRule(
  existing: WhopPaymentRule,
  wanted: ManagedWhopRuleInput,
): boolean {
  return (
    existing.action === wanted.action &&
    normalize(existing.conditions.all) === normalize(wanted.conditions)
  );
}

function findManaged(
  rules: readonly WhopPaymentRule[],
  key: ManagedWhopRuleValue,
): WhopPaymentRule | undefined {
  return rules.find(
    (rule) =>
      rule.status !== "deleted" &&
      rule.metadata?.[MANAGED_RULE_METADATA_KEY] === key,
  );
}

/** Same definition -> same key: Whop replays the stored response. */
function idempotencyKey(prefix: string, rule: ManagedWhopRuleInput): string {
  const digest = createHash("sha256")
    .update(`${rule.key}:${rule.action}:${normalize(rule.conditions)}`)
    .digest("hex")
    .slice(0, 32);
  return `${prefix}-${digest}`;
}

/**
 * Compare our rule set with the account's rules; with `apply`, create the
 * missing ones and replace changed ones (a replacement keeps the rule's
 * active state). Only rules marked as ours are touched.
 */
export async function planWhopPaymentRules(
  apply: boolean,
  logger: EndpointLogger,
  preAuthorizationOnly = false,
  cardReviewOnly = false,
): Promise<PlanResult> {
  const accountId = await getWhopAccountId();
  if (!accountId.ok) {
    return { ok: false, message: accountId.message };
  }
  const [existing, emails] = await Promise.all([
    listWhopPaymentRules(accountId.data),
    cardReviewOnly ? Promise.resolve([]) : loadSavedCardWatchEmails(),
  ]);
  if (!existing.ok) {
    return { ok: false, message: existing.message };
  }
  const entries: WhopRulePlanEntry[] = [];
  const rules = managedWhopRules(emails, preAuthorizationOnly).filter(
    (rule) => !cardReviewOnly || rule.key === ManagedWhopRule.RISK_SCORE_REVIEW,
  );
  for (const wanted of rules) {
    const current = findManaged(existing.data, wanted.key);
    const change = !current
      ? WhopRuleChange.CREATE
      : sameRule(current, wanted)
        ? WhopRuleChange.UNCHANGED
        : WhopRuleChange.REPLACE;
    const entry: WhopRulePlanEntry = {
      key: wanted.key,
      name: wanted.name,
      action: wanted.action,
      conditions: describeConditions(wanted.conditions),
      change,
      ruleId: current?.id ?? null,
      status: current?.status ?? null,
      error: null,
    };
    if (apply && change !== WhopRuleChange.UNCHANGED) {
      const result = current
        ? await replaceWhopPaymentRule(
            current.id,
            wanted,
            idempotencyKey(`replace-${current.id}`, wanted),
          )
        : await createWhopPaymentRule(
            accountId.data,
            wanted,
            idempotencyKey("create", wanted),
          );
      if (result.ok) {
        entry.ruleId = result.data.id;
        entry.status = result.data.status;
      } else {
        entry.error = result.message.slice(0, 300);
        logger.error("Whop payment rule could not be applied", {
          key: wanted.key,
          change,
          status: result.status,
          error: entry.error,
        });
      }
    }
    entries.push(entry);
  }
  return {
    ok: true,
    plan: {
      environment: getWhopCredentials().environment,
      applied: apply,
      watchedEmails: emails.length,
      rules: entries,
    },
  };
}

type SyncStep = "done" | "retry";

async function syncOnce(
  logger: EndpointLogger,
  lastAttempt: boolean,
): Promise<SyncStep> {
  const accountId = await getWhopAccountId();
  if (!accountId.ok) {
    logger.error("Whop saved-card watch sync: account unknown", {
      error: accountId.message,
    });
    return "done";
  }
  const rules = await listWhopPaymentRules(accountId.data);
  if (!rules.ok) {
    logger.error("Whop saved-card watch sync: rules not listed", {
      status: rules.status,
      error: rules.message.slice(0, 300),
    });
    return "done";
  }
  const current = findManaged(rules.data, ManagedWhopRule.SAVED_CARD_WATCH);
  if (!current || current.status !== "active") {
    return "done";
  }
  const wanted = managedWhopRules(await loadSavedCardWatchEmails()).find(
    (rule) => rule.key === ManagedWhopRule.SAVED_CARD_WATCH,
  );
  if (!wanted || sameRule(current, wanted)) {
    return "done";
  }
  const replaced = await replaceWhopPaymentRule(
    current.id,
    wanted,
    idempotencyKey(`replace-${current.id}`, wanted),
  );
  if (!replaced.ok) {
    // Another node may have replaced the same rule a moment ago: read again.
    if (!lastAttempt) {
      return "retry";
    }
    logger.error("Whop saved-card watch rule could not be updated", {
      ruleId: current.id,
      status: replaced.status,
      error: replaced.message.slice(0, 300),
    });
    return "done";
  }
  logger.info("Whop saved-card watch rule updated", {
    previousRuleId: current.id,
    ruleId: replaced.data.id,
  });
  return "done";
}

async function syncWithRetry(logger: EndpointLogger): Promise<void> {
  try {
    if ((await syncOnce(logger, false)) === "retry") {
      await syncOnce(logger, true);
    }
  } catch (error) {
    logger.error("Whop saved-card watch sync failed", {
      error: parseError(error),
    });
  }
}

let syncQueue: Promise<void> = Promise.resolve();

/**
 * Keep the saved-card watch rule's email list current. Runs only when the
 * rule exists and is active (the owner applied the rule set), so a deploy
 * never creates rules by itself. Syncs on this node run one after another
 * (each re-reads the list); a replace that lost a race with another node is
 * read and tried once more.
 */
export function syncSavedCardWatchRule(logger: EndpointLogger): Promise<void> {
  const run = syncQueue.then(() => syncWithRetry(logger));
  syncQueue = run;
  return run;
}
