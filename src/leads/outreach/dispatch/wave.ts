import "server-only";

import { randomInt, randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";

import type { verifyPublicEvidence } from "./evidence";
import { type PacingLimits, utcDay, type WaveKind } from "./ledger";
import {
  finalDispatch,
  type tryOutreachSendLock,
  type withOutreachLock,
} from "./protocol";
import {
  noteScheduledAttempt,
  scheduledMarker,
  scheduledSendTime,
} from "./schedule";
import {
  appendDurable,
  archiveDeferred,
  deferItems,
  type Draft,
  ledgerLine,
  optionalControlFile,
  type OutreachPaths,
  type QueueItem,
  readDeferred,
  readDraft,
  readOptional,
  readQueue,
  readState,
  sourceDate,
  stopFileExists,
  stopFilePaths,
} from "./state";
import {
  localVerification,
  type verifyAddress,
  writeVerificationCache,
} from "./verification";

const hour = 3_600_000;
const followupMinAge = 72 * hour;

export interface WaveInput {
  source: string;
  skip?: string | undefined;
  execute: boolean;
  scheduled?: boolean | undefined;
  strictWindow?: boolean | undefined;
  stopFile?: string | undefined;
  overdueFirstTouch?: string | undefined;
  verificationCache?: string | undefined;
}

export type WaveStop =
  | "complete"
  | "stopped"
  | "sendLockBusy"
  | "coldCap"
  | "hardStop"
  | "trickleCap"
  | "followupCap"
  | "hourlyCap"
  | "mailboxUnavailable"
  | "deliveryUncertain"
  | "ledgerUncertain";

interface PreparedMail {
  id: string;
  accept: () => Promise<boolean>;
  account: () => Promise<void>;
  finish: () => Promise<{ sentCopy: boolean; crm: boolean }>;
}

type MailInspection =
  | { status: "clear"; sentAt: number; references: string[] }
  | { status: "missing" | "answered" | "unavailable" };

export interface WaveDeps {
  paths: OutreachPaths;
  limits: PacingLimits;
  now: () => Date;
  sleep: (ms: number) => Promise<void>;
  signal?: AbortSignal | undefined;
  sender: string | null;
  verify: typeof verifyAddress;
  verifyEvidence: typeof verifyPublicEvidence;
  originalTimes: (
    drafts: { address: string; parent: string }[],
  ) => Promise<Map<string, number> | null>;
  inspect: (draft: Draft) => Promise<MailInspection>;
  prepare: (
    kind: WaveKind,
    draft: Draft,
    references: string[],
  ) => Promise<PreparedMail | "blocked" | "hourlyCap" | "mailboxUnavailable">;
  withLock: typeof withOutreachLock;
  trySendLock: typeof tryOutreachSendLock;
}

type Step =
  | { outcome: "skipped" | "ready" | "verifiedReady" }
  | { outcome: "stop"; reason: WaveStop }
  | { outcome: "sent"; mail: PreparedMail; recorded: boolean };

interface WaveResult {
  result: WaveStop;
  queued: number;
  ready: number;
  skipped: number;
  sent: number;
  held: number;
  deferred: number;
  sentCopyFailures: number;
  crmFailures: number;
}

function emptyWave(): WaveResult {
  return {
    result: "complete",
    queued: 0,
    ready: 0,
    skipped: 0,
    sent: 0,
    held: 0,
    deferred: 0,
    sentCopyFailures: 0,
    crmFailures: 0,
  };
}

export async function runWave(
  kind: WaveKind,
  input: WaveInput,
  deps: WaveDeps,
): Promise<WaveResult | null> {
  const { paths, limits, now, sleep } = deps;
  const sourceDay = sourceDate(kind, input.source);
  const ownQueue = await readQueue(paths.root, kind, input.source);
  if (!sourceDay || !ownQueue) {
    return null;
  }

  const scheduled =
    ownQueue.timer || (kind === "followup" && input.scheduled === true);
  const strictWindow =
    kind === "followup" && scheduled && input.strictWindow === true;
  const maxAge = (strictWindow ? 96 : 120) * hour;
  const marker = scheduled ? scheduledMarker(paths) : null;
  const stopFiles = stopFilePaths(paths.root, input.stopFile);
  if (!stopFiles) {
    return null;
  }
  if (scheduled) {
    stopFiles.push("runners/stop-outreach");
  }
  const stopped = async (files: string[]): Promise<boolean> =>
    (
      await Promise.all(files.map((file) => stopFileExists(paths.root, file)))
    ).some(Boolean);
  const active = async (): Promise<boolean> =>
    !deps.signal?.aborted &&
    (!input.execute || !scheduled || utcDay(now()) === sourceDay) &&
    !(await stopped(stopFiles));
  const result = emptyWave();
  if (!(await active())) {
    result.result = "stopped";
    return result;
  }

  const initialDay = utcDay(now());
  const deferred = scheduled ? [] : await readDeferred(paths, kind, initialDay);
  const queue = [
    ...deferred.flatMap((file) => file.items),
    ...ownQueue.items,
  ].map((item) => ({
    item,
    due: 0,
  }));
  const skipped = new Set((input.skip ?? "").toLowerCase().split(/[\s,]+/));
  const seenItems = new Set<string>();
  const seenAddresses = new Set<string>();
  const cachePath = input.verificationCache
    ? await optionalControlFile(paths.root, input.verificationCache)
    : join(paths.root, "verifier", "cache.json");
  if (!cachePath) {
    return null;
  }

  if (input.execute) {
    if (!deps.sender) {
      result.result = "mailboxUnavailable";
      return result;
    }
    await mkdir(join(paths.deferred, "claimed"), {
      recursive: true,
      mode: 0o700,
    });
    const check = await deps.trySendLock(paths.deferred, () =>
      Promise.resolve(),
    );
    if (!check.acquired) {
      result.result = "sendLockBusy";
      return result;
    }
  }

  if (input.execute && kind === "followup") {
    const drafts = [];
    for (const entry of queue) {
      const draft = await readDraft(paths.root, kind, entry.item);
      if (draft) {
        drafts.push({ address: draft.address, parent: draft.parent, entry });
      }
    }
    const times = drafts.length
      ? await deps.originalTimes(
          drafts.map(({ address, parent }) => ({ address, parent })),
        )
      : new Map<string, number>();
    if (!times) {
      result.result = "mailboxUnavailable";
      return result;
    }
    for (const { address, parent, entry } of drafts) {
      const time = times.get(`${address}\n${parent}`);
      entry.due = time === undefined ? 0 : time + followupMinAge;
    }
    queue.sort(
      (a, b) =>
        Number(b.item.deferred) - Number(a.item.deferred) || a.due - b.due,
    );
  }

  let verifiedReady = 0;
  result.queued = queue.length;
  const waitUntil = async (target: number): Promise<boolean> => {
    while (now().getTime() < target) {
      if (!(await active())) {
        return false;
      }
      await sleep(Math.min(5000, target - now().getTime()));
    }
    return await active();
  };

  const holdCold = async (item: QueueItem, reason: string): Promise<void> => {
    if (!input.execute || !ownQueue.timer || !marker) {
      return;
    }
    const holdPath = join(dirname(marker), "cold-holds.tsv");
    await deps.withLock(paths.deferred, async () => {
      await mkdir(dirname(holdPath), { recursive: true, mode: 0o700 });
      const prefix = `${item.source}\t${item.file}\t`;
      if (
        !(await readOptional(holdPath))
          ?.split(/\r?\n/)
          .some((line) => line.startsWith(prefix))
      ) {
        await appendDurable(holdPath, prefix + reason);
      }
    });
  };

  let index = 0;
  for (; index < queue.length; index++) {
    const entry = queue[index];
    if (!entry) {
      continue;
    }
    if (!(await active())) {
      result.result = "stopped";
      break;
    }
    const { item, due } = entry;
    const rowStops = item.stopFiles ?? [];
    if (
      (await stopped(rowStops)) ||
      (input.execute &&
        strictWindow &&
        (!due ||
          now().getTime() < due ||
          now().getTime() >= due + maxAge - followupMinAge))
    ) {
      result.skipped++;
      continue;
    }
    const key = `${item.source}\t${item.file}`;
    if (
      seenItems.has(key) ||
      ((!item.deferred || kind === "cold") &&
        skipped.has(item.file.slice(0, -4).toLowerCase()))
    ) {
      result.skipped++;
      continue;
    }
    seenItems.add(key);

    const draft = await readDraft(paths.root, kind, item);
    if (!draft || seenAddresses.has(draft.address)) {
      result.skipped++;
      continue;
    }

    const readDay = input.execute
      ? utcDay(now())
      : scheduled
        ? sourceDay
        : initialDay;
    const state = await readState(paths);
    if (
      !eligible(
        kind,
        item,
        draft,
        readDay,
        state,
        scheduled ? input.overdueFirstTouch : undefined,
      )
    ) {
      result.skipped++;
      continue;
    }

    const requireEvidence = ownQueue.timer || draft.requiresLiveEvidence;
    if (
      requireEvidence &&
      (!input.execute ||
        !(await deps.verifyEvidence(
          draft.emailUrl,
          draft.hookUrl,
          draft.address,
        )))
    ) {
      result.held++;
      await holdCold(item, "public evidence unavailable");
      if (input.execute && item.deferred) {
        result.result = "stopped";
        break;
      }
      continue;
    }

    const holdFile = await readOptional(join(paths.root, "HOLD-MS-UNTIL"));
    const holdMicrosoft = readDay < (holdFile?.trim() ?? "");
    const checkedAt = now();
    const verification = await deps.verify({
      ...state,
      address: draft.address,
      now: checkedAt,
      cachePath,
      sender: input.execute ? deps.sender : null,
      holdMicrosoft,
      fresh: requireEvidence || strictWindow,
    });
    if (input.execute && !input.verificationCache) {
      await deps.withLock(paths.deferred, () =>
        writeVerificationCache(
          cachePath,
          draft.address,
          checkedAt,
          verification,
        ),
      );
    }
    if (verification.status === "fail") {
      if (verification.reason === "domainHold") {
        result.held++;
        if (input.execute && kind === "cold") {
          await deps.withLock(paths.deferred, async () => {
            const path = join(paths.root, "held-ms.txt");
            const line = `${join(paths.root, item.source)}\t${item.file}`;
            if (!(await readOptional(path))?.split(/\r?\n/).includes(line)) {
              await appendDurable(path, line);
            }
          });
        }
      } else {
        result.skipped++;
        if (requireEvidence) {
          await holdCold(item, "address fail");
        }
      }
      continue;
    }

    if (input.execute && verification.reason === "dnsUnavailable") {
      result.result = "mailboxUnavailable";
      break;
    }
    if (
      input.execute &&
      requireEvidence &&
      verification.status !== "verified"
    ) {
      result.held++;
      await holdCold(item, "address unverified");
      if (item.deferred) {
        result.result = "stopped";
        break;
      }
      continue;
    }
    if (input.execute && kind === "followup") {
      if (!due) {
        result.skipped++;
        continue;
      }
      if (!(await waitUntil(due))) {
        result.result = "stopped";
        break;
      }
    }

    const step = async (): Promise<Step> => {
      if (!(await active())) {
        return { outcome: "stop", reason: "stopped" };
      }
      if (await stopped(rowStops)) {
        return { outcome: "skipped" };
      }
      if (
        input.execute &&
        marker &&
        !(await waitUntil(await scheduledSendTime(marker)))
      ) {
        return { outcome: "stop", reason: "stopped" };
      }
      if (await stopped(rowStops)) {
        return { outcome: "skipped" };
      }
      const sendDay = input.execute ? utcDay(now()) : readDay;
      const snapshot = input.execute ? await readState(paths) : state;
      if (
        !eligible(
          kind,
          item,
          draft,
          sendDay,
          snapshot,
          scheduled ? input.overdueFirstTouch : undefined,
        )
      ) {
        return { outcome: "skipped" };
      }
      if (
        input.execute &&
        !holdMicrosoft &&
        sendDay <
          ((await readOptional(join(paths.root, "HOLD-MS-UNTIL")))?.trim() ??
            "")
      ) {
        return { outcome: "stop", reason: "stopped" };
      }
      const gate = snapshot.ledger.pacing(
        sendDay,
        limits,
        input.execute ? result.sent : result.ready,
        kind === "cold" ? result.ready : 0,
        verifiedReady,
        kind === "followup" ? result.ready : 0,
      );

      const verified = verification.status === "verified";
      if (kind === "cold") {
        if (
          gate.coldMode === "coldCap" ||
          gate.coldMode === "hardStop" ||
          gate.coldMode === "trickleCap"
        ) {
          return { outcome: "stop", reason: gate.coldMode };
        }
        if (
          !verified &&
          (gate.coldMode === "trickle" || gate.coldMode === "verifiedOnly")
        ) {
          return { outcome: "skipped" };
        }
      } else if (!gate.followupOpen) {
        return { outcome: "stop", reason: "followupCap" };
      } else if (scheduled && input.execute && !verified) {
        return { outcome: "skipped" };
      }

      if (!input.execute) {
        return { outcome: verified ? "verifiedReady" : "ready" };
      }

      let references: string[] = [];
      let expiresAt = Number.POSITIVE_INFINITY;
      if (kind === "followup") {
        const match = await deps.inspect(draft);
        if (match.status === "unavailable") {
          return { outcome: "stop", reason: "mailboxUnavailable" };
        }
        if (match.status !== "clear") {
          return { outcome: "skipped" };
        }
        const age = now().getTime() - match.sentAt;
        if (age < followupMinAge || (scheduled && age >= maxAge)) {
          return { outcome: "skipped" };
        }
        references = match.references;
        if (scheduled) {
          expiresAt = match.sentAt + maxAge;
        }
      }

      const mail = await deps.prepare(kind, draft, references);
      if (mail === "blocked") {
        return { outcome: "skipped" };
      }
      if (typeof mail === "string") {
        return { outcome: "stop", reason: mail };
      }
      if (!(await active()) || sendDay !== utcDay(now())) {
        return { outcome: "stop", reason: "stopped" };
      }

      const finalState = await readState(paths);
      if (
        !eligible(
          kind,
          item,
          draft,
          sendDay,
          finalState,
          scheduled ? input.overdueFirstTouch : undefined,
        )
      ) {
        return { outcome: "skipped" };
      }
      const shared = await finalDispatch({
        kind,
        address: draft.address,
        log: finalState.log,
        optOuts: finalState.optOuts,
        archive: finalState.archive,
        day: sendDay,
        deferred: item.deferred,
        overdue: scheduled ? input.overdueFirstTouch : undefined,
      });
      if (!(await active()) || sendDay !== utcDay(now())) {
        return { outcome: "stop", reason: "stopped" };
      }
      if (
        shared !== "open" ||
        (await stopped(rowStops)) ||
        now().getTime() >= expiresAt
      ) {
        return { outcome: "skipped" };
      }
      if (marker) {
        await noteScheduledAttempt(marker, now());
      }
      const id = randomUUID();
      const verifiedCold = kind === "cold" && verified;
      const pending = kind === "cold" ? "PENDING-COLD" : "PENDING-FOLLOWUP";
      await appendDurable(
        paths.sentLog,
        ledgerLine(sendDay, draft, id, pending, verifiedCold, mail.id),
      );
      let attemptedAt: Date | undefined;
      try {
        const accepted = await mail.accept();
        attemptedAt = now();
        if (!accepted) {
          return { outcome: "stop", reason: "deliveryUncertain" };
        }
        const sent = kind === "cold" ? "SENT" : "SENT-FOLLOWUP";
        const recorded = await appendDurable(
          paths.sentLog,
          ledgerLine(sendDay, draft, id, sent, verifiedCold),
        ).then(
          () => true,
          () => false,
        );
        await mail.account();
        return { outcome: "sent", mail, recorded };
      } finally {
        if (marker) {
          await noteScheduledAttempt(marker, attemptedAt ?? now());
        }
      }
    };

    const attempted = input.execute
      ? await deps.trySendLock(paths.deferred, step)
      : { acquired: true, value: await step() };
    if (!attempted.acquired || !attempted.value) {
      result.result = "sendLockBusy";
      break;
    }
    const next = attempted.value;
    if (next.outcome === "stop") {
      result.result = next.reason;
      break;
    }
    if (next.outcome === "sent") {
      seenAddresses.add(draft.address);
      result.sent++;
      const finalized = await next.mail.finish();
      result.sentCopyFailures += Number(!finalized.sentCopy);
      result.crmFailures += Number(!finalized.crm);
      if (!next.recorded) {
        result.result = "ledgerUncertain";
        break;
      }
      if (
        !marker &&
        index + 1 < queue.length &&
        !(await waitUntil(
          now().getTime() +
            randomInt(30, kind === "cold" && !requireEvidence ? 91 : 61) * 1000,
        ))
      ) {
        result.result = "stopped";
        break;
      }
    } else if (next.outcome === "ready" || next.outcome === "verifiedReady") {
      seenAddresses.add(draft.address);
      result.ready++;
      verifiedReady += Number(next.outcome === "verifiedReady");
    } else {
      result.skipped++;
    }
  }

  const deferRemainder =
    !scheduled &&
    ["coldCap", "hardStop", "trickleCap", "followupCap", "hourlyCap"].includes(
      result.result,
    );
  if (deferRemainder) {
    const remaining = queue.slice(index).map(({ item }) => item);
    result.deferred = remaining.length;
    if (input.execute) {
      await deps.withLock(paths.deferred, async () => {
        await deferItems(paths, kind, utcDay(now()), remaining);
        await archiveDeferred(paths, deferred, randomUUID());
      });
    }
  } else if (
    input.execute &&
    result.result === "complete" &&
    deferred.length > 0
  ) {
    await deps.withLock(paths.deferred, () =>
      archiveDeferred(paths, deferred, randomUUID()),
    );
  }
  return result;
}

function eligible(
  kind: WaveKind,
  item: QueueItem,
  draft: Draft,
  day: string,
  state: Awaited<ReturnType<typeof readState>>,
  overdue: string | undefined,
): boolean {
  const { address } = draft;
  return (
    !localVerification(address, state.optOuts, state.ledger) &&
    (kind === "cold"
      ? !state.ledger.previouslyContacted(address)
      : state.ledger.canFollowUp(address, day, item.deferred, overdue))
  );
}
