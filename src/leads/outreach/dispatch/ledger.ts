const dayMs = 86_400_000;
const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
const replyNote = /^(reply|followup|bounce)\b|\breply\b/i;
const replySubject = /^(re|aw|odp|sv|fw|fwd|wg|tr)\s*:/i;
const followupBlockers = new Set([
  "ack",
  "acknowledged",
  "auto-ack",
  "auto-reply",
  "closed",
  "declined",
  "deferred-dec",
  "handoff",
  "newsletter",
  "ooo",
  "opt-out",
  "opted-out",
  "paid",
  "pending-payment",
  "quote",
  "reaction",
  "received",
  "replied",
  "replied-by-them",
  "replied-paid",
  "sent-followup",
  "sent-reply",
]);
const deadDomainNote =
  /domain does not|mx unreachable|timeout|timed out|relay access denied|does not accept mail|server dead/i;

export type WaveKind = "cold" | "followup";

export interface PacingLimits {
  coldCap: number;
  followupCap: number;
  windowDays: number;
  softPercent: number;
  softMin: number;
  hardPercent: number;
  hardMin: number;
  unverifiedPercent: number;
  tricklePerWave: number;
}

interface PacingSnapshot {
  coldSent: number;
  followupsSent: number;
  coldReserved: number;
  followupsReserved: number;
  bounced: number;
  verified: number;
  verifiedBounced: number;
  allSent: number;
  allBounced: number;
  coldMode:
    | "open"
    | "verifiedOnly"
    | "trickle"
    | "coldCap"
    | "hardStop"
    | "trickleCap";
  coldCap: number;
  followupCap: number;
  followupOpen: boolean;
}

interface LedgerRow {
  raw: string;
  date: string;
  note: string;
  address: string;
  angle: string;
  subject: string;
  status: string;
}

export function utcDay(now: Date): string {
  return now.toISOString().slice(0, 10);
}

export function dayNumber(day: string): number {
  if (!dayPattern.test(day)) {
    return Number.NaN;
  }
  const time = Date.parse(day);
  return Number.isFinite(time) && utcDay(new Date(time)) === day
    ? time / dayMs
    : Number.NaN;
}

function isCold(row: LedgerRow): boolean {
  return (
    row.status === "sent" &&
    !replyNote.test(row.note) &&
    !/^(re|aw|odp):/i.test(row.subject)
  );
}

function reservationId(note: string): string | undefined {
  return /\[dispatch=([a-f0-9-]+)\]$/.exec(note)?.[1];
}

export class OutreachLedger {
  private readonly rows: LedgerRow[] = [];
  private readonly pending: LedgerRow[] = [];
  private readonly bounceAddresses = new Set<string>();
  private readonly deadDomains = new Set<string>();
  private readonly freeTextBounces = new Map<string, number>();
  private readonly corpus: string;

  constructor(log: string, legacy = "") {
    const lines = log.split(/\r?\n/);
    const completed = new Map<string, Set<string>>();
    const released = new Set<string>();

    for (const line of lines) {
      const row = line.replaceAll("\\t", "\t").split("\t");
      const [date, note, rawAddress, angle, rawSubject] = row;
      if (
        row.length >= 6 &&
        date &&
        note !== undefined &&
        rawAddress &&
        angle !== undefined &&
        rawSubject !== undefined
      ) {
        const status = row.at(-1)?.trim().toLowerCase() ?? "";
        const address = rawAddress.trim().toLowerCase();
        const subject = rawSubject.trim();
        this.rows.push({
          raw: line,
          date: date.trim(),
          note,
          address,
          angle,
          subject,
          status,
        });
        if (status.startsWith("bounced")) {
          this.noteBounce(address, `${angle} ${subject}`);
        }
        const id = reservationId(note);
        if (id) {
          const key = `${address}\t${id}`;
          if (status === "sent" || status === "sent-followup") {
            const statuses = completed.get(key) ?? new Set<string>();
            statuses.add(status);
            completed.set(key, statuses);
          }
          if (status === "dispatch-released") {
            released.add(key);
          }
        }
        continue;
      }

      const bounce = /^BOUNCE (\S+) (\S+)\s*(.*)$/.exec(line);
      const bounceDay = bounce?.[1];
      const address = bounce?.[2];
      if (bounceDay && address) {
        this.noteBounce(address.toLowerCase(), bounce[3] ?? "");
        this.freeTextBounces.set(
          bounceDay,
          (this.freeTextBounces.get(bounceDay) ?? 0) + 1,
        );
      }
    }

    const ignored = new Set<string>();
    this.pending = this.rows.filter((row) => {
      const id = reservationId(row.note);
      const key = id ? `${row.address}\t${id}` : null;
      if (row.status === "dispatch-released" && key && released.has(key)) {
        ignored.add(row.raw);
      }
      if (row.status !== "pending-cold" && row.status !== "pending-followup") {
        return false;
      }
      const accepted = row.status === "pending-cold" ? "sent" : "sent-followup";
      if (key && (released.has(key) || completed.get(key)?.has(accepted))) {
        ignored.add(row.raw);
        return false;
      }
      return true;
    });
    this.corpus =
      `${lines.filter((line) => !ignored.has(line)).join("\n")}\n${legacy}`.toLowerCase();
  }

