"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { executeQuery } from "next-vibe/unified-ui/hooks/query-executor";
import { type JSX, useEffect, useState } from "react";

import definitions from "./definition";
import { scopedTranslation } from "./i18n";

const TYPING_PAUSE_MS = 350;

/**
 * Below the field of a public name: says that it is taken and offers free
 * ones. Shows nothing for a free name or when the check did not get through,
 * because saving checks again.
 */
export function PublicNameNotice({
  name,
  ownName,
  numbered = false,
  onPick,
}: {
  name: string | null | undefined;
  /** The saved name, which its owner may always keep. */
  ownName?: string;
  /** The form accepts a taken name and adds a number to it. */
  numbered?: boolean;
  onPick: (name: string) => void;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(locale);
  const [taken, setTaken] = useState<{
    name: string;
    suggestions: string[];
  } | null>(null);
  const wanted = name?.trim() ?? "";
  const unchanged =
    wanted.toLowerCase() === (ownName ?? "").trim().toLowerCase();

  useEffect(() => {
    // A cleared or overlong field has nothing to look up; the form says why.
    const request = definitions.GET.requestSchema.safeParse({ name: wanted });
    if (unchanged || !request.success) {
      return undefined;
    }
    const stale = new AbortController();
    const timer = setTimeout(() => {
      void (async (): Promise<void> => {
        const response = await executeQuery({
          endpoint: definitions.GET,
          logger,
          user,
          locale,
          requestData: request.data,
          pathParams: undefined,
        });
        if (!stale.signal.aborted) {
          setTaken(
            response.success && response.data.taken
              ? { name: wanted, suggestions: response.data.suggestions }
              : null,
          );
        }
      })();
    }, TYPING_PAUSE_MS);
    return (): void => {
      stale.abort();
      clearTimeout(timer);
    };
  }, [wanted, unchanged, locale, logger, user]);

  if (unchanged || taken?.name !== wanted) {
    return null;
  }
  return (
    <Div aria-live="polite" className="flex flex-col gap-2">
      <P className="m-0 text-sm">
        {t(numbered ? "notice.takenNumbered" : "notice.taken")}
      </P>
      <Div className="flex flex-wrap gap-2">
        {taken.suggestions.map((suggestion) => (
          <Button
            key={suggestion}
            type="button"
            variant="outline"
            size="sm"
            className="max-w-full"
            onClick={() => onPick(suggestion)}
          >
            {suggestion}
          </Button>
        ))}
      </Div>
    </Div>
  );
}
