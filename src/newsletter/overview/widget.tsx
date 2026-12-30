"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Button } from "next-vibe/ui/components/button";
import { Div, type DivRefObject } from "next-vibe/ui/components/div";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { ControlPanelActionsMenu } from "next-vibe/unified-ui/templates/control-panel";
import { type JSX, useRef, useState } from "react";

import { scopedTranslation as resultsTranslation } from "@/leads/campaigns/stats/i18n";

import writeDefinition from "../write/definition";
import { NewsletterCompose } from "../write/widget";
import definition from "./definition";

export function NewsletterOverviewWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const navigate = useRelatedEntityNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const workspaceCompanyId = form?.watch("companyId");
  const isPlatform = form?.watch("platformNewsletter") === true;
  const companyId = isPlatform ? undefined : workspaceCompanyId;
  const canOpenPlatform =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  const view = useWidgetValue<typeof definition.GET>()?.view;
  const [resultsOnly, setResultsOnly] = useState(false);
  const latest = useRef<DivRefObject>(null);
  const { t: resultsT } = resultsTranslation.scopedT(locale);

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
            <Div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() => {
                  latest.current?.focus?.({ preventScroll: true });
                  latest.current?.scrollIntoView?.({ block: "start" });
                }}
              >
                {resultsT("figures.latestNewsletter")}
              </Button>
              <ControlPanelActionsMenu
                locale={locale}
                label={t("more")}
                actions={[
                  ...(workspaceCompanyId && canOpenPlatform
                    ? [
                        {
                          id: "scope",
                          label: t(
                            isPlatform
                              ? "companyNewsletter"
                              : "platformNewsletter",
                          ),
                          run: () =>
                            navigation.push(definition.GET, {
                              data: {
                                companyId: workspaceCompanyId,
                                platformNewsletter: !isPlatform,
                              },
                            }),
                        },
                      ]
                    : []),
                  ...(!companyId
                    ? [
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
                      ]
                    : []),
                  {
                    id: "dashboard",
                    label: t("dashboard"),
                    run: () => setResultsOnly(true),
                  },
                ]}
              />
            </Div>
          }
        />
        <EndpointsPage
          endpoint={writeDefinition}
          key={companyId ?? "platform"}
          widget={<NewsletterCompose embedded />}
          endpointOptions={{
            create: {
              initialState: { companyId, platformNewsletter: isPlatform },
            },
          }}
          user={user}
          locale={locale}
          logger={logger}
          platform={platform}
          navigationOverride={navigation}
        />
        {view?.companyId === (companyId ?? null) && (
          <Div ref={latest} tabIndex={-1} className="scroll-mt-24">
            <SenseDashboardWidget inline controls={false} />
          </Div>
        )}
      </Div>
    </WidgetShell>
  );
}