  private noteBounce(address: string, note: string): void {
    if (address.includes("@")) {
      this.bounceAddresses.add(address);
    }
    const domain = address.split("@").at(-1);
    if (domain && deadDomainNote.test(note)) {
      this.deadDomains.add(domain);
    }
  }

  bounced(address: string, domain: string): boolean {
    return this.bounceAddresses.has(address) || this.deadDomains.has(domain);
  }

  previouslyContacted(address: string): boolean {
    return this.corpus.includes(address.toLowerCase());
  }

  canFollowUp(
    address: string,
    day: string,
    deferred: boolean,
    overdue?: string,
  ): boolean {
    const currentAddress = address.toLowerCase();
    if (
      this.bounceAddresses.has(currentAddress) ||
      this.pending.some((row) => row.address === currentAddress)
    ) {
      return false;
    }

    const firstTouches = new Map<string, string>();
    for (const row of this.rows) {
      if (row.address !== currentAddress) {
        continue;
      }
      if (
        followupBlockers.has(row.status) ||
        row.status.startsWith("bounced")
      ) {
        return false;
      }
      if (row.status === "sent") {
        if (replyNote.test(row.note) || replySubject.test(row.subject)) {
          return false;
        }
        firstTouches.set(`${row.date}\t${row.subject}`, row.date);
      }
    }
    const firstDay = firstTouches.values().next().value;
    if (firstTouches.size !== 1 || firstDay === undefined) {
      return false;
    }
    const age = dayNumber(day) - dayNumber(firstDay);
    return (
      age === 3 ||
      age === 4 ||
      (age === 5 && (deferred || firstDay === overdue))
    );
  }

  pacing(
    day: string,
    limits: PacingLimits,
    waveSent = 0,
    dryCold = 0,
    dryVerified = 0,
    dryFollowup = 0,
  ): PacingSnapshot {
    const currentDay = dayNumber(day);
    let coldSent = 0;
    let followupsSent = 0;
    let bounced = this.freeTextBounces.get(day) ?? 0;
    const recentColdRecipients = new Map<string, boolean>();
    for (const row of this.rows) {
      const cold = isCold(row);
      if (row.date === day) {
        coldSent += Number(cold);
        followupsSent += Number(row.status === "sent-followup");
        bounced += Number(row.status.startsWith("bounced"));
      }
      const age = currentDay - dayNumber(row.date);
      if (cold && age >= 0 && age < limits.windowDays) {
        recentColdRecipients.set(
          row.address,
          Boolean(recentColdRecipients.get(row.address)) ||
            row.note.includes("[v=ok]"),
        );
      }
    }

    let verified = dryVerified;
    let verifiedBounced = 0;
    let allBounced = 0;
    for (const [address, accepted] of recentColdRecipients) {
      const didBounce = this.bounceAddresses.has(address);
      allBounced += Number(didBounce);
      verified += Number(accepted);
      verifiedBounced += Number(accepted && didBounce);
    }

    const allSent = recentColdRecipients.size + dryCold;
    const unverified = allSent - verified;
    const coldReserved = this.pending.filter(
      (row) => row.date === day && row.status === "pending-cold",
    ).length;
    const followupsReserved = this.pending.filter(
      (row) => row.date === day && row.status === "pending-followup",
    ).length;

    let coldMode: PacingSnapshot["coldMode"] = "open";
    if (coldSent + coldReserved + dryCold >= limits.coldCap) {
      coldMode = "coldCap";
    } else if (
      verified >= limits.hardMin &&
      verifiedBounced * 100 > limits.hardPercent * verified
    ) {
      coldMode = "hardStop";
    } else if (
      verified >= limits.softMin &&
      verifiedBounced * 100 > limits.softPercent * verified
    ) {
      coldMode = waveSent >= limits.tricklePerWave ? "trickleCap" : "trickle";
    } else if (
      unverified >= limits.hardMin &&
      (allBounced - verifiedBounced) * 100 >
        limits.unverifiedPercent * unverified
    ) {
      coldMode = "verifiedOnly";
    }

    return {
      coldSent,
      followupsSent,
      coldReserved,
      followupsReserved,
      bounced,
      verified,
      verifiedBounced,
      allSent,
      allBounced,
      coldMode,
      coldCap: limits.coldCap,
      followupCap: limits.followupCap,
      followupOpen:
        followupsSent + followupsReserved + dryFollowup < limits.followupCap,
    };
  }
}

export function isOptedOut(
  list: string,
  address: string,
  domain: string,
): boolean {
  return list.split(/\r?\n/).some((line) => {
    const entry = line.split("\t")[0]?.trim().toLowerCase();
    return Boolean(
      entry &&
      !entry.startsWith("#") &&
      (entry === address ||
        (!entry.includes("@") &&
          (entry === domain || domain.endsWith(`.${entry}`)))),
    );
  });
}
