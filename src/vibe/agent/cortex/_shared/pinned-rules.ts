import "server-only";

import { createHash } from "node:crypto";

/**
 * Pinned rules: which memory files ride along in every prompt, and how much
 * of each one fits.
 *
 * The pin lives in the node's stored frontmatter and is only ever set by an
 * explicit `pinned: true`. Never guess it from the path or the text: a stored
 * guess cannot be told apart from the user's own choice afterwards (T-243).
 */
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { CortexNode } from "../db";
import {
  type PinDetail,
  PINNED_RULES_FILE_CHARS,
  PINNED_RULES_TOTAL_CHARS,
  pinNote,
} from "./pin-note";
import {
  noteHeader,
  splitFrontmatter,
  stripFrontmatter,
  truncateContent,
} from "./text-utils";

type Frontmatter = CortexNode["frontmatter"];

const MEMORIES_ROOT = "/memories/";

function isArchived(frontmatter: Frontmatter): boolean {
  return frontmatter["archived"] === true || frontmatter["isArchived"] === true;
}

/** Whether a memory file with these stored flags is a rule in every chat. */
export function isRule(stored: Frontmatter): boolean {
  return stored["pinned"] === true && !isArchived(stored);
}

/**
 * The same file, pinned or unpinned by an action instead of a typed header.
 * The flag alone decides, so the text stays as it is. Only a header that
 * already says something else is corrected: left alone, it would win again at
 * the next edit. A pinned file is no longer archived.
 */
export function withPin(
  file: { content: string; stored: Frontmatter },
  pinned: boolean,
): { content: string; frontmatter: Frontmatter } {
  const frontmatter: Frontmatter = { ...file.stored, pinned };
  const flags = new Map([["pinned", pinned]]);
  if (pinned) {
    for (const flag of ["archived", "isArchived"]) {
      flags.set(flag, false);
      if (flag in frontmatter) {
        frontmatter[flag] = false;
      }
    }
  }
  const header = noteHeader(file.content)?.header ?? "";
  const content =
    header
      .split("\n")
      .map((line) => {
        const flag = line.slice(0, Math.max(line.indexOf(":"), 0)).trim();
        const value = flags.get(flag);
        return value === undefined ? line : `${flag}: ${value}`;
      })
      .join("\n") + file.content.slice(header.length);
  return { content, frontmatter };
}

/**
 * Frontmatter to store after a change. `header` is what the new text says.
 * What it leaves out comes from the file as it was:
 *  - rewrite: a full rewrite that leaves the pin out does not unpin (T-235).
 *  - edit: removing the `pinned: true` line is an explicit unpin.
 *  - restore: the old text decides again, flags it does not name are dropped.
 */
export function resolvePinFlags({
  header,
  previous,
  change,
}: {
  header: Frontmatter;
  /** The live file being changed: its stored flags and its own header. */
  previous: { stored: Frontmatter; header: Frontmatter } | null;
  change: "rewrite" | "edit" | "restore";
}): Frontmatter {
  const next: Frontmatter = { ...header };
  if (previous) {
    if (!("pinned" in header)) {
      const removed = "pinned" in previous.header;
      if (change === "edit" && previous.header["pinned"] === true) {
        next["pinned"] = false;
      } else if (
        typeof previous.stored["pinned"] === "boolean" &&
        (change === "rewrite" || !removed)
      ) {
        next["pinned"] = previous.stored["pinned"];
      }
    }
    if (
      !("archived" in header) &&
      previous.stored["archived"] === true &&
      (!("archived" in previous.header) ||
        (change === "rewrite" && Object.keys(header).length === 0))
    ) {
      next["archived"] = true;
    }
  }
  return next;
}

/** Write `pinned: false` into the header, so an unpin stays visible. */
export function withUnpinnedHeader(content: string): string {
  return noteHeader(content)
    ? content.replace("\n", "\npinned: false\n")
    : `---\npinned: false\n---\n${content}`;
}

