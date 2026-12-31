/** Hourly slot entries: logged at info and counted once per slot. */
export const STAGE_EVENT_KINDS = [
  ["prompt", "stage-prompt"],
  ["limited", "stage-limited"],
  ["slotFull", "stage-slot-full"],
] as const;
type StageEventKind = (typeof STAGE_EVENT_KINDS)[number][1];

/** Answers the plan rule guaranteed. Their cost adds up to its hourly brake. */
export const GUARANTEED_EVENT_KINDS = ["new-person", "signup-answer"] as const;

/** publicCapEvents.kind. Older rows hold more (constants.ts). */
export type PublicCapEventKind =
  | "global-cap"
  | "lead-cap"
  | "ip-cap"
  | "single-request"
  | "taper"
  | "tier-limit"
  | "slot-full"
  | "slot-step-full"
  | "slot-reopen-wait"
  | "newcomers-first"
  | "plan-room"
  | "plan-new-hour"
  | "plan-evening"
  | "fail-closed"
  | "pool-reserved"
  | "threshold-80"
  | "threshold-100"
  | (typeof GUARANTEED_EVENT_KINDS)[number]
  | StageEventKind;
