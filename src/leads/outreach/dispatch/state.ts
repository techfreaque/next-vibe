import "server-only";

import { open, readdir, readFile, realpath, rename } from "node:fs/promises";
import {
  basename,
  dirname,
  isAbsolute,
  join,
  relative,
  resolve,
} from "node:path";

import { outreachDispatchEnv as env } from "./env";
import { dayNumber, OutreachLedger, type WaveKind } from "./ledger";

const coldSource =
  /^queue-((?:[a-z]+-)?\d{4}-\d{2}-\d{2})(?:[a-z0-9._-]*)\.txt$/;
const followupSource = /^followups-(\d{4}-\d{2}-\d{2})[a-z0-9._-]*$/;
const draftFile = /^[a-z0-9][a-z0-9._+%-]{0,199}\.txt$/i;

export interface OutreachPaths {
  root: string;
  sentLog: string;
  deferred: string;
  legacyArchive: string | undefined;
}

interface OutreachState {
  ledger: OutreachLedger;
  optOuts: string;
  log: string;
  archive: string;
}

export interface QueueItem {
  source: string;
  file: string;
  deferred: boolean;
}

export interface Draft {
  address: string;
  subject: string;
  body: string;
  angle: string;
  parent: string;
  slug: string;
  campaign: string;
  note: string;
  requiresLiveEvidence: boolean;
}

export function configuredPaths(): OutreachPaths | null {
  const root = env.OUTREACH_ROOT;
  if (!root) {
    return null;
  }
  return {
    root,
    sentLog: resolve(env.OUTREACH_SENT_LOG ?? join(root, "sent-log")),
    deferred: resolve(env.OUTREACH_DEFERRED_DIR ?? join(root, "deferred")),
    legacyArchive: env.OUTREACH_LEGACY_SENT_ARCHIVE,
  };
}

export async function readOptional(path: string): Promise<string | null> {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return null;
    }
    return Promise.reject(error);
  }
}

export async function readState(paths: OutreachPaths): Promise<OutreachState> {
  const [log, optOuts, markdown, archive] = await Promise.all([
    readFile(paths.sentLog, "utf8"),
    readFile(join(paths.root, "do-not-contact.txt"), "utf8"),
    readOptional(join(paths.root, "sent-log.md")),
    paths.legacyArchive
      ? readFile(paths.legacyArchive, "utf8")
      : readOptional(
          join(dirname(paths.root), "ops-scripts", "sent-emails-all.txt"),
        ),
  ]);
  const history = `${markdown ?? ""}\n${archive ?? ""}`;
  return {
    ledger: new OutreachLedger(log, history),
    optOuts,
    log,
    archive: history,
  };
}

export function sourceDate(kind: WaveKind, source: string): string | undefined {
  const date =
    kind === "cold"
      ? coldSource.exec(source)?.[1]?.slice(-10)
      : followupSource.exec(source)?.[1];
  return date && Number.isFinite(dayNumber(date)) ? date : undefined;
}

function compareFileNames(left: string, right: string): number {
  return left < right ? -1 : Number(left > right);
}

export function validDraftFile(file: string): boolean {
  return draftFile.test(file);
}

async function scopedPath(
  root: string,
  ...segments: string[]
): Promise<string | null> {
  try {
    const [canonicalRoot, path] = await Promise.all([
      realpath(root),
      realpath(join(root, ...segments)),
    ]);
    const relativePath = relative(canonicalRoot, path);
    return relativePath === ".." ||
      relativePath.startsWith("../") ||
      isAbsolute(relativePath)
      ? null
      : path;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return null;
    }
    return Promise.reject(error);
  }
}

export function optionalControlFile(
  root: string,
  name: string | undefined,
): Promise<string | null> {
  const segments = name?.split("/");
  if (
    !segments ||
    !segments.every((segment) => /^[a-z0-9][a-z0-9._-]{0,199}$/i.test(segment))
  ) {
    return Promise.resolve(null);
  }
  return scopedPath(root, ...segments);
}

export async function readQueue(
  root: string,
  kind: WaveKind,
  source: string,
): Promise<QueueItem[] | null> {
  if (!sourceDate(kind, source)) {
    return null;
  }
  const path = await scopedPath(root, source);
  if (!path) {
    return null;
  }
  const contents = kind === "cold" ? await readFile(path, "utf8") : null;
  // Timer manifests also carry source and stop-file columns. A batch list
  // cannot enforce those controls, so reject the entire manifest.
  if (contents?.includes("\t")) {
    return null;
  }
  const files =
    contents === null
      ? (await readdir(path))
          .filter((name) => name.endsWith(".txt"))
          .toSorted(compareFileNames)
      : contents
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean);
  return files.map((file) => ({ source, file, deferred: false }));
}