/** Where a header stands, also one that is indented, unclosed or below a title. */
const HEADER_LINES = 10;
const PIN_LINE = /^\s*["']?pinned["']?\s*:\s*["']?(?:true|yes|on)["']?\s*$/im;

/** Whether the person wrote that this note is a rule, readable for us or not. */
function asksForPin(content: string): boolean {
  return PIN_LINE.test(content.split("\n", HEADER_LINES).join("\n"));
}

export interface PinnedRulesEntry {
  path: string;
  /** The part of the file that is in the prompt ("" when none of it fits). */
  shown: string;
  /** Characters of the file without its header. */
  chars: number;
  /** File line the prompt stops at, null when the whole file is loaded. */
  notLoadedFromLine: number | null;
  totalLines: number;
  /** True when the other pinned files, not its own length, cut it. */
  cutByTotal: boolean;
}

/** Lay out the pinned files in the given order within both limits. */
export function planPinnedRules(
  files: { path: string; content: string | null }[],
): PinnedRulesEntry[] {
  let remaining = PINNED_RULES_TOTAL_CHARS;
  return files.flatMap((file): PinnedRulesEntry[] => {
    const content = file.content ?? "";
    const body = stripFrontmatter(content).trim();
    if (!body) {
      return [];
    }
    const limit = Math.min(PINNED_RULES_FILE_CHARS, remaining);
    const firstLine = content
      .slice(0, content.lastIndexOf(body))
      .split("\n").length;
    const entry = {
      path: file.path,
      chars: body.length,
      totalLines: firstLine + body.split("\n").length - 1,
    };
    if (body.length <= limit) {
      remaining -= body.length;
      return [
        { ...entry, shown: body, notLoadedFromLine: null, cutByTotal: false },
      ];
    }
    // Cut between lines (one rule per line). A single line that fills most of
    // the limit is cut inside, and counts as not loaded.
    const lineEnd = limit > 0 ? body.lastIndexOf("\n", limit) : 0;
    const cutBetweenLines = lineEnd > limit / 2;
    const shown = cutBetweenLines
      ? body.slice(0, lineEnd)
      : limit > 0
        ? truncateContent(body, limit)
        : "";
    remaining -= Math.min(remaining, shown.length);
    const shownLines = shown.split("\n").length;
    return [
      {
        ...entry,
        shown,
        notLoadedFromLine: firstLine + shownLines - (cutBetweenLines ? 0 : 1),
        cutByTotal: limit < PINNED_RULES_FILE_CHARS,
      },
    ];
  });
}

export interface PinnedRule extends PinnedRulesEntry {
  id: string;
  /** Of the whole stored text. */
  hash: string;
  /** Which state of the file this is. */
  updatedAt: Date;
}

/** The user's pinned files, newest first, as the prompt loads them. */
export async function loadPinnedRules(userId: string): Promise<PinnedRule[]> {
  const { db } = await import("next-vibe/database");
  const { cortexNodes } = await import("../db");
  const { CortexNodeType } = await import("../enum");
  const { and, desc, eq, like, sql } = await import("drizzle-orm");
  const files = await db
    .select({
      id: cortexNodes.id,
      path: cortexNodes.path,
      content: cortexNodes.content,
      updatedAt: cortexNodes.updatedAt,
    })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        eq(cortexNodes.nodeType, CortexNodeType.FILE),
        eq(cortexNodes.isDeleted, false),
        like(cortexNodes.path, `${MEMORIES_ROOT}%`),
        sql`${cortexNodes.frontmatter} @> '{"pinned":true}'::jsonb`,
        sql`NOT (${cortexNodes.frontmatter} @> '{"archived":true}'::jsonb OR ${cortexNodes.frontmatter} @> '{"isArchived":true}'::jsonb)`,
      ),
    )
    .orderBy(desc(cortexNodes.updatedAt), cortexNodes.path);
  const byPath = new Map(files.map((file) => [file.path, file]));
  return planPinnedRules(files).flatMap((entry) => {
    const file = byPath.get(entry.path);
    return file
      ? [
          {
            ...entry,
            id: file.id,
            hash: createHash("sha256")
              .update(file.content ?? "")
              .digest("hex"),
            updatedAt: file.updatedAt,
          },
        ]
      : [];
  });
}

export interface PinStatus {
  /** Whether the file is part of every prompt. Absent outside /memories/. */
  pinned?: boolean;
  /**
   * Whether the whole file is loaded. False also for a file that says it is
   * pinned and is not. Absent when nobody asked for a pin.
   */
  pinFits?: boolean;
  /** What the file is now: a rule, saved only, or cut from which line. */
  note?: TranslatedKeyType;
  /** The same as data, for a card in another language. */
  pinDetail?: PinDetail;
}

export function ruleDetail(
  rule: Pick<
    PinnedRulesEntry,
    "chars" | "cutByTotal" | "notLoadedFromLine" | "totalLines"
  >,
): PinDetail {
  return rule.notLoadedFromLine === null
    ? { state: "loaded" }
    : {
        state: rule.cutByTotal ? "cutByTotal" : "cutByFile",
        chars: rule.chars,
        from: rule.notLoadedFromLine,
        to: rule.totalLines,
      };
}

/** What a tool result says about the pin of a file that was just stored. */
export async function describePin({
  userId,
  path,
  content,
  stored,
  locale,
  logger,
}: {
  userId: string;
  path: string;
  content: string;
  stored: Frontmatter;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): Promise<PinStatus> {
  const { scopedTranslation } = await import("../i18n");
  const { t } = scopedTranslation.scopedT(locale);
  if (!path.startsWith(MEMORIES_ROOT)) {
    const pinDetail: PinDetail = { state: "wrongFolder" };
    return splitFrontmatter(content).meta.some(
      ({ key, value }) => key === "pinned" && value === "true",
    )
      ? { note: pinNote(t, pinDetail), pinDetail }
      : {};
  }
  const status = (pinned: boolean, pinDetail: PinDetail): PinStatus => ({
    pinned,
    note: pinNote(t, pinDetail),
    pinDetail,
  });
  if (!isRule(stored)) {
    if (
      !isArchived(stored) &&
      stored["pinned"] !== false &&
      asksForPin(content)
    ) {
      return { ...status(false, { state: "unread" }), pinFits: false };
    }
    return status(false, {
      state: isArchived(stored) ? "archived" : "notLoaded",
    });
  }
  try {
    const rules = await loadPinnedRules(userId);
    const entry = rules.find((item) => item.path === path);
    if (!entry) {
      // An empty file: pinned, nothing to load yet.
      return { pinned: true, pinFits: true };
    }
    const pushedOut = rules
      .filter((item) => item.cutByTotal && item.path !== path)
      .map((item) => item.path);
    return {
      ...status(true, { ...ruleDetail(entry), pushedOut }),
      pinFits: entry.notLoadedFromLine === null,
    };
  } catch (error) {
    // The file is stored; only the fit is unknown.
    logger.error("Failed to load pinned Cortex rules for a tool result", {
      userId,
      error: parseError(error),
    });
    return { pinned: true };
  }
}
