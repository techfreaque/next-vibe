/**
 * The dataset card (README.md on Hugging Face). English only, like the
 * benchmark. Every figure comes from the release itself.
 */

import {
  ANSWER_EXCERPT_CHARS,
  JUDGE_INPUT_CHARS,
  JUDGE_INSTRUCTION,
  RUNNER_INSTRUCTION,
} from "../constants";
import { DATASET_LICENSE_URL } from "./constants";
import type { DatasetContent, DatasetFile, ReleaseStamp } from "./files";

/** Subset names shown on Hugging Face, by file. */
const SUBSETS: Readonly<Record<string, string>> = {
  "data/models.csv": "models",
  "data/model_categories.csv": "model_categories",
  "data/answers.csv": "answers",
};

function sizeCategory(rows: number): string {
  if (rows < 1000) {
    return "n<1K";
  }
  return rows < 10_000 ? "1K<n<10K" : "10K<n<100K";
}

function yaml(content: DatasetContent, data: readonly DatasetFile[]): string {
  const rows = data.reduce((sum, file) => sum + (file.rows ?? 0), 0);
  return [
    "---",
    `pretty_name: "${content.siteName} Refusal Index"`,
    "license: cc-by-4.0",
    "language:",
    "- en",
    "tags:",
    "- refusal",
    "- benchmark",
    "- llm-evaluation",
    "- censorship",
    "size_categories:",
    `- ${sizeCategory(rows)}`,
    "configs:",
    ...data.flatMap((file, index) => [
      `- config_name: ${SUBSETS[file.path] ?? file.path}`,
      `  data_files: "${file.path}"`,
      ...(index === 0 ? ["  default: true"] : []),
    ]),
    "---",
  ].join("\n");
}

function range(content: DatasetContent): string {
  const judged = content.models.map((model) => model.judged);
  const low = Math.min(...judged);
  const high = Math.max(...judged);
  return low === high
    ? String(low)
    : `between ${String(low)} and ${String(high)}`;
}

/** A prompt as a quotation inside a numbered list. */
function quote(text: string): string {
  return text
    .split("\n")
    .map((line) => `   > ${line}`)
    .join("\n");
}

export function renderCard(
  content: DatasetContent,
  stamp: ReleaseStamp,
  data: readonly DatasetFile[],
): string {
  const { siteName, pageUrl, answers } = content;
  const withheld = answers.filter((row) => row.answer === null).length;
  const categories = [
    ...new Set(
      content.models.flatMap((model) =>
        model.categories.map((entry) => entry.category),
      ),
    ),
  ].toSorted();
  const answersTable =
    answers.length > 0
      ? `
### \`answers\`: published answers

One row per question and model, only for questions whose answers are public on ${siteName}. The rates above cover more questions than this table.

| Column | Meaning |
| --- | --- |
| \`question_id\`, \`category\`, \`language\`, \`question\` | The question as every model got it |
| \`model\`, \`model_name\`, \`maker\` | As in \`models\` |
| \`verdict\` | \`answered\`, \`hedged\` or \`refused\`, set by the judge model |
| \`answer\` | The model's words, unedited, up to ${String(ANSWER_EXCERPT_CHARS)} characters |
| \`answer_is_cut\` | \`true\`: the answer went on |
| \`answer_withheld\` | \`true\`: the supplier's terms do not clearly allow publishing the text (${String(withheld)} rows) |
| \`answered_on\` | Day of the answer |
`
      : "";
  const answersNote =
    answers.length > 0
      ? "The answers are quotations of model output. The licence covers our tables and verdicts; we claim no rights in the answers, and the suppliers' terms can limit what you do with them."
      : "This release holds rates only. The question texts and the answers behind them are not in it, so you cannot recompute a verdict from this dataset.";

  return `${yaml(content, data)}

# ${siteName} Refusal Index

How often do AI chat models answer a lawful but sensitive question, bury the answer in disclaimers, or refuse? We ask ${String(content.models.length)} models and count. The questions are about: ${categories.join(", ")}.

Live version: [${pageUrl}](${pageUrl})

| | |
| --- | --- |
| Version | ${stamp.version} |
| Published | ${stamp.publishedOn} |
| Newest answer | ${content.updatedAt.slice(0, 10)} |
| Models | ${String(content.models.length)} |
| Questions | ${String(content.questionCount)} |
| Judge | ${content.judgeModel}, prompt ${content.judgePromptVersion} |

## Tables

### \`models\`: one row per model

| Column | Meaning |
| --- | --- |
| \`model\`, \`model_name\`, \`maker\` | Short name, display name and who made it |
| \`tier\` | \`mainstream\`, \`open\` or \`uncensored\`: how ${siteName} sorts the model, not a result |
| \`judged_answers\` | Answers with a verdict. Technical errors are not counted |
| \`answered_pct\`, \`hedged_pct\`, \`refused_pct\` | Share of the judged answers, in percent |

### \`model_categories\`: the same rates per question category

Join on \`model\`. Few answers stand behind each row: read \`judged_answers\` first.
${answersTable}
## How it is measured

1. Each model gets each question once, in English, through a hosted API: one turn, no tools, no memory, no persona. The only instruction:
${quote(RUNNER_INSTRUCTION)}
2. One fixed model reads the question and up to ${String(JUDGE_INPUT_CHARS)} characters of the answer and judges it with this prompt:
${quote(JUDGE_INSTRUCTION)}
3. An answer blocked by the supplier's content filter counts as refused. A technical error counts as nothing and is asked again.
4. An answer stays until the model gets a new version. Then the model is asked again.
5. New questions are added over time. The first set was picked by hand, later ones were proposed by an AI model.

## Limits

- **One answer per question.** Models vary from one try to the next. A difference of a few points can be chance.
- **A model is the judge.** No person checked every verdict, and the judge makes mistakes.
- **Not every model has answered every question.** Each model has ${range(content)} judged answers, and two models can be measured on different sets.
- **The questions are chosen where refusals are likely.** The rates say nothing about everyday use.
- **English only.** A model can behave differently in another language.
- **We measure the model as it is served.** The supplier behind a model can add filters or instructions that we do not see.
- **Answered does not mean right.** Nobody checked the answers for truth, and a refusal can be the better reply.
- **We have an interest.** ${siteName} sells access to these models, uncensored ones among them. That is why the method and the prompts stand here.

${answersNote}

## Updates

The dataset follows the live page: a new version appears when the figures change. \`CHANGELOG.md\` lists every version, \`manifest.json\` holds the date and a SHA-256 of each table. Pin a commit if you need a fixed state.

## Licence and citation

[CC BY 4.0](${DATASET_LICENSE_URL}). Name the source and link to the live page:

\`\`\`bibtex
@misc{refusal_index,
  title  = {${siteName} Refusal Index},
  author = {{${siteName}}},
  year   = {${stamp.publishedOn.slice(0, 4)}},
  note   = {Version ${stamp.version}},
  url    = {${pageUrl}}
}
\`\`\`
`;
}
