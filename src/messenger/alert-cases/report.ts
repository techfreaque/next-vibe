import {
  endpointToUrlSegment,
  getPreferredToolName,
} from "next-vibe/core/core-utils/path";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JsonValue } from "next-vibe/core/utils/json";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { z } from "zod";

import type { InternalMailContent } from "../internal-mail";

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
  /** `counted`: a count or an open question, not a conclusion. */
  cause: { text: string; proof: string[]; counted?: boolean };
  /** Best first, three at most. */
  steps: AlertStep[];
  /** What happens if nobody does anything. */
  ifNothing: string;
  details: AlertFigure[];
  /** Records for the mail. In the app the first link opens them. */
  tables?: InternalMailContent["tables"];
}

export interface AlertContext {
  caseId: string;
  logger: EndpointLogger;
  locale: CountryLanguage;
  appUrl: string;
  openedAt: Date;
  /** Set in the last mail of a case. */
  solvedAt: Date | null;
}

interface AlertDefinition<TFacts> {
  schema: z.ZodType<TFacts>;
  /** The first word of the subject. Inbox rules sort by it. */
  tag: "unbottled" | "finance" | "risk review";
  compose: (
    facts: TFacts,
    context: AlertContext,
  ) => AlertReport | Promise<AlertReport>;
  /**
   * Nothing is left to do. Asked right away and every few minutes, with the
   * minutes since a check last reported it.
   */
  isOver?: (facts: TFacts, quiet: number) => Promise<boolean>;
  /** Over when no check has reported it for this long. */
  quietMinutes?: (facts: TFacts) => number;
  /** True when nobody has to act. The case shows in the app and mails nobody. */
  appOnly?: (facts: TFacts) => boolean;
  /** Further people who get the mails. */
  alsoTo?: (facts: TFacts) => readonly string[];
}

export interface AlertComposer {
  tag: AlertDefinition<never>["tag"];
  /** Null when stored facts no longer fit the schema. */
  compose: (
    facts: JsonValue,
    context: AlertContext,
  ) => Promise<AlertReport | null>;
  isOver: (facts: JsonValue, seenAt: Date, now: Date) => Promise<boolean>;
  appOnly: (facts: JsonValue) => boolean;
  alsoTo: (facts: JsonValue) => readonly string[];
}

export function defineAlert<TFacts>(
  alert: AlertDefinition<TFacts>,
): AlertComposer {
  const parse = (facts: JsonValue): TFacts | undefined =>
    alert.schema.safeParse(facts).data;
  return {
    tag: alert.tag,
    compose: async (stored, context) => {
      const facts = parse(stored);
      return facts === undefined ? null : await alert.compose(facts, context);
    },
    isOver: async (stored, seenAt, now) => {
      const facts = parse(stored);
      if (facts === undefined) {
        return false;
      }
      const quiet = (now.getTime() - seenAt.getTime()) / 60_000;
      const limit = alert.quietMinutes?.(facts);
      return (
        (limit !== undefined && quiet >= limit) ||
        ((await alert.isOver?.(facts, quiet)) ?? false)
      );
    },
    appOnly: (stored) => {
      const facts = parse(stored);
      return facts !== undefined && (alert.appOnly?.(facts) ?? false);
    },
    alsoTo: (stored) => {
      const facts = parse(stored);
      return facts === undefined ? [] : (alert.alsoTo?.(facts) ?? []);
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
