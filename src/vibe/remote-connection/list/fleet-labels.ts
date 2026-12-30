import type { RemoteConnectionsListResponseOutput } from "./definition";
import type { RemoteConnectionListT } from "./i18n";

type FleetT = RemoteConnectionListT;
type Fleet = NonNullable<RemoteConnectionsListResponseOutput["fleet"]>;
type AuditAction = Fleet["audit"]["recent"][number]["action"];

export function actionLabel(action: AuditAction, t: FleetT): string {
  return t(`fleet.action.${action}`);
}

const REASON_PARTS = {
  register: "fleet.reasonPart.register",
  bridge: "fleet.reasonPart.bridge",
  sync: "fleet.reasonPart.sync",
  notPaid: "fleet.reasonPart.notPaid",
  noConnection: "fleet.reasonPart.noConnection",
  connectionLimit: "fleet.reasonPart.connectionLimit",
} as const;

function isReasonPart(part: string): part is keyof typeof REASON_PARTS {
  return part in REASON_PARTS;
}

/** Machine reason parts ("sync", "notPaid") in the viewer's words. */
function reasonPartLabel(part: string, t: FleetT): string {
  return isReasonPart(part) ? t(REASON_PARTS[part]) : part;
}

/** "purpose:reason" for display; "rateLimited" repeats the action, drop it. */
export function reasonText(reason: string, t: FleetT): string {
  return reason
    .split(":")
    .reduce<string[]>(
      (out, part) =>
        part === "rateLimited" ? out : [...out, reasonPartLabel(part, t)],
      [],
    )
    .join(" · ");
}

export function reasonLabel(key: string | null, t: FleetT): string {
  if (!key) {
    return "";
  }
  // key = action[:purpose:reason]; "rateLimited" repeats the action, drop it.
  const [action, ...rest] = key.split(":");
  const match = AUDIT_ACTIONS.find((a) => a === action);
  const head = match ? actionLabel(match, t) : (action ?? "");
  const tail = rest.reduce<string[]>(
    (out, part) =>
      part === "rateLimited" ? out : [...out, reasonPartLabel(part, t)],
    [],
  );
  return tail.length > 0 ? `${head} · ${tail.join(" · ")}` : head;
}

const AUDIT_ACTIONS: readonly AuditAction[] = [
  "registered",
  "reregistered",
  "disconnected",
  "denied",
  "rate_limited",
];

export function auditSeriesLabel(key: string, t: FleetT): string {
  const match = AUDIT_ACTIONS.find((action) => action === key);
  return match ? actionLabel(match, t) : key;
}
