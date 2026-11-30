/**
 * Lead retention cleanup: pure selection logic.
 *
 * Every visitor gets a lead row (IP, user agent, device, geo, referral code).
 * Leads that never became an account and were not touched for
 * LEAD_RETENTION_MONTHS calendar months are deleted together with their
 * dependent rows.
 *
 * Unit of deletion is the lead COMPONENT: leads joined by strong lead-lead
 * links (track page, referral, manual merge; IP matches do not count, see
 * account-links.ts) share one guest pool, so they stay or go together. A
 * component is deleted only when EVERY member qualifies:
 * - no member was ever linked to an account (any trace, incl. hadAccount)
 * - every member is a plain website guest row: source website, status
 *   new or websiteUser, no email, no admin notes
 * - no member has a newsletter subscription (any status)
 * - no member wallet holds paid value: balance, any credit pack, or ledger
 *   rows other than free grants/resets, usage, expiry and other-devices
 *   moves, or rows posted to accounting
 * - no member is CRM data: company link, email campaign, messenger email,
 *   lifecycle enrollment or send log entry
 * - no member owns public or shared content (threads/folders in the public
 *   or shared root, or a share link)
 * - the newest activity of every member is older than the cutoff (see
 *   LeadRetentionFacts.lastActivityMs for the signals)
 * Missing facts (row vanished, query mismatch) always mean keep.
 */

import { LEAD_RETENTION_MONTHS } from "./constants";

export const LeadRetentionVerdict = {
  DELETE: "delete",
  ACCOUNT_LINKED: "accountLinked",
  NOT_GUEST: "notGuest",
  NEWSLETTER: "newsletter",
  PAID_CREDITS: "paidCredits",
  CRM: "crm",
  PUBLISHED: "published",
  RECENT_ACTIVITY: "recentActivity",
  COMPONENT_TOO_LARGE: "componentTooLarge",
  CHANGED: "changed",
} as const;

export type LeadRetentionVerdictValue =
  (typeof LeadRetentionVerdict)[keyof typeof LeadRetentionVerdict];

export type LeadRetentionSkipReason = Exclude<
  LeadRetentionVerdictValue,
  typeof LeadRetentionVerdict.DELETE
>;

/** Per-lead facts loaded by the repository (one SQL round trip per page). */
export interface LeadRetentionFacts {
  leadId: string;
  /** Plain website guest row: website source, new/websiteUser, no email/notes. */
  guestRecord: boolean;
  newsletter: boolean;
  paidCredits: boolean;
  crm: boolean;
  published: boolean;
  /**
   * Newest timestamp tied to the lead, epoch ms. GREATEST over: the lead row
   * (created, updated, last engagement, last email, uncensored consent),
   * growth visits and journey touches, lead engagements, credit wallet
   * updates and ledger rows, chat threads, folders and messages in its
   * threads, studio generations, lead-lead links, pending signups, signup
   * events, frame exchange tokens and thread reports it filed.
   * null = unknown: always treated as recent.
   */
  lastActivityMs: number | null;
}

export interface LeadComponent {
  /** Sorted, lower-case lead ids; joined they form the component key. */
  members: string[];
  accountLinked: boolean;
}

export function componentKey(members: readonly string[]): string {
  return members.join(",");
}

/**
 * LEAD_RETENTION_MONTHS UTC calendar months before `now`, clamped to the last
 * day of the target month (same style as guestMediaCutoff).
 */
export function leadRetentionCutoff(
  now: Date,
  months: number = LEAD_RETENTION_MONTHS,
): Date {
  const cutoff = new Date(now);
  const day = cutoff.getUTCDate();
  cutoff.setUTCDate(1);
  cutoff.setUTCMonth(cutoff.getUTCMonth() - months);
  const endOfMonth = new Date(cutoff);
  endOfMonth.setUTCMonth(endOfMonth.getUTCMonth() + 1, 0);
  cutoff.setUTCDate(Math.min(day, endOfMonth.getUTCDate()));
  return cutoff;
}

