"use client";

/** The open alerts of a topic, for the screen that owns it. Nothing when none is open. */

import { Div } from "next-vibe/ui/components/div";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import definitions from "./definition";
import { AlertCaseState, type AlertKindValue } from "./enum";
import { CaseCard } from "./widget";

function OpenCaseList({
  kind,
}: {
  kind: typeof AlertKindValue;
}): JSX.Element | null {
  const t = useWidgetTranslation<typeof definitions.GET>();
  const cases = useWidgetValue<typeof definitions.GET>()?.cases ?? [];
  return cases.length > 0 ? (
    <SectionGroup title={t(kind)}>
      <Div className="flex flex-col gap-4">
        {cases.map((alert) => (
          <CaseCard key={alert.id} alert={alert} />
        ))}
      </Div>
    </SectionGroup>
  ) : null;
}

export function OpenAlertCases({
  kinds,
}: {
  kinds: readonly (typeof AlertKindValue)[];
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  // The command line and other agents ask the alerts tool itself.
  if (!useWidgetIsInteractive()) {
    return null;
  }
  return (
    <>
      {kinds.map((kind) => (
        <EndpointsPage
          key={kind}
          endpoint={{ GET: definitions.GET }}
          endpointOptions={{
            read: {
              initialState: { kind, state: AlertCaseState.OPEN, limit: 20 },
            },
          }}
          widget={<OpenCaseList kind={kind} />}
          locale={locale}
          logger={logger}
          platform={platform}
          user={user}
        />
      ))}
    </>
  );
}
