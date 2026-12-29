import { afterEach, describe, expect, it, spyOn } from "bun:test";
import * as childProcess from "node:child_process";
import { mkdir, mkdtemp, readFile, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Readable, Writable } from "node:stream";

import { verifyPublicEvidence } from "./evidence";
import { OutreachLedger, type PacingLimits } from "./ledger";
import pacingDefinition from "./pacing/definition";
import {
  finalDispatch,
  tryOutreachSendLock,
  withOutreachLock,
} from "./protocol";
import { scanColdRecipients } from "./scan";
import { scheduledMarker } from "./schedule";
import batchDefinition from "./send-batch/definition";
import followupsDefinition from "./send-followups/definition";
import type { OutreachPaths } from "./state";
import { verifyAddress, writeVerificationCache } from "./verification";
import verifyDefinition from "./verify-address/definition";
import { runWave, type WaveDeps } from "./wave";

const limits: PacingLimits = {
  coldCap: 300,
  followupCap: 150,
  windowDays: 3,
  softPercent: 3,
  softMin: 30,
  hardPercent: 6,
  hardMin: 20,
  unverifiedPercent: 10,
  tricklePerWave: 20,
};
const day = "2026-01-08";
const time = Date.parse(`${day}T12:00:00Z`);
const hour = 3_600_000;
const coldSource = `queue-${day}-batch-1.txt`;
const followupSource = `followups-${day}`;
const tempRoots: string[] = [];

function addr(name: string, domain = "outreach.test"): string {
  return `${name}@${domain}`;
}

function row(
  date: string,
  address: string,
  note = "demo [v=ok]",
  status = "SENT",
  subject = "Fixture",
): string {
  return [date, note, address, "Fixture", subject, status].join("\t");
}

afterEach(() => {
  for (const root of tempRoots.splice(0)) {
    childProcess.execFileSync("find", [root, "-delete"]);
  }
});

async function fixture(
  log = "",
  optOuts = "",
  legacy = "",
): Promise<OutreachPaths> {
  const root = await mkdtemp(join(tmpdir(), "outreach-dispatch-"));
  tempRoots.push(root);
  const sentLog = join(root, "sent-log");
  const deferred = join(root, "deferred");
  const legacyArchive = join(root, "old-sent.txt");
  await Promise.all([
    writeFile(sentLog, log),
    writeFile(join(root, "do-not-contact.txt"), optOuts),
    writeFile(legacyArchive, legacy),
    mkdir(deferred),
    mkdir(join(root, "verifier")),
    mkdir(join(root, `queue-${day}`)),
    mkdir(join(root, followupSource)),
  ]);
  return { root, sentLog, deferred, legacyArchive };
}

async function draft(
  paths: OutreachPaths,
  name: string,
  address: string,
  parent?: string,
): Promise<void> {
  const folder = parent ? followupSource : `queue-${day}`;
  const header = parent ? `\nIn-Reply-To: ${parent}` : "";
  await writeFile(
    join(paths.root, folder, `${name}.txt`),
    `To: ${address}\nSubject: Fixture${header}\n\nFixture body\n`,
  );
}

function fixtureDeps(paths: OutreachPaths): WaveDeps {
  let clock = time;
  return {
    paths,
    limits,
    now: () => new Date(clock),
    sleep: (ms) => {
      clock += ms;
      return Promise.resolve();
    },
    sender: addr("sender"),
    verify: (data) => verifyAddress({ ...data, sender: null }),
    verifyEvidence: () => Promise.resolve(false),
    originalTimes: (drafts) =>
      Promise.resolve(
        new Map(
          drafts.map(({ address, parent }) => [
            `${address}\n${parent}`,
            time - 73 * hour,
          ]),
        ),
      ),
    inspect: () =>
      Promise.resolve({
        status: "clear",
        sentAt: time - 73 * hour,
        references: [],
      }),
    prepare: () =>
      Promise.resolve({
        id: `<${addr("message")}>`,
        accept: () => Promise.resolve(true),
        account: () => Promise.resolve(),
        finish: () => Promise.resolve({ sentCopy: true, crm: true }),
      }),
    withLock: withOutreachLock,
    trySendLock: async (dir, work) => ({
      acquired: true,
      value: await withOutreachLock(dir, work),
    }),
  };
}

describe("outreach endpoint metadata", () => {
  it("resolves all four short titles in all ten locale dictionaries", () => {
    const endpoints = [
      pacingDefinition.GET,
      verifyDefinition.POST,
      batchDefinition.POST,
      followupsDefinition.POST,
    ];
    const locales = [
      "en-US",
      "de-DE",
      "es-ES",
      "fr-FR",
      "hi-IN",
      "id-ID",
      "it-IT",
      "pl-PL",
      "pt-BR",
      "sk-SK",
    ] as const;
    for (const endpoint of endpoints) {
      expect(endpoint.titleShort).toMatch(/^[a-z]+\.titleShort$/);
      for (const locale of locales) {
        const { t } = endpoint.scopedTranslation.scopedT(locale);
        expect(t(endpoint.titleShort)).not.toBe(endpoint.titleShort);
      }
    }
  });
});