export async function readDraft(
  root: string,
  kind: WaveKind,
  item: QueueItem,
): Promise<Draft | null> {
  const { source, file } = item;
  if (!validDraftFile(file) || !sourceDate(kind, source)) {
    return null;
  }
  const queue =
    kind === "cold" ? `queue-${coldSource.exec(source)?.[1]}` : source;
  const path = await scopedPath(root, queue, file);
  const raw = path && (await readOptional(path))?.replaceAll("\r\n", "\n");
  if (!raw) {
    return null;
  }
  const separator = raw.indexOf("\n\n");
  if (separator < 0 || (kind === "cold" ? /—/ : /[—–]/).test(raw)) {
    return null;
  }

  const headers = new Map<string, string>();
  for (const header of raw.slice(0, separator).split("\n")) {
    const divider = header.indexOf(":");
    const name = header.slice(0, divider).trim().toLowerCase();
    if (divider < 1 || headers.has(name)) {
      return null;
    }
    headers.set(name, header.slice(divider + 1).trim());
  }
  const address = headers.get("to")?.toLowerCase();
  const subject = headers.get("subject");
  const parent = headers.get("in-reply-to") ?? "";
  const body = raw.slice(separator + 2);
  const angle = headers.get("angle") ?? (kind === "followup" ? "FU" : "");
  if (
    !address ||
    !subject ||
    !body.trim() ||
    headers.has("cc") ||
    headers.has("bcc") ||
    [address, subject, angle, parent].some((value) => /[\t\r\n]/.test(value)) ||
    (kind === "followup" && !/^<[^<>\s@]+@[^<>\s@]+>$/.test(parent))
  ) {
    return null;
  }

  const slug = file
    .slice(0, -4)
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .slice(0, 100)
    .replace(/^(?=[a-z0-9_-]{24,}$)(?=.*\d)(.*)-([^-]+)$/, "$1.$2");
  const campaign =
    kind === "cold"
      ? source.slice(0, -4).replace(/-batch-(\d+)$/, "-b$1")
      : source.replace(/^followups-/, "fu-");
  const note =
    kind === "cold"
      ? `${slug} (${queue} ${/-batch-\d+(?=\.txt$)/.exec(source)?.[0].slice(1) ?? "list"})`
      : `FOLLOWUP ${address}`;
  return {
    address,
    subject,
    body,
    angle,
    parent,
    slug,
    campaign,
    note,
    requiresLiveEvidence:
      kind === "cold" &&
      headers.get("verify-evidence")?.toLowerCase() === "live",
  };
}

export interface DeferredFile {
  name: string;
  original: string;
  items: QueueItem[];
}

function deferredName(kind: WaveKind, day: string): string {
  return `${kind === "followup" ? "followups-" : ""}${day}.txt`;
}

export async function readDeferred(
  paths: OutreachPaths,
  kind: WaveKind,
  day: string,
): Promise<DeferredFile[]> {
  const prefix = kind === "followup" ? "followups-" : "";
  const names = await readdir(paths.deferred).catch(
    (error: NodeJS.ErrnoException) =>
      error.code === "ENOENT" ? [] : Promise.reject(error),
  );
  const result: DeferredFile[] = [];
  for (const name of names.toSorted(compareFileNames)) {
    const date = name.slice(prefix.length, -4);
    if (
      !name.startsWith(prefix) ||
      !name.endsWith(".txt") ||
      !Number.isFinite(dayNumber(date)) ||
      date >= day
    ) {
      continue;
    }
    const original = await readOptional(join(paths.deferred, name));
    if (original === null) {
      continue;
    }
    const items: QueueItem[] = [];
    for (const line of original.split(/\r?\n/).filter(Boolean)) {
      const [legacySource, file, extra] = line.split("\t");
      const source = legacySource && basename(legacySource);
      if (
        !source ||
        !file ||
        extra !== undefined ||
        !sourceDate(kind, source) ||
        !validDraftFile(file)
      ) {
        return Promise.reject(new Error("Malformed outreach deferred record"));
      }
      items.push({ source, file, deferred: true });
    }
    result.push({ name, original, items });
  }
  return result;
}

export async function appendDurable(path: string, line: string): Promise<void> {
  const fd = await open(path, "a+", 0o600);
  try {
    const { size } = await fd.stat();
    const tail = Buffer.alloc(1);
    if (size > 0) {
      await fd.read(tail, 0, 1, size - 1);
    }
    await fd.appendFile(
      `${size > 0 && tail[0] !== 10 ? "\n" : ""}${line}\n`,
      "utf8",
    );
    await fd.sync();
  } finally {
    await fd.close();
  }
}

export async function deferItems(
  paths: OutreachPaths,
  kind: WaveKind,
  day: string,
  items: QueueItem[],
): Promise<void> {
  const path = join(paths.deferred, deferredName(kind, day));
  const recorded = new Set(
    ((await readOptional(path)) ?? "").split(/\r?\n/).map((line) => {
      const [source, file] = line.split("\t");
      return source && file ? `${basename(source)}\t${file}` : line;
    }),
  );
  const pending = new Map<string, string>();
  for (const item of items) {
    if (!validDraftFile(item.file)) {
      continue;
    }
    const key = `${item.source}\t${item.file}`;
    if (!recorded.has(key)) {
      pending.set(key, `${join(paths.root, item.source)}\t${item.file}`);
    }
  }
  if (pending.size > 0) {
    await appendDurable(path, [...pending.values()].join("\n"));
  }
}

export async function archiveDeferred(
  paths: OutreachPaths,
  deferred: DeferredFile[],
  runId: string,
): Promise<void> {
  for (const file of deferred) {
    const path = join(paths.deferred, file.name);
    if ((await readOptional(path)) === file.original) {
      await rename(
        path,
        join(paths.deferred, "claimed", `${file.name}.${runId}`),
      );
    }
  }
}

export function ledgerLine(
  day: string,
  draft: Draft,
  id: string,
  status: "PENDING-COLD" | "PENDING-FOLLOWUP" | "SENT" | "SENT-FOLLOWUP",
  verified: boolean,
  messageId?: string,
): string {
  const attribution = `[utm_campaign=${draft.campaign} utm_content=${draft.slug}]`;
  const note = `${draft.note} ${attribution}${verified ? " [v=ok]" : ""}${messageId ? ` [smtp-id=${messageId}]` : ""} [dispatch=${id}]`;
  return [day, note, draft.address, draft.angle, draft.subject, status].join(
    "\t",
  );
}
