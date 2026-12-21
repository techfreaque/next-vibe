import "server-only";

import { readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { dayNumber, utcDay } from "./ledger";
import {
  configuredPaths,
  type OutreachPaths,
  readDeferred,
  readDraft,
  readOptional,
  readQueue,
  readState,
  sourceDate,
} from "./state";
import { type VerificationResult, verifyAddress } from "./verification";

export async function scanColdRecipients(
  paths: OutreachPaths,
  from: string,
  to: string,
  now: Date,
): Promise<{
  queued: number;
  addresses: number;
  rejected: string[];
  skips: Map<string, Set<string>>;
}> {
  const deferred = await readDeferred(paths, "cold");
  const items = deferred.flatMap((file) => file.items);
  for (const source of (await readdir(paths.root)).toSorted()) {
    const day = sourceDate("cold", source);
    if (day && day >= from && day <= to) {
      const queue = await readQueue(paths.root, "cold", source);
      if (!queue) {
        return Promise.reject(new Error("Malformed outreach queue"));
      }
      items.push(...queue.items);
    }
  }

  const state = await readState(paths);
  const holdDate = await readOptional(join(paths.root, "HOLD-MS-UNTIL"));
  const verdicts = new Map<string, VerificationResult>();
  const rejected: string[] = [];
  const skips = new Map<string, Set<string>>();
  const seen = new Set<string>();
  for (const item of items) {
    const key = `${item.source}\t${item.file}`;
    const day = sourceDate("cold", item.source);
    if (!day || seen.has(key)) {
      continue;
    }
    seen.add(key);
    const draft = await readDraft(paths.root, "cold", item);
    if (!draft) {
      continue;
    }
    const result =
      verdicts.get(draft.address) ??
      (await verifyAddress({
        ...state,
        now,
        address: draft.address,
        sender: null,
        cachePath: join(paths.root, "verifier", "cache.json"),
        holdMicrosoft: utcDay(now) < (holdDate?.trim() ?? ""),
      }));
    verdicts.set(draft.address, result);
    if (result.status === "fail" && result.reason !== "domainHold") {
      const slug = item.file.slice(0, -4);
      rejected.push(
        [day, item.source, slug, draft.address, result.reason].join("\t"),
      );
      const daySkips = skips.get(day) ?? new Set<string>();
      daySkips.add(slug);
      skips.set(day, daySkips);
    }
  }

  return { queued: seen.size, addresses: verdicts.size, rejected, skips };
}

async function main(): Promise<void> {
  const [, , from, to, output] = process.argv;
  const paths = configuredPaths();
  if (
    !paths ||
    !from ||
    !to ||
    !output ||
    !Number.isFinite(dayNumber(from)) ||
    !Number.isFinite(dayNumber(to)) ||
    from > to
  ) {
    process.stderr.write('{"error":"outreachScanInvalidInput"}\n');
    process.exitCode = 1;
    return;
  }
  const now = new Date();
  const report = await scanColdRecipients(paths, from, to, now);
  await writeFile(
    join(output, `skipped-${utcDay(now)}.tsv`),
    report.rejected.map((row) => `${row}\n`).join(""),
    { mode: 0o600, flag: "wx" },
  );
  for (const [day, slugs] of report.skips) {
    await writeFile(
      join(output, `skip-${day.slice(5).replace("-", "")}.txt`),
      [...slugs]
        .toSorted()
        .map((slug) => `${slug}\n`)
        .join(""),
      { mode: 0o600, flag: "wx" },
    );
  }
  process.stdout.write(
    `${JSON.stringify({
      queued: report.queued,
      uniqueAddresses: report.addresses,
      rejected: report.rejected.length,
    })}\n`,
  );
}

if (import.meta.main) {
  void main().catch(() => {
    process.stderr.write('{"error":"outreachScanFailed"}\n');
    process.exitCode = 1;
  });
}
