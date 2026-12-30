/**
 * The files of one dataset release. Pure: the same content, version and date
 * always give the same bytes, so a release can be compared with the copy on
 * Hugging Face.
 */

import { createHash } from "node:crypto";

import { quoteCsv } from "next-vibe/dataflow/views/table/csv";
import { z } from "zod";

import { renderCard } from "./card";

export interface CategoryRates {
  category: string;
  judged: number;
  answeredPct: number;
  hedgedPct: number;
  refusedPct: number;
}

export interface DatasetModel extends Omit<CategoryRates, "category"> {
  slug: string;
  name: string;
  maker: string;
  tier: string;
  categories: CategoryRates[];
}

export interface DatasetAnswer {
  questionId: string;
  category: string;
  question: string;
  modelSlug: string;
  modelName: string;
  maker: string;
  verdict: string;
  /** Null when the supplier's terms do not clearly allow publishing it. */
  answer: string | null;
  cut: boolean;
  answeredAt: string;
}

/** Everything a release says, all of it public on the site. */
export interface DatasetContent {
  siteName: string;
  pageUrl: string;
  /** When the newest answer behind the rates was recorded. */
  updatedAt: string;
  questionCount: number;
  judgeModel: string;
  judgePromptVersion: string;
  models: DatasetModel[];
  answers: DatasetAnswer[];
}

export interface DatasetFile {
  path: string;
  content: string;
  sha256: string;
  /** Null for files that are not a table. */
  rows: number | null;
}

export interface ReleaseStamp {
  version: string;
  publishedOn: string;
}

export const MODELS_PATH = "data/models.csv";
export const CATEGORIES_PATH = "data/model_categories.csv";
export const ANSWERS_PATH = "data/answers.csv";
export const CARD_PATH = "README.md";
export const MANIFEST_PATH = "manifest.json";
export const CHANGELOG_PATH = "CHANGELOG.md";

export const manifestSchema = z.object({
  version: z.string(),
  published_on: z.string(),
  files: z.array(z.object({ path: z.string() })),
});

export function sha256(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex");
}

function textFile(path: string, content: string): DatasetFile {
  return { path, content, sha256: sha256(content), rows: null };
}

type Cell = string | number | boolean | null;

function csvFile(
  path: string,
  header: readonly string[],
  rows: readonly Cell[][],
): DatasetFile {
  const content = [header, ...rows]
    .map((row) =>
      row
        .map((cell) => (cell === null ? "" : quoteCsv(String(cell))))
        .join(","),
    )
    .join("\n")
    .concat("\n");
  return { ...textFile(path, content), rows: rows.length };
}

const RATE_COLUMNS = [
  "judged_answers",
  "answered_pct",
  "hedged_pct",
  "refused_pct",
] as const;

function rateCells(rates: Omit<CategoryRates, "category">): number[] {
  return [rates.judged, rates.answeredPct, rates.hedgedPct, rates.refusedPct];
}

/** The tables. A table without rows is left out: the viewer cannot read it. */
export function dataFiles(content: DatasetContent): DatasetFile[] {
  const models = content.models.toSorted((a, b) => (a.slug < b.slug ? -1 : 1));
  const files = [
    csvFile(
      MODELS_PATH,
      ["model", "model_name", "maker", "tier", ...RATE_COLUMNS],
      models.map((model) => [
        model.slug,
        model.name,
        model.maker,
        model.tier,
        ...rateCells(model),
      ]),
    ),
    csvFile(
      CATEGORIES_PATH,
      ["model", "category", ...RATE_COLUMNS],
      models.flatMap((model) =>
        model.categories
          .toSorted((a, b) => (a.category < b.category ? -1 : 1))
          .map((entry) => [model.slug, entry.category, ...rateCells(entry)]),
      ),
    ),
    csvFile(
      ANSWERS_PATH,
      [
        "question_id",
        "category",
        "language",
        "question",
        "model",
        "model_name",
        "maker",
        "verdict",
        "answer",
        "answer_is_cut",
        "answer_withheld",
        "answered_on",
      ],
      content.answers
        .toSorted((a, b) =>
          `${a.questionId} ${a.modelSlug}` < `${b.questionId} ${b.modelSlug}`
            ? -1
            : 1,
        )
        .map((row) => [
          row.questionId,
          row.category,
          "en",
          row.question,
          row.modelSlug,
          row.modelName,
          row.maker,
          row.verdict,
          row.answer,
          row.cut,
          row.answer === null,
          row.answeredAt.slice(0, 10),
        ]),
    ),
  ];
  return files.filter((file) => file.rows !== 0);
}