describe("outreach subprocesses", () => {
  it("passes a multiline UTF-8 ledger to Python while holding the real lock", async () => {
    const address = addr("partner");
    const paths = await fixture();
    const log = `# État de la livraison\n${row(day, address)}\n`;
    const outcome = await withOutreachLock(paths.deferred, () =>
      finalDispatch({ kind: "cold", address, log, optOuts: "", archive: "" }),
    );

    expect(outcome).toBe("duplicate");
  });

  it("fails closed when the launched helper cannot open its lock", async () => {
    const paths = await fixture();
    const work = (): Promise<string> => Promise.resolve("unexpected lock");
    await expect(
      withOutreachLock(join(paths.root, "missing"), work),
    ).rejects.toThrow("Cannot acquire shared outreach lock");
  });

  it("fails closed on a stdin error from a launched child", async () => {
    const paths = await fixture();
    const lockProcess: {
      spawn(
        command: string,
        args: readonly string[],
        options: childProcess.SpawnOptionsWithStdioTuple<
          "pipe",
          "pipe",
          "ignore"
        >,
      ): childProcess.ChildProcessByStdio<Writable, Readable, null>;
    } = childProcess;
    const realSpawn = lockProcess.spawn.bind(lockProcess);
    let stdinFailed = false;
    const spawn = spyOn(lockProcess, "spawn").mockImplementation(
      (_command, _args, options) => {
        const child = realSpawn(
          "python3",
          [
            "-I",
            "-c",
            "import sys; print('Fixture diagnostic', file=sys.stderr); sys.stdin.buffer.read()",
          ],
          options,
        );
        expect(child.stderr).toBeNull();
        child.stdin.once("error", () => {
          stdinFailed = true;
        });
        queueMicrotask(() =>
          child.stdin.destroy(new Error("Fixture stdin failure")),
        );
        return child;
      },
    );
    try {
      const work = (): Promise<string> => Promise.resolve("unexpected lock");
      await expect(withOutreachLock(paths.deferred, work)).rejects.toThrow(
        /^Cannot acquire shared outreach lock$/,
      );
      expect(stdinFailed).toBe(true);
      expect(spawn).toHaveBeenCalledTimes(1);
    } finally {
      spawn.mockRestore();
    }
  });
});

