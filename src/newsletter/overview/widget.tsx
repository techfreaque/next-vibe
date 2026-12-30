"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Div } from "next-vibe/ui/components/div";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { ControlPanelActionsMenu } from "next-vibe/unified-ui/templates/control-panel";
import { type JSX, useState } from "react";

import writeDefinition from "../write/definition";
import { NewsletterCompose } from "../write/widget";
import type definition from "./definition";

export function NewsletterOverviewWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const navigate = useRelatedEntityNavigation();
  const [resultsOnly, setResultsOnly] = useState(false);

  if (!interactive || resultsOnly) {
    return (
      <SenseDashboardWidget
        compactActions
        footer={
          resultsOnly ? (
            <WidgetHeader
              title={t("title")}
              actions={
                <ControlPanelActionsMenu
                  locale={locale}
                  label={t("more")}
                  actions={[
                    {
                      id: "return",
                      label: t("write"),
                      run: () => setResultsOnly(false),
                    },
                  ]}
                />
              }
            />
          ) : undefined
        }
      />
    );
  }

  return (
    <WidgetShell>
      <Div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        <WidgetHeader
          size="page"
          title={t("title")}
          actions={
            <ControlPanelActionsMenu
              locale={locale}
              label={t("more")}
              actions={[
                {
                  id: "reports",
                  label: t("allResults"),
                  run: () =>
                    navigate(() =>
                      import("@/leads/campaigns/stats/definition").then(
                        ({ default: stats }) => stats.GET,
                      ),
                    ),
                },
                {
                  id: "dashboard",
                  label: t("dashboard"),
                  run: () => setResultsOnly(true),
                },
              ]}
            />
          }
        />
        <EndpointsPage
          endpoint={writeDefinition}
          widget={<NewsletterCompose embedded />}
          user={user}
          locale={locale}
          logger={logger}
          platform={platform}
          navigationOverride={navigation}
        />
        <SenseDashboardWidget inline controls={false} />
      </Div>
    </WidgetShell>
  );
}