/**
 * Groups findGuestLeadComponent rows (one row per root/member pair) into
 * distinct components. Roots of the same component collapse into one entry.
 */
export function groupLeadComponents(
  rows: readonly {
    root_id: string;
    lead_id: string;
    account_linked: boolean;
  }[],
): Map<string, LeadComponent> {
  const byRoot = new Map<string, { members: Set<string>; linked: boolean }>();
  for (const row of rows) {
    const root = row.root_id.toLowerCase();
    const entry = byRoot.get(root) ?? { members: new Set(), linked: false };
    entry.members.add(row.lead_id.toLowerCase());
    entry.linked ||= row.account_linked;
    byRoot.set(root, entry);
  }
  const rootToComponent = new Map<string, LeadComponent>();
  const byKey = new Map<string, LeadComponent>();
  for (const [root, entry] of byRoot) {
    const members = [...entry.members].toSorted();
    const key = componentKey(members);
    const existing = byKey.get(key);
    if (existing) {
      existing.accountLinked ||= entry.linked;
      rootToComponent.set(root, existing);
      continue;
    }
    const component: LeadComponent = { members, accountLinked: entry.linked };
    byKey.set(key, component);
    rootToComponent.set(root, component);
  }
  return rootToComponent;
}

export function classifyLead(
  facts: LeadRetentionFacts | undefined,
  cutoff: Date,
): LeadRetentionVerdictValue {
  if (!facts) {
    return LeadRetentionVerdict.CHANGED;
  }
  if (!facts.guestRecord) {
    return LeadRetentionVerdict.NOT_GUEST;
  }
  if (facts.newsletter) {
    return LeadRetentionVerdict.NEWSLETTER;
  }
  if (facts.paidCredits) {
    return LeadRetentionVerdict.PAID_CREDITS;
  }
  if (facts.crm) {
    return LeadRetentionVerdict.CRM;
  }
  if (facts.published) {
    return LeadRetentionVerdict.PUBLISHED;
  }
  if (
    facts.lastActivityMs === null ||
    !Number.isFinite(facts.lastActivityMs) ||
    facts.lastActivityMs >= cutoff.getTime()
  ) {
    return LeadRetentionVerdict.RECENT_ACTIVITY;
  }
  return LeadRetentionVerdict.DELETE;
}

/** A component goes only when no member is linked and every member qualifies. */
export function classifyComponent(
  component: LeadComponent,
  facts: ReadonlyMap<string, LeadRetentionFacts>,
  cutoff: Date,
  maxSize: number,
): LeadRetentionVerdictValue {
  if (component.accountLinked) {
    return LeadRetentionVerdict.ACCOUNT_LINKED;
  }
  if (component.members.length === 0) {
    return LeadRetentionVerdict.CHANGED;
  }
  if (component.members.length > maxSize) {
    return LeadRetentionVerdict.COMPONENT_TOO_LARGE;
  }
  for (const member of component.members) {
    const verdict = classifyLead(facts.get(member), cutoff);
    if (verdict !== LeadRetentionVerdict.DELETE) {
      return verdict;
    }
  }
  return LeadRetentionVerdict.DELETE;
}

/**
 * Packs components into delete batches of at most `chunk` leads without
 * splitting a component (an oversized one gets its own batch).
 */
export function planDeleteBatches(
  components: readonly LeadComponent[],
  chunk: number,
): LeadComponent[][] {
  const batches: LeadComponent[][] = [];
  let current: LeadComponent[] = [];
  let size = 0;
  for (const component of components) {
    if (size > 0 && size + component.members.length > chunk) {
      batches.push(current);
      current = [];
      size = 0;
    }
    current.push(component);
    size += component.members.length;
  }
  if (current.length > 0) {
    batches.push(current);
  }
  return batches;
}