describe("outreach sent log", () => {
  it("counts UTC first touches and matches late bounces to verified sends", () => {
    const rows = Array.from({ length: 40 }, (_, i) =>
      row(day, addr(`account${i}`)),
    );
    rows.push(
      row(day, addr("reply"), "REPLY fixture", "SENT", "Re: Fixture"),
      row(day, addr("follow"), "FOLLOWUP", "SENT-FOLLOWUP"),
      row("2026-01-07", addr("legacy"), "untagged"),
      row("2026-01-12", addr("account0"), "BOUNCE", "BOUNCED"),
      `BOUNCE 2026-01-12 ${addr("account1")} mailbox missing`,
      row("2026-01-01", addr("older")),
      `BOUNCE ${day} ${addr("older")} mailbox missing`,
    );
    const ledger = new OutreachLedger(rows.join("\n"));
    expect(ledger.pacing(day, limits)).toMatchObject({
      coldSent: 40,
      followupsSent: 1,
      bounced: 1,
      verified: 40,
      verifiedBounced: 2,
      allSent: 41,
      allBounced: 2,
      coldMode: "trickle",
    });
    expect(ledger.pacing(day, limits, 20).coldMode).toBe("trickleCap");
    expect(ledger.pacing(day, { ...limits, hardPercent: 4 }).coldMode).toBe(
      "hardStop",
    );
    expect(ledger.pacing(day, { ...limits, coldCap: 40 }).coldMode).toBe(
      "coldCap",
    );
    expect(ledger.pacing("2026-01-15", limits).coldMode).toBe("open");
  });

  it("blocks prior correspondence and bounce notes and honors the narrow five-day exception", () => {
    const previously = addr("previously");
    const bounced = addr("bounced");
    const pending = addr("pending");
    const overdue = addr("overdue");
    const eligible = addr("eligible");
    const ledger = new OutreachLedger(
      [
        row("2026-01-04", previously),
        row("2026-01-07", previously, "REPLY", "SENT", "Re: Fixture"),
        row("2026-01-04", bounced),
        `BOUNCE 2026-01-07 ${bounced} mailbox missing`,
        row("2026-01-04", pending),
        row(day, pending, "FOLLOWUP [dispatch=aaaa]", "PENDING-FOLLOWUP"),
        row("2026-01-03", overdue),
        row("2026-01-04", eligible).replaceAll("\t", "\\t"),
        row("2026-01-04", eligible),
      ].join("\n"),
    );
    expect(ledger.canFollowUp(previously, day, false)).toBe(false);
    expect(ledger.canFollowUp(bounced, day, false)).toBe(false);
    expect(ledger.canFollowUp(pending, day, false)).toBe(false);
    expect(ledger.canFollowUp(overdue, day, false)).toBe(false);
    expect(ledger.canFollowUp(overdue, day, false, "2026-01-03")).toBe(true);
    expect(ledger.canFollowUp(overdue, day, true)).toBe(true);
    expect(ledger.canFollowUp(eligible, day, false)).toBe(true);
    expect(ledger.pacing(day, { ...limits, followupCap: 1 }).followupOpen).toBe(
      false,
    );
  });

  it("checks suppression and bounce evidence ahead of unexpired verifier results", async () => {
    const address = addr("person", "sub.blocked.test");
    const previous = addr("other");
    const paths = await fixture();
    const cachePath = join(paths.root, "verifier", "cache.json");
    await writeFile(
      cachePath,
      JSON.stringify({
        [address]: { status: "verified", ts: time / 1000 },
        [previous]: { status: "verified", ts: time / 1000 },
      }),
    );
    const verify = (value: string, now: number) =>
      verifyAddress({
        address: value,
        now: new Date(now),
        cachePath,
        sender: null,
        holdMicrosoft: false,
        optOuts: "# Header\nBLOCKED.TEST\toperator opt-out",
        ledger: new OutreachLedger(
          `BOUNCE 2026-01-07 ${addr("another")} server dead`,
        ),
      });
    expect(await verify(address, time)).toEqual({
      status: "fail",
      reason: "optOut",
    });
    expect(await verify(previous, time)).toEqual({
      status: "fail",
      reason: "bounced",
    });
    const clean = addr("clean", "different.test");
    await writeVerificationCache(cachePath, clean, new Date(time), {
      status: "verified",
      reason: "confirmed",
    });
    expect(await verify(clean, time)).toEqual({
      status: "verified",
      reason: "cache",
    });
    expect(await verify(clean, time + 72 * hour)).toEqual({
      status: "unverified",
      reason: "offline",
    });
    await writeVerificationCache(cachePath, clean, new Date(time + 1_000), {
      status: "fail",
      reason: "noMx",
      domainFailure: true,
    });
    const sameDomain = addr("another", "different.test");
    expect(await verify(sameDomain, time + 1_000)).toEqual({
      status: "fail",
      reason: "cache",
    });
    expect(await verify(sameDomain, time + 1_000 + 14 * 24 * hour)).toEqual({
      status: "unverified",
      reason: "offline",
    });
    expect(await verify(addr("bad", "outlook.test"), time)).toEqual({
      status: "unverified",
      reason: "offline",
    });
  });
});

