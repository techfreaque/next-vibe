import {
  endpointToUrlSegment,
  getPreferredToolName,
} from "next-vibe/core/core-utils/path";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JsonValue } from "next-vibe/core/utils/json";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import type { z } from "zod";

/** The operator works from the development machine (AGENTS.md, Instances). */
const PRODUCTION_CLI = "vibe --hermes --thea";

export interface AlertFigure {
  label: string;
  value: string;
  /** The same figure on a normal day. */
  normal?: string;
}

export interface AlertStep {
  title: string;
  /** What it changes. */
  effect: string;
  /** How to take it back. */
  undo?: string;
  command?: string;
  link?: { label: string; href: string };
  /** The app did this by itself. */
  done?: true;
}

/** What a reader needs to decide without looking anything up. */
export interface AlertReport {
  /** The state, not the kind: "Free credits run out about 19:40". */
  subject: string;
  /** What happens, how bad, since when, better or worse. */
  summary: string;
  effects: AlertFigure[];
  cause: { text: string; proof: string[] };
  /** Best first. */
  steps:
    | []
    | [AlertStep]
    | [AlertStep, AlertStep]
    | [AlertStep, AlertStep, AlertStep];
  /** What happens if nobody does anything. */
  ifNothing: string;
  details: AlertFigure[];
}

export interface AlertContext {
  locale: CountryLanguage;
  appUrl: string;
  openedAt: Date;
  /** Set in the last mail of a case. */
  solvedAt: Date | null;
}

export interface AlertComposer {
  /** Null when stored facts no longer fit the schema. */
  compose: (facts: JsonValue, context: AlertContext) => AlertReport | null;
}

export function defineAlert<TFacts>(
  schema: z.ZodType<TFacts>,
  compose: (facts: TFacts, context: AlertContext) => AlertReport,
): AlertComposer {
  return {
    compose: (facts, context) => {
      const parsed = schema.safeParse(facts);
      return parsed.success ? compose(parsed.data, context) : null;
    },
  };
}

type RequestOf<TEndpoint extends CreateApiEndpointAny> = Partial<
  TEndpoint["types"]["RequestOutput"]
>;

function shellValue(value: JsonValue): string {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  return /^[\w.:/@+-]+$/.test(text)
    ? text
    : `'${text.replaceAll("'", `'\\''`)}'`;
}

/** The finished command and the filled-in screen of one tool call. */
export function toolCall<TEndpoint extends CreateApiEndpointAny>(
  endpoint: TEndpoint,
  data: RequestOf<TEndpoint>,
  { locale, appUrl }: Pick<AlertContext, "locale" | "appUrl">,
): { command: string; href: string } {
  const fields = Object.entries<JsonValue | undefined>(data).flatMap(
    ([key, value]) => (value === undefined ? [] : [{ key, value }]),
  );
  return {
    command: [
      PRODUCTION_CLI,
      getPreferredToolName(endpoint),
      ...fields.map(({ key, value }) => `--${key}=${shellValue(value)}`),
    ].join(" "),
    href: adminToolUrl(
      appUrl,
      locale,
      endpointToUrlSegment(endpoint),
      Object.fromEntries(
        fields.map(({ key, value }) => [
          key,
          typeof value === "string" ? value : JSON.stringify(value),
        ]),
      ),
    ),
  };
}
