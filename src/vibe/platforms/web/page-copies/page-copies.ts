import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { readFile, rm, statfs, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { constants, zstdCompress, zstdDecompress } from "node:zlib";

import type { CacheHandlerValue } from "next/dist/server/lib/incremental-cache";
import type { IncrementalCachedAppPageValue } from "next/dist/server/response-cache";
import { z } from "zod";

import { parseError } from "../../../core/utils/parse-error";
import { isProcessRunning } from "../pid";

const compress = promisify(zstdCompress);
const decompress = promisify(zstdDecompress);

/** With a checksum, so a damaged file fails to open and is never shown. */
const COMPRESSION = { params: { [constants.ZSTD_c_checksumFlag]: 1 } };

/** The copies take at most this part of the space they and the free disk have together. */
const DISK_SHARE = 0.1;
const FAILURE_REPORT_PAUSE_MS = 60 * 60 * 1000;

/** Next declares its kinds as const enums, which Bun cannot import. */
export function isAppPage(entry: {
  kind: string;
}): entry is IncrementalCachedAppPageValue {
  return entry.kind === "APP_PAGE";
}

/** A page that is being rendered again and never comes back frees its place after this. */
const RENEWAL_LOST_AFTER_MS = 30_000;

/** What stands before the page bytes in a copy. */
const copyHeaderSchema = z.object({
  kind: z.custom<IncrementalCachedAppPageValue["kind"]>(
    (kind) => kind === "APP_PAGE",
  ),
  headers: z
    .record(z.string(), z.union([z.string(), z.number(), z.array(z.string())]))
    .optional(),
  status: z.number().optional(),
  postponed: z.string().optional(),
  htmlBytes: z.number(),
  rscBytes: z.number().optional(),
  segments: z.array(z.tuple([z.string(), z.number()])).optional(),
});

type PageLifetime = CacheHandlerValue["cacheControl"];

interface Copy {
  file: string;
  bytes: number;
  lastModified: number;
  lifetime: PageLifetime;
}

/**
 * Finished public pages as compressed files, the longest unused one dropped first.
 *
 * A page is about 1 MB with its data, so Next's memory cache of 128 MB held
 * 140 of more than 5,000 and a crawl rendered nearly every page again.
 */
export class PageCopies {
  private readonly copies = new Map<string, Copy>();
  private readonly renewals = new Map<string, number>();
  private totalBytes = 0;
  private fileCount = 0;
  private failureReportedAt = -Infinity;
  private readonly dir: string;

  constructor(
    private readonly options: {
      /** Each process keeps its copies in a folder of its own in here. */
      root: string;
      maxBytes: number;
      /** Old pages rendered again at the same time; all others stay as they are until then. */
      maxRenewals: number;
      /** A copy could not be written. Called once an hour at most. */
      onWriteFailed: (error: Error) => void;
    },
  ) {
    this.dir = join(options.root, String(process.pid));
    try {
      removeLeftCopies(options.root);
      mkdirSync(this.dir, { recursive: true });
    } catch {
      // Pages still render without copies, and the first write reports it.
    }
  }

  async get(key: string, now = Date.now()): Promise<CacheHandlerValue | null> {
    const copy = this.copies.get(key);
    if (!copy) {
      return null;
    }
    const value = await readFile(copy.file)
      .then((file) => decompress(file))
      .then(unpackPage)
      .catch(() => null);
    const isCurrent = this.copies.get(key) === copy;
    if (!value) {
      if (!isCurrent) {
        // A newer copy took its place while the file was read.
        return await this.get(key, now);
      }
      this.delete(key);
      return null;
    }
    if (isCurrent) {
      this.copies.delete(key);
      this.copies.set(key, copy);
    }
    return {
      value,
      lastModified: this.mayRenew(key, copy, now) ? copy.lastModified : now,
      cacheControl: copy.lifetime,
    };
  }

  async set(
    key: string,
    page: IncrementalCachedAppPageValue,
    lifetime: PageLifetime,
    now = Date.now(),
  ): Promise<void> {
    const file = join(this.dir, `${String(this.fileCount++)}.zst`);
    const packed = await compress(packPage(page), COMPRESSION);
    try {
      await writeFile(file, packed);
    } catch (error) {
      // The old copy stays: an old page is better than a render per request.
      await rm(file, { force: true }).catch(() => undefined);
      await this.makeRoom();
      if (now - this.failureReportedAt >= FAILURE_REPORT_PAUSE_MS) {
        this.failureReportedAt = now;
        this.options.onWriteFailed(parseError(error));
      }
      return;
    }
    this.delete(key);
    this.copies.set(key, {
      file,
      bytes: packed.byteLength,
      lastModified: now,
      lifetime,
    });
    this.totalBytes += packed.byteLength;
    await this.makeRoom();
  }

  delete(key: string): void {
    this.renewals.delete(key);
    const copy = this.copies.get(key);
    if (copy) {
      this.copies.delete(key);
      this.totalBytes -= copy.bytes;
      void rm(copy.file, { force: true }).catch(() => undefined);
    }
  }

  clear(): void {
    for (const key of [...this.copies.keys()]) {
      this.delete(key);
    }
  }

  /** Drops the pages unused longest, earlier on a small or full disk. */
  private async makeRoom(): Promise<void> {
    const free = await statfs(this.dir).then(
      ({ bavail, bsize }) => bavail * bsize,
      () => Infinity,
    );
    const limit = Math.min(
      this.options.maxBytes,
      (free + this.totalBytes) * DISK_SHARE,
    );
    for (const oldest of this.copies.keys()) {
      if (this.totalBytes <= limit) {
        return;
      }
      this.delete(oldest);
    }
  }

  /**
   * Next renders a page again as soon as it learns that its copy is old. A
   * crawl over old copies would start hundreds of renders at once, so only a
   * few requests learn it.
   */
  private mayRenew(key: string, copy: Copy, now: number): boolean {
    const seconds = copy.lifetime?.revalidate;
    if (
      typeof seconds !== "number" ||
      copy.lastModified + seconds * 1000 > now
    ) {
      return true;
    }
    for (const [renewing, startedAt] of this.renewals) {
      if (startedAt + RENEWAL_LOST_AFTER_MS < now) {
        this.renewals.delete(renewing);
      }
    }
    if (
      this.renewals.has(key) ||
      this.renewals.size >= this.options.maxRenewals
    ) {
      return false;
    }
    this.renewals.set(key, now);
    return true;
  }
}

/**
 * The folders of processes that ended, and of an earlier one with our id. They
 * may name assets of another release. A running renderer keeps its own.
 */
function removeLeftCopies(root: string): void {
  mkdirSync(root, { recursive: true });
  for (const name of readdirSync(root)) {
    const pid = Number(name);
    if (pid === process.pid || !isProcessRunning(pid)) {
      rmSync(join(root, name), { recursive: true, force: true });
    }
  }
}

function packPage(page: IncrementalCachedAppPageValue): Buffer {
  const html = Buffer.from(page.html);
  const segments = page.segmentData ? [...page.segmentData] : undefined;
  const header = Buffer.from(
    JSON.stringify({
      kind: page.kind,
      headers: page.headers,
      status: page.status,
      postponed: page.postponed,
      htmlBytes: html.byteLength,
      rscBytes: page.rscData?.byteLength,
      segments: segments?.map(([path, data]) => [path, data.byteLength]),
    }),
  );
  const headerBytes = Buffer.alloc(4);
  headerBytes.writeUInt32LE(header.byteLength);
  return Buffer.concat([
    headerBytes,
    header,
    html,
    ...(page.rscData ? [page.rscData] : []),
    ...(segments?.map(([, data]) => data) ?? []),
  ]);
}

function unpackPage(packed: Buffer): IncrementalCachedAppPageValue {
  let offset = 4;
  const next = (bytes: number): Buffer => {
    offset += bytes;
    return packed.subarray(offset - bytes, offset);
  };
  const { htmlBytes, rscBytes, segments, ...page } = copyHeaderSchema.parse(
    JSON.parse(next(packed.readUInt32LE()).toString()),
  );
  return {
    kind: page.kind,
    headers: page.headers,
    status: page.status,
    postponed: page.postponed,
    html: next(htmlBytes).toString(),
    rscData: rscBytes === undefined ? undefined : next(rscBytes),
    segmentData:
      segments && new Map(segments.map(([path, bytes]) => [path, next(bytes)])),
  };
}