describe("offline outreach waves", () => {
  it("rejects timer manifests before consuming any plain or scheduled queue rows", async () => {
    const paths = await fixture();
    await draft(paths, "one", addr("one"));
    await writeFile(
      join(paths.root, coldSource),
      `one.txt\n${coldSource}\tone.txt\tSTOP\n`,
    );
    const deps = fixtureDeps(paths);
    for (const execute of [false, true]) {
      expect(
        await runWave("cold", { source: coldSource, execute }, deps),
      ).toBeNull();
    }
    expect(await readFile(paths.sentLog, "utf8")).toBe("");
    expect(await readdir(paths.deferred)).toEqual([]);
  });

  it("validates the public recipient and hook with offline pages", async () => {
    const source = "https://source.test/contact";
    const hook = "https://source.test/hook";
    const target = addr("creator");
    const pages = new Map([
      [source, '<a href="mailto:creator%40outreach.test">Contact</a>'],
      [hook, "<title>Editorial coverage</title>"],
    ]);
    const page = (url: string): Promise<string | null> =>
      Promise.resolve(pages.get(url) ?? null);
    expect(await verifyPublicEvidence(source, hook, target, page)).toBe(true);
    expect(await verifyPublicEvidence(source, hook, addr("other"), page)).toBe(
      false,
    );
    expect(await verifyPublicEvidence(source, source, target, page)).toBe(true);
    pages.set(hook, "<title>404 not found</title>");
    expect(await verifyPublicEvidence(source, hook, target, page)).toBe(false);
    expect(
      await verifyPublicEvidence(source, "file:///private", target, page),
    ).toBe(false);
    expect(
      await verifyPublicEvidence(
        source,
        "http://127.0.0.1/private",
        target,
        page,
      ),
    ).toBe(false);
    pages.set(source, "mailto:creator@outreach.test.evil.test");
    expect(await verifyPublicEvidence(source, source, target, page)).toBe(
      false,
    );
  });

  it("uses render-only evidence for the legacy public YouTube URL shapes", async () => {
    const source = "https://www.youtube.com/@creator/about";
    const hook = "https://www.youtube.com/watch?v=abcdefghijk";
    const target = addr("creator");
    const calls: string[][] = [];
    const readPage = () => Promise.resolve(null);
    const render = (url: string, address: string): Promise<boolean> => {
      calls.push([url, address]);
      return Promise.resolve(true);
    };
    expect(
      await verifyPublicEvidence(source, hook, target, readPage, render),
    ).toBe(true);
    expect(calls).toEqual([
      [source, target],
      [hook, ""],
    ]);
    expect(
      await verifyPublicEvidence(
        "https://www.youtube.com/redirect",
        hook,
        target,
        readPage,
        render,
      ),
    ).toBe(false);
    expect(calls).toHaveLength(2);
  });

  it("runs a timer manifest with row stops, source attribution and fresh proof", async () => {
    const history = addr("already");
    const paths = await fixture("", "suppressed.test", history);
    const original = `queue-${day}-batch-7.txt`;
    await Promise.all([
      writeFile(join(paths.root, "stop-stopped"), ""),
      ...[
        "stopped",
        "already",
        "blocked",
        "unverified",
        "winner",
        "duplicate",
      ].map((name) =>
        draft(
          paths,
          name,
          name === "blocked"
            ? addr(name, "sub.suppressed.test")
            : name === "duplicate"
              ? addr("winner")
              : addr(name),
        ),
      ),
    ]);
    const names = [
      "stopped",
      "already",
      "blocked",
      "unverified",
      "winner",
      "duplicate",
    ];
    await writeFile(
      join(paths.root, coldSource),
      names
        .map(
          (name) =>
            `${original}\t${name}.txt\t${join(paths.root, name === "stopped" ? "stop-stopped" : "stop-running")}\n`,
        )
        .join(""),
    );
    const deps = fixtureDeps(paths);
    deps.verifyEvidence = () => Promise.resolve(true);
    deps.verify = ({ address, fresh }) => {
      expect(fresh).toBe(true);
      return Promise.resolve(
        address === addr("unverified")
          ? { status: "unverified", reason: "catchAll" }
          : { status: "verified", reason: "confirmed" },
      );
    };
    const prepare = spyOn(deps, "prepare");
    expect(
      await runWave("cold", { source: coldSource, execute: false }, deps),
    ).toMatchObject({
      queued: 6,
      held: 3,
      skipped: 3,
      sent: 0,
    });
    expect(
      await runWave("cold", { source: coldSource, execute: true }, deps),
    ).toMatchObject({
      queued: 6,
      held: 1,
      skipped: 4,
      sent: 1,
    });
    expect(await readFile(paths.sentLog, "utf8")).toContain(
      `utm_campaign=queue-${day}-b7`,
    );
    expect(prepare).toHaveBeenCalledTimes(1);
    expect(
      await runWave("cold", { source: coldSource, execute: true }, deps),
    ).toMatchObject({ sent: 0 });
    expect(
      await readFile(
        join(paths.root, "runners", ".wave-state", "cold-holds.tsv"),
        "utf8",
      ),
    ).toBe(`${original}\tunverified.txt\taddress unverified\n`);
  });

  it("shares the legacy attempt marker between cold and follow-up waves", async () => {
    const paths = await fixture(row("2026-01-04", addr("followup")));
    await draft(paths, "cold", addr("cold"));
    await draft(paths, "followup", addr("followup"), `<${addr("parent")}>`);
    await writeFile(
      join(paths.root, coldSource),
      `${coldSource}\tcold.txt\tstop-cold\n`,
    );
    const deps = fixtureDeps(paths);
    deps.verifyEvidence = () => Promise.resolve(true);
    deps.verify = () =>
      Promise.resolve({ status: "verified", reason: "confirmed" });
    expect(
      await runWave("cold", { source: coldSource, execute: true }, deps),
    ).toMatchObject({ sent: 1 });
    const target =
      Number(await readFile(scheduledMarker(paths), "utf8")) * 1000;
    expect(target).toBeGreaterThanOrEqual(time + 30_000);
    expect(target).toBeLessThanOrEqual(time + 60_000);

    const prepare = deps.prepare;
    deps.prepare = (...args) => {
      expect(deps.now().getTime()).toBe(target);
      return prepare(...args);
    };
    expect(
      await runWave(
        "followup",
        {
          source: followupSource,
          execute: true,
          scheduled: true,
          strictWindow: true,
        },
        deps,
      ),
    ).toMatchObject({ sent: 1 });
    expect(
      Number(await readFile(scheduledMarker(paths), "utf8")) * 1000,
    ).toBeGreaterThanOrEqual(target + 30_000);
  });

  it("honors any stop file and skips too-early or expired strict follow-ups", async () => {
    const paths = await fixture(
      ["early", "expired", "ready"]
        .map((name) => row("2026-01-04", addr(name)))
        .join("\n"),
    );
    const parent = `<${addr("parent")}>`;
    await Promise.all(
      ["early", "expired", "ready"].map((name) =>
        draft(paths, name, addr(name), parent),
      ),
    );
    await writeFile(join(paths.root, "stop-two"), "");
    const deps = fixtureDeps(paths);
    deps.originalTimes = () =>
      Promise.resolve(
        new Map([
          [`${addr("early")}\n${parent}`, time - 72 * hour + 1],
          [`${addr("expired")}\n${parent}`, time - 96 * hour],
          [`${addr("ready")}\n${parent}`, time - 72 * hour],
        ]),
      );
    deps.inspect = () =>
      Promise.resolve({
        status: "clear",
        references: [],
        sentAt: time - 72 * hour,
      });
    deps.verify = ({ fresh }) => {
      expect(fresh).toBe(true);
      return Promise.resolve({ status: "verified", reason: "confirmed" });
    };
    const verify = spyOn(deps, "verify");
    const input = {
      source: followupSource,
      execute: true,
      scheduled: true,
      strictWindow: true,
    };
    expect(
      await runWave(
        "followup",
        { ...input, stopFile: "stop-one, stop-two" },
        deps,
      ),
    ).toMatchObject({ result: "stopped", sent: 0 });
    expect(verify).not.toHaveBeenCalled();
    expect(await runWave("followup", input, deps)).toMatchObject({
      sent: 1,
      skipped: 2,
    });
    expect(verify).toHaveBeenCalledTimes(1);
    expect(deps.now().getTime()).toBe(time);
  });

  it("stops a scheduled follow-up when a stop file arrives during pacing", async () => {
    const paths = await fixture(row("2026-01-04", addr("ready")));
    await draft(paths, "ready", addr("ready"), `<${addr("parent")}>`);
    const marker = scheduledMarker(paths);
    await mkdir(join(paths.root, "runners", ".wave-state"), {
      recursive: true,
    });
    const recorded = String((time + 30_000) / 1000);
    await writeFile(marker, recorded);
    const deps = fixtureDeps(paths);
    deps.verify = () =>
      Promise.resolve({ status: "verified", reason: "confirmed" });
    const sleep = deps.sleep;
    deps.sleep = async (ms) => {
      await sleep(ms);
      await writeFile(join(paths.root, "stop-two"), "");
    };
    const prepare = spyOn(deps, "prepare");
    expect(
      await runWave(
        "followup",
        {
          source: followupSource,
          execute: true,
          scheduled: true,
          stopFile: "stop-one,stop-two",
        },
        deps,
      ),
    ).toMatchObject({ result: "stopped", sent: 0 });
    expect(prepare).not.toHaveBeenCalled();
    expect(await readFile(marker, "utf8")).toBe(recorded);
  });

  it("rechecks the strict expiry after message preparation", async () => {
    const paths = await fixture(row("2026-01-04", addr("ready")));
    const parent = `<${addr("parent")}>`;
    await draft(paths, "ready", addr("ready"), parent);
    const deps = fixtureDeps(paths);
    const sentAt = time - 96 * hour + 1;
    deps.inspect = () =>
      Promise.resolve({ status: "clear", references: [], sentAt });
    deps.verify = () =>
      Promise.resolve({ status: "verified", reason: "confirmed" });
    const prepare = deps.prepare;
    deps.prepare = async (...args) => {
      await deps.sleep(1);
      return prepare(...args);
    };
    expect(
      await runWave(
        "followup",
        {
          source: followupSource,
          execute: true,
          scheduled: true,
          strictWindow: true,
        },
        deps,
      ),
    ).toMatchObject({ sent: 0, skipped: 1 });
    expect(await readFile(paths.sentLog, "utf8")).toBe(
      row("2026-01-04", addr("ready")),
    );
  });

  it("keeps a timer manifest intact when the UTC cap has already been reached", async () => {
    const paths = await fixture(row(day, addr("past")));
    await draft(paths, "fresh", addr("fresh"));
    const manifest = `${coldSource}\tfresh.txt\tstop-cold\n`;
    await writeFile(join(paths.root, coldSource), manifest);
    const deps = fixtureDeps(paths);
    deps.limits = { ...limits, coldCap: 1 };
    deps.verifyEvidence = () => Promise.resolve(true);
    deps.verify = () =>
      Promise.resolve({ status: "verified", reason: "confirmed" });
    expect(
      await runWave("cold", { source: coldSource, execute: true }, deps),
    ).toMatchObject({ result: "coldCap", sent: 0, deferred: 0 });
    expect(await readFile(join(paths.root, coldSource), "utf8")).toBe(manifest);
    expect((await readdir(paths.deferred)).sort()).toEqual([
      ".lock",
      "claimed",
    ]);
  });

  it("scans queue and deferred recipients offline with legacy cache and suppression", async () => {
    const paths = await fixture("", "blocked.test");
    const dead = addr("contact", "dead.test");
    await draft(paths, "dead", dead);
    await draft(paths, "blocked", addr("creator", "sub.blocked.test"));
    await draft(paths, "clean", addr("clean"));
    await writeFile(
      join(paths.root, coldSource),
      "dead.txt\nblocked.txt\nclean.txt\n",
    );
    await writeFile(
      join(paths.deferred, "2026-01-07.txt"),
      `${coldSource}\tdead.txt\n`,
    );
    await writeFile(
      join(paths.root, "verifier", "cache.json"),
      JSON.stringify({
        "dom:dead.test": { status: "fail", ts: time / 1000, reason: "null-mx" },
        [dead]: { status: "verified", ts: time / 1000, reason: "legacy" },
      }),
    );
    expect(await scanColdRecipients(paths, day, day, new Date(time))).toEqual({
      queued: 3,
      addresses: 3,
      rejected: [
        `${day}\t${coldSource}\tdead\t${dead}\tcache`,
        `${day}\t${coldSource}\tblocked\t${addr("creator", "sub.blocked.test")}\toptOut`,
      ],
      skips: new Map([[day, new Set(["dead", "blocked"])]]),
    });
  });

  it("holds evidence-marked drafts without probing or losing deferred work", async () => {
    const paths = await fixture();
    await writeFile(join(paths.root, coldSource), "");
    await writeFile(
      join(paths.root, `queue-${day}`, "prior.txt"),
      `To: ${addr("prior")}\nSubject: Fixture\nVerify-Evidence: live\n\nFixture body\n`,
    );
    const deferred = join(paths.deferred, "2026-01-07.txt");
    const original = `${join(paths.root, coldSource)}\tprior.txt\n`;
    await writeFile(deferred, original);
    const deps = fixtureDeps(paths);
    const verify = spyOn(deps, "verify");
    const prepare = spyOn(deps, "prepare");

    expect(
      await runWave("cold", { source: coldSource, execute: false }, deps),
    ).toMatchObject({ result: "complete", held: 1, ready: 0, sent: 0 });
    expect(
      await runWave("cold", { source: coldSource, execute: true }, deps),
    ).toMatchObject({ result: "stopped", held: 1, sent: 0 });
    expect(verify).not.toHaveBeenCalled();
    expect(prepare).not.toHaveBeenCalled();
    expect(await readFile(paths.sentLog, "utf8")).toBe("");
    expect(await readFile(deferred, "utf8")).toBe(original);
    expect(await readdir(join(paths.deferred, "claimed"))).toEqual([]);
  });

  it("previews deferred entries first and applies caps without modifying files", async () => {
    const first = addr("prior");
    const current = addr("current");
    const legacy = addr("old");
    const optOut = addr("sub", "sub.blocked.test");
    const paths = await fixture("", "blocked.test", legacy);
    await draft(paths, "legacy", legacy);
    await draft(paths, "blocked", optOut);
    await draft(paths, "prior", first);
    await draft(paths, "current", current);
    const entries = "legacy.txt\nblocked.txt\nprior.txt\ncurrent.txt\n";
    await writeFile(join(paths.root, coldSource), entries);
    const overflow = `${join(paths.root, coldSource)}\tprior.txt\n`;
    await writeFile(join(paths.deferred, "2026-01-07.txt"), overflow);

    const deps = fixtureDeps(paths);
    deps.limits = { ...limits, coldCap: 1 };
    const response = await runWave(
      "cold",
      { source: coldSource, execute: false },
      deps,
    );
    expect(response).toMatchObject({
      result: "coldCap",
      queued: 5,
      ready: 1,
      skipped: 3,
      deferred: 1,
      sent: 0,
    });
    expect(await readFile(paths.sentLog, "utf8")).toBe("");
    expect(await readFile(join(paths.deferred, "2026-01-07.txt"), "utf8")).toBe(
      overflow,
    );
    expect(await readdir(paths.deferred)).toEqual(["2026-01-07.txt"]);
  });

  it("preserves deferred TSV compatibility when it rolls over a capped wave", async () => {
    const paths = await fixture();
    await draft(paths, "prior", addr("prior"));
    await draft(paths, "current", addr("current"));
    await writeFile(join(paths.root, coldSource), "current.txt\n");
    const previousDeferred = "2026-01-07.txt";
    const previousItem = `${join(paths.root, coldSource)}\tprior.txt\n`;
    await writeFile(join(paths.deferred, previousDeferred), previousItem);
    const deps = fixtureDeps(paths);
    deps.limits = { ...limits, coldCap: 1 };

    const result = await runWave(
      "cold",
      { source: coldSource, execute: true },
      deps,
    );
    expect(result).toMatchObject({ result: "coldCap", sent: 1, deferred: 1 });
    expect(await readFile(join(paths.deferred, `${day}.txt`), "utf8")).toBe(
      `${join(paths.root, coldSource)}\tcurrent.txt\n`,
    );
    const claimed = await readdir(join(paths.deferred, "claimed"));
    expect(claimed).toHaveLength(1);
    expect(
      await readFile(join(paths.deferred, "claimed", claimed[0] ?? ""), "utf8"),
    ).toBe(previousItem);
  });

  it("refuses a live Vibe wave while a legacy holder owns the exact flock", async () => {
    const paths = await fixture();
    await draft(paths, "one", addr("one"));
    await writeFile(join(paths.root, coldSource), "one.txt\n");
    const deps = fixtureDeps(paths);
    deps.trySendLock = tryOutreachSendLock;
    let verified = 0;
    deps.verify = () => {
      verified++;
      return Promise.resolve({ status: "unverified", reason: "offline" });
    };

    await withOutreachLock(paths.deferred, async () => {
      const result = await runWave(
        "cold",
        { source: coldSource, execute: true },
        deps,
      );
      expect(result).toMatchObject({ result: "sendLockBusy", sent: 0 });
      expect(verified).toBe(0);
    });
  });

  it("rechecks a legacy send that lands after Vibe's first read", async () => {
    const paths = await fixture();
    const address = addr("one");
    await draft(paths, "one", address);
    await writeFile(join(paths.root, coldSource), "one.txt\n");
    const deps = fixtureDeps(paths);
    deps.verify = async () => {
      await withOutreachLock(paths.deferred, () =>
        writeFile(paths.sentLog, row(day, address)),
      );
      return { status: "unverified", reason: "offline" };
    };
    expect(
      await runWave("cold", { source: coldSource, execute: true }, deps),
    ).toMatchObject({
      result: "complete",
      sent: 0,
      skipped: 1,
    });
  });

  it("forces a stale legacy read to see Vibe's accepted send after taking the flock", async () => {
    const paths = await fixture();
    const address = addr("one");
    await draft(paths, "one", address);
    await writeFile(join(paths.root, coldSource), "one.txt\n");
    const deps = fixtureDeps(paths);
    const prepare = deps.prepare;
    let waiter: Promise<string> | undefined;
    deps.prepare = async (kind, candidate, references) => {
      // The Python fixture takes its preliminary read before it waits on the
      // same Linux flock, just like a legacy wave preparing an already loaded draft.
      const source = `
import fcntl, json, os, runpy, sys
lock, ledger, helper, address = sys.argv[1:]
gate = runpy.run_path(helper)["dispatch_decision"]
with open(ledger) as f:
    assert gate("cold", address, f.read(), "") == "open"
print("stale", flush=True)
with open(lock, "a") as f:
    fcntl.flock(f, fcntl.LOCK_EX)
    with open(ledger) as final:
        print(gate("cold", address, final.read(), ""), flush=True)
`;
      const proc = Bun.spawn(
        [
          "python3",
          "-I",
          "-c",
          source,
          join(paths.deferred, ".lock"),
          paths.sentLog,
          join(import.meta.dir, "outreach-protocol.py"),
          address,
        ],
        { stdout: "pipe", stderr: "ignore" },
      );
      const reader = proc.stdout.getReader();
      const first = await reader.read();
      expect(new TextDecoder().decode(first.value).trim()).toBe("stale");
      waiter = (async () => {
        const second = await reader.read();
        const code = await proc.exited;
        expect(code).toBe(0);
        return new TextDecoder().decode(second.value).trim();
      })();
      return await prepare(kind, candidate, references);
    };

    expect(
      await runWave("cold", { source: coldSource, execute: true }, deps),
    ).toMatchObject({
      sent: 1,
    });
    expect(await waiter).toBe("duplicate");
  });

  it("uses the same opt-out and dispatch reconciliation decisions in Python and Vibe", async () => {
    const address = addr("one", "sub.blocked.test");
    const pending = row(day, address, "demo [dispatch=abcd]", "PENDING-COLD");
    const wrong = row(
      day,
      addr("other"),
      "demo [dispatch=abcd]",
      "DISPATCH-RELEASED",
    );
    const release = row(
      day,
      address,
      "demo [dispatch=abcd]",
      "DISPATCH-RELEASED",
    );
    const key = { kind: "cold" as const, address, optOuts: "", archive: "" };
    expect(await finalDispatch({ ...key, log: `${pending}\n${wrong}` })).toBe(
      "pending",
    );
    expect(
      new OutreachLedger(`${pending}\n${wrong}`).pacing(day, limits)
        .coldReserved,
    ).toBe(1);
    expect(await finalDispatch({ ...key, log: `${pending}\n${release}` })).toBe(
      "open",
    );
    expect(
      new OutreachLedger(`${pending}\n${release}`).previouslyContacted(address),
    ).toBe(false);
    expect(
      await finalDispatch({
        ...key,
        log: release,
        optOuts: "blocked.test\tfixture",
      }),
    ).toBe("optOut");
    expect(await finalDispatch({ ...key, log: row(day, address) })).toBe(
      "duplicate",
    );
  });

  it("serializes a concurrent retry on the shared flock and keeps one legacy sent row", async () => {
    const paths = await fixture();
    await draft(paths, "one", addr("one"));
    await writeFile(join(paths.root, coldSource), "one.txt\n");
    const deps = fixtureDeps(paths);
    let deliveries = 0;
    deps.prepare = () =>
      Promise.resolve({
        id: `<${addr("message")}>`,
        accept: () => {
          deliveries++;
          return Promise.resolve(true);
        },
        account: () => Promise.resolve(),
        finish: () => Promise.resolve({ sentCopy: true, crm: true }),
      });
    const input = { source: coldSource, execute: true };
    const waves = await Promise.all([
      runWave("cold", input, deps),
      runWave("cold", input, deps),
    ]);
    const log = await readFile(paths.sentLog, "utf8");
    expect(waves.map((result) => result?.sent).toSorted()).toEqual([0, 1]);
    expect(deliveries).toBe(1);
    expect(log).toContain("\tPENDING-COLD\n");
    expect(
      log.split("\n").filter((line) => line.endsWith("\tSENT")),
    ).toHaveLength(1);
    expect(new OutreachLedger(log).pacing(day, limits)).toMatchObject({
      coldSent: 1,
      coldReserved: 0,
    });
  });

  it("leaves an ambiguous SMTP delivery reserved and blocks another submission", async () => {
    const paths = await fixture();
    await draft(paths, "one", addr("one"));
    await writeFile(join(paths.root, coldSource), "one.txt\n");
    const deps = fixtureDeps(paths);
    let deliveries = 0;
    deps.prepare = () =>
      Promise.resolve({
        id: `<${addr("message")}>`,
        accept: () => {
          deliveries++;
          return Promise.resolve(false);
        },
        account: () => Promise.resolve(),
        finish: () => Promise.resolve({ sentCopy: true, crm: true }),
      });
    const input = { source: coldSource, execute: true };
    expect(await runWave("cold", input, deps)).toMatchObject({
      result: "deliveryUncertain",
      sent: 0,
    });
    expect(await runWave("cold", input, deps)).toMatchObject({
      result: "complete",
      sent: 0,
      skipped: 1,
    });
    expect(deliveries).toBe(1);
    const log = await readFile(paths.sentLog, "utf8");
    expect(new OutreachLedger(log).pacing(day, limits)).toMatchObject({
      coldSent: 0,
      coldReserved: 1,
    });
  });

  it("checks Sent and replies again at dispatch and sends only one follow-up", async () => {
    const paths = await fixture(
      [
        row("2026-01-04", addr("ready")),
        row("2026-01-04", addr("responded")),
        row("2026-01-04", addr("expired")),
      ].join("\n"),
    );
    const parent = `<${addr("parent")}>`;
    await draft(paths, "ready", addr("ready"), parent);
    await draft(paths, "responded", addr("responded"), parent);
    await draft(paths, "expired", addr("expired"), parent);
    const deps = fixtureDeps(paths);
    deps.inspect = ({ address }) => {
      if (address === addr("responded")) {
        return Promise.resolve({ status: "answered" });
      }
      return Promise.resolve({
        status: "clear",
        sentAt: time - (address === addr("expired") ? 120 : 73) * hour,
        references: [],
      });
    };
    deps.verify = () =>
      Promise.resolve({ status: "verified", reason: "cache" });
    const input = { source: followupSource, execute: true, scheduled: true };
    expect(await runWave("followup", input, deps)).toMatchObject({
      sent: 1,
      skipped: 2,
    });
    expect(await runWave("followup", input, deps)).toMatchObject({
      sent: 0,
      skipped: 3,
    });
    expect(await readFile(paths.sentLog, "utf8")).toContain(
      "\tSENT-FOLLOWUP\n",
    );
  });
});
