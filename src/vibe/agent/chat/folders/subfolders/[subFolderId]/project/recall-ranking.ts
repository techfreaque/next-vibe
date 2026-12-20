import { cosineSimilarity } from "../../../../../cortex/_shared/vector-utils";
import type { ProjectContextFile } from "./repository";

const EXCERPT_CHARS = 600;
const MAX_EXCERPTS = 8;
const MAX_EXCERPTS_PER_FILE = 2;
const MIN_SIMILARITY = 0.4;
const COMMON_WORDS = new Set(
  "about after again all also am an and are as at be been before being but by can could did do does for from had has have her here him his how if in into is it its just may me more my of on only or our out please she should so some than that the their them then there these they this those through to too upon us use was we were what when where which who will with would you your".split(
    " ",
  ),
);

export interface ProjectRecallQuery {
  text: string;
  embedding: number[] | null;
  weight: number;
}

interface ProjectExcerpt {
  path: string;
  section: string;
  line: number;
  text: string;
}

function keywords(text: string): Set<string> {
  const words = text.normalize("NFKC").match(/[\p{L}\p{N}\p{M}]+/gu) ?? [];
  return new Set(
    words.flatMap((word) => {
      const lower = word.toLowerCase();
      const possibleName = word === "May" || word === "Will";
      return word.length > 1 && (possibleName || !COMMON_WORDS.has(lower))
        ? [lower]
        : [];
    }),
  );
}

function passages(file: ProjectContextFile): ProjectExcerpt[] {
  const result: ProjectExcerpt[] = [];
  const headings: string[] = [];
  const lines = file.content.split(/\r?\n/);
  let text = "";
  let startLine = 1;

  function flush(): void {
    if (text.trim()) {
      result.push({
        path: file.path,
        section: headings.filter(Boolean).join(" › ").slice(0, 160),
        line: startLine,
        text: text.trim(),
      });
    }
    text = "";
  }

  for (const [index, rawLine] of lines.entries()) {
    const heading = /^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/.exec(rawLine);
    if (heading) {
      flush();
      const depth = heading[1].length;
      headings.length = depth;
      headings[depth - 1] = heading[2];
      continue;
    }

    let line = rawLine.trim();
    if (text.length + 1 + line.length > EXCERPT_CHARS) {
      flush();
    }
    while (line.length > EXCERPT_CHARS) {
      const space = line.lastIndexOf(" ", EXCERPT_CHARS);
      const end = space > EXCERPT_CHARS / 2 ? space : EXCERPT_CHARS;
      startLine = index + 1;
      text = line.slice(0, end);
      flush();
      line = line.slice(end).trimStart();
    }
    if (!text && line) {
      startLine = index + 1;
    }
    if (text || line) {
      text = text ? `${text}\n${line}` : line;
    }
  }
  flush();
  return result;
}

/** Use existing file vectors for semantic relevance and rank the file's passages by keyword matches. */
export function rankProjectExcerpts(
  files: ProjectContextFile[],
  query: ProjectRecallQuery[],
): ProjectExcerpt[] {
  const queryTerms = new Map<string, number>();
  for (const message of query) {
    for (const word of keywords(message.text)) {
      queryTerms.set(word, Math.max(queryTerms.get(word) ?? 0, message.weight));
    }
  }

  const ranked = files.flatMap((file) => {
    const fileEmbedding = file.embedding;
    const semantic = fileEmbedding
      ? Math.max(
          0,
          ...query.map(({ embedding, weight }) => {
            const similarity =
              embedding?.length === fileEmbedding.length
                ? cosineSimilarity(fileEmbedding, embedding)
                : 0;
            return similarity >= MIN_SIMILARITY ? similarity * weight : 0;
          }),
        )
      : 0;
    const titleWords = keywords(file.name);
    const filePassages = passages(file);
    const matches = filePassages
      .map((passage) => {
        const headingWords = keywords(passage.section);
        const passageWords = keywords(passage.text);
        let keywordScore = 0;
        for (const [word, weight] of queryTerms) {
          if (headingWords.has(word) || passageWords.has(word)) {
            keywordScore += weight * (headingWords.has(word) ? 1.5 : 1);
          }
        }
        return { passage, keywordScore };
      })
      .filter(({ keywordScore }) => keywordScore > 0)
      .toSorted((a, b) => b.keywordScore - a.keywordScore);

    if (matches.length > 0) {
      return matches
        .slice(0, MAX_EXCERPTS_PER_FILE)
        .map(({ passage, keywordScore }) => ({
          passage,
          score: keywordScore + semantic,
        }));
    }

    const titleScore = [...queryTerms].reduce(
      (score, [word, weight]) => score + (titleWords.has(word) ? weight : 0),
      0,
    );
    const first = filePassages[0];
    return first && (query.length === 0 || semantic > 0 || titleScore > 0)
      ? [{ passage: first, score: semantic + titleScore }]
      : [];
  });

  return ranked
    .toSorted((a, b) => b.score - a.score)
    .slice(0, MAX_EXCERPTS)
    .map(({ passage }) => passage);
}