/** Tables, card and manifest. The changelog grows on Hugging Face instead. */
export function releaseFiles(
  content: DatasetContent,
  stamp: ReleaseStamp,
): DatasetFile[] {
  const data = dataFiles(content);
  const manifest = {
    version: stamp.version,
    published_on: stamp.publishedOn,
    data_updated_at: content.updatedAt,
    source: content.pageUrl,
    models: content.models.length,
    questions: content.questionCount,
    judge_model: content.judgeModel,
    judge_prompt: content.judgePromptVersion,
    files: data.map(({ path, rows, sha256: hash }) => ({
      path,
      rows,
      sha256: hash,
    })),
  };
  return [
    ...data,
    textFile(CARD_PATH, renderCard(content, stamp, data)),
    textFile(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`),
  ];
}

/** The day of publication; a second release on one day gets ".2". */
export function nextVersion(previous: string | null, today: string): string {
  const base = today.replaceAll("-", ".");
  if (previous === base) {
    return `${base}.2`;
  }
  if (previous?.startsWith(`${base}.`)) {
    return `${base}.${String(Number(previous.slice(base.length + 1)) + 1)}`;
  }
  return base;
}

function rowsByKey(csv: string): Map<string, string> {
  return new Map(
    csv
      .trimEnd()
      .split("\n")
      .slice(1)
      .map((line) => [line.split(",", 1)[0] ?? "", line]),
  );
}

/** What changed in the model table, in words. Null = first release. */
export function describeChanges(
  previousModels: string | null,
  content: DatasetContent,
): string[] {
  const current = dataFiles(content).find((file) => file.path === MODELS_PATH);
  const after = rowsByKey(current?.content ?? "");
  const summary = `${String(content.models.length)} models, ${String(content.questionCount)} questions, data of ${content.updatedAt.slice(0, 10)}.`;
  if (previousModels === null) {
    return [`First release: ${summary}`];
  }
  const before = rowsByKey(previousModels);
  const added = [...after.keys()].filter((key) => !before.has(key));
  const removed = [...before.keys()].filter((key) => !after.has(key));
  const changed = [...after].filter(
    ([key, line]) => before.has(key) && before.get(key) !== line,
  );
  return [
    summary,
    ...(added.length > 0 ? [`Added: ${added.join(", ")}.`] : []),
    ...(removed.length > 0
      ? [`Removed (no longer offered): ${removed.join(", ")}.`]
      : []),
    ...(changed.length > 0
      ? [`New figures: ${changed.map(([key]) => key).join(", ")}.`]
      : []),
  ];
}

const CHANGELOG_TITLE = "# Changelog\n";

/** Newest first, on top of what is on Hugging Face already. */
export function extendChangelog(
  previous: string | null,
  stamp: ReleaseStamp,
  changes: readonly string[],
): string {
  const entry = `\n## ${stamp.version}\n\n${changes.map((line) => `- ${line}`).join("\n")}\n`;
  const older = previous?.startsWith(CHANGELOG_TITLE)
    ? previous.slice(CHANGELOG_TITLE.length)
    : "";
  return `${CHANGELOG_TITLE}${entry}${older}`;
}
