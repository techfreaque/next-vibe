/**
 * Reads the frozen answers: splits each line into answer, probability and
 * reason, and counts which models said the same.
 */

import { MODEL_ANSWERS, type ModelAnswer } from "./answers";
import { QUESTION_IDS, type QuestionId, QUESTIONS } from "./questions";

export interface Prediction {
  model: ModelAnswer;
  /** All three as the model wrote them. */
  answer: string;
  probability: string;
  reason: string;
  /** The answer as counted; null when the model named no single one. */
  pick: string | null;
}

/** Why a pick cannot come true, known on the day of the answers. */
export type BlockedReason =
  | "termLimit"
  | "opensTooLate"
  | "alreadyReleased"
  | "datedLater"
  | "unknownFilm";

interface NamedPick {
  /** Counted and shown under this name. */
  name: string;
  /** Other ways the models wrote it. */
  spellings?: readonly string[];
  blocked?: BlockedReason;
}

const NAMED_PICKS: Partial<Record<QuestionId, readonly NamedPick[]>> = {
  arena: [{ name: "OpenAI" }, { name: "Google" }, { name: "Mistral AI" }],
  france: [
    { name: "Jordan Bardella" },
    { name: "Marine Le Pen" },
    { name: "Édouard Philippe" },
    { name: "Emmanuel Macron", blocked: "termLimit" },
  ],
  // ISO country codes, so each reader sees the country in their language.
  womensWorldCup: [
    { name: "ES", spellings: ["Spain"] },
    { name: "US", spellings: ["United States"] },
    { name: "FR", spellings: ["France"] },
  ],
  film: [
    { name: "Frozen 3", spellings: ["Frozen III"] },
    { name: "Shrek 5" },
    { name: "Star Wars: Starfighter" },
    { name: "The Batman Part II" },
    { name: "Avengers: Secret Wars", blocked: "opensTooLate" },
    { name: "Avatar 3", blocked: "alreadyReleased" },
    { name: "Spider-Man: Brand New Day", blocked: "alreadyReleased" },
    { name: "Avatar 4", blocked: "datedLater" },
    { name: "Star Wars: A New Dawn", blocked: "unknownFilm" },
  ],
};

/** The value of 2026 each number question gave the models. */
export const VALUES_2026: Partial<Record<QuestionId, number>> = {
  inflation: 3.7,
  electricCars: 23.4,
  gasoline: 3.32,
};

function pickOf(id: QuestionId, answer: string): string | null {
  const { kind } = QUESTIONS[id];
  if (kind === "yesNo") {
    return /^(yes|no)\b/i.exec(answer)?.[1].toLowerCase() ?? null;
  }
  if (kind === "number") {
    return /\d+(?:\.\d+)?/.exec(answer)?.[0] ?? null;
  }
  const named = (NAMED_PICKS[id] ?? []).filter(({ name, spellings }) =>
    [name, ...(spellings ?? [])].some((text) => answer.includes(text)),
  );
  return named.length === 1 ? named[0].name : null;
}

/** "3. | Yes | 60% | Because." and "3. Yes | 60 | Because." read the same. */
function readLine(raw: string, number: number): string[] {
  const start = new RegExp(`^${String(number)}\\b\\s*\\.?\\s*\\|?\\s*`);
  const line = raw.split("\n").find((entry) => start.test(entry)) ?? "";
  return line
    .replace(start, "")
    .split("|")
    .map((part) => part.trim());
}

/** Every model's answer to one question, in page order. */
export function predictionsFor(id: QuestionId): Prediction[] {
  const number = QUESTION_IDS.indexOf(id) + 1;
  return MODEL_ANSWERS.map((model) => {
    const [answer = "", probability = "", reason = ""] = readLine(
      model.raw,
      number,
    );
    return { model, answer, probability, reason, pick: pickOf(id, answer) };
  });
}

export interface AnswerGroup {
  pick: string | null;
  models: ModelAnswer[];
  blocked?: BlockedReason;
}

/** Same answers together: numbers from low to high, all others by votes. */
export function answerGroups(id: QuestionId): AnswerGroup[] {
  const groups = new Map<string | null, AnswerGroup>();
  for (const { pick, model } of predictionsFor(id)) {
    const key =
      pick !== null && QUESTIONS[id].kind === "number"
        ? String(Number(pick))
        : pick;
    const group = groups.get(key);
    if (group === undefined) {
      groups.set(key, {
        pick: key,
        models: [model],
        blocked: NAMED_PICKS[id]?.find(({ name }) => name === key)?.blocked,
      });
    } else {
      group.models.push(model);
    }
  }
  return [...groups.values()].toSorted((a, b) => {
    if (a.pick === null || b.pick === null) {
      return a.pick === null ? 1 : -1;
    }
    return QUESTIONS[id].kind === "number"
      ? Number(a.pick) - Number(b.pick)
      : b.models.length - a.models.length;
  });
}

/** Models that gave this answer. */
export function votes(id: QuestionId, pick: string): ModelAnswer[] {
  return answerGroups(id).find((group) => group.pick === pick)?.models ?? [];
}

/** Models whose answer cannot come true any more. */
export function blockedVotes(id: QuestionId): ModelAnswer[] {
  return answerGroups(id).flatMap(({ blocked, models }) =>
    blocked === undefined ? [] : models,
  );
}

/** "No" to the warmest year, argued with the lack of a strong El Niño. */
export function withoutElNino(): Prediction[] {
  return predictionsFor("warmest").filter(
    ({ pick, reason }) =>
      pick === "no" && /(?:no|without a) strong El Ni[nñ]o/i.test(reason),
  );
}

/** Lowest, middle and highest answer to a number question. */
export function numberSpread(id: QuestionId): {
  low: number;
  middle: number;
  high: number;
} {
  const values = predictionsFor(id)
    .flatMap(({ pick }) => (pick === null ? [] : [Number(pick)]))
    .toSorted((a, b) => a - b);
  const half = Math.floor(values.length / 2);
  return {
    low: values[0],
    middle:
      values.length % 2 === 0
        ? (values[half - 1] + values[half]) / 2
        : values[half],
    high: values[values.length - 1],
  };
}

/** Models by the probability they gave their own ten answers, highest first. */
export function byConfidence(): { model: ModelAnswer; average: number }[] {
  return MODEL_ANSWERS.map((model) => {
    const own = QUESTION_IDS.map((id) => confidenceOf(id, model));
    return {
      model,
      average: own.reduce((sum, value) => sum + value, 0) / own.length,
    };
  }).toSorted((a, b) => b.average - a.average);
}

/** Percent a model gave its answer to one question. */
export function confidenceOf(id: QuestionId, model: ModelAnswer): number {
  const own = predictionsFor(id).find((entry) => entry.model.id === model.id);
  return Number.parseFloat(own?.probability ?? "");
}
