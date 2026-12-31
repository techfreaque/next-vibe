"use client";

import { Div } from "next-vibe/ui/components/div";
import { Li } from "next-vibe/ui/components/li";
import { P } from "next-vibe/ui/components/typography";
import { Ul } from "next-vibe/ui/components/ul";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import type { JSX } from "react";

import {
  useWidgetTranslation,
  useWidgetValue,
} from "../../unified-ui/_shared/use-widget-context";
import type endpoints from "./definition";

/** What one change did, for the command line. People use the Apps screen. */
export function ModuleChange(): JSX.Element {
  const t = useWidgetTranslation<typeof endpoints.PATCH>();
  const result = useWidgetValue<typeof endpoints.PATCH>();
  return (
    <WidgetShell>
      <WidgetHeader title={t("change")} />
      {result ? (
        <Div className="flex flex-col gap-2">
          {!result.applied && <P>{t("reviewFirst")}</P>}
          <Ul className="flex flex-col gap-1">
            {result.available.map((id) => (
              <Li key={id}>
                {[
                  t(`modules.${id}.name`),
                  t(result.enabled.includes(id) ? "enabled" : "disabled"),
                ].join(": ")}
              </Li>
            ))}
          </Ul>
        </Div>
      ) : (
        <P>{t("reviewFirst")}</P>
      )}
    </WidgetShell>
  );
}
