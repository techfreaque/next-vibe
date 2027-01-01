import { mkdirSync, rmSync } from "node:fs";
import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { zstdCompress, zstdDecompress } from "node:zlib";

import type { CacheHandlerValue } from "next/dist/server/lib/incremental-cache";
import type { IncrementalCachedAppPageValue } from "next/dist/server/response-cache";
import { z } from "zod";

const compress = promisify(zstdCompress);
const decompress = promisify(zstdDecompress);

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

  constructor(
    private readonly options: {
      dir: string;
      maxBytes: number;
      /** Old pages rendered again at the same time; all others stay as they are until then. */
      maxRenewals: number;
    },
  ) {
    // The files of an earlier start may name assets of another release.
    rmSync(options.dir, { recursive: true, force: true });
    mkdirSync(options.dir, { recursive: true });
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
    if (!value) {
      if (this.copies.get(key) === copy) {
        this.delete(key);
      }
      return null;
    }
    if (this.copies.get(key) === copy) {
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
    const file = join(this.options.dir, `${String(this.fileCount++)}.zst`);
    const packed = await compress(packPage(page));
    const written = await writeFile(file, packed).then(
      () => true,
      () => false,
    );
    this.delete(key);
    if (!written) {
      await rm(file, { force: true }).catch(() => undefined);
      return;
    }
    this.copies.set(key, {
      file,
      bytes: packed.byteLength,
      lastModified: now,
      lifetime,
    });
    this.totalBytes += packed.byteLength;
    for (const oldest of this.copies.keys()) {
      if (this.totalBytes <= this.options.maxBytes) {
        break;
      }
      this.delete(oldest);
    }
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
