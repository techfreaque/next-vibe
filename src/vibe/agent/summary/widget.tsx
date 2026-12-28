"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { H2, P } from "next-vibe/ui/components/typography";
import { CategorySummaryPanel } from "next-vibe/unified-ui/_shared/category-summary-panel";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetEndpointMutations,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { resolveEndpoint } from "next-vibe/unified-ui/hooks/resolve-endpoint";
import type { JSX } from "react";

import type definitions from "./definition";

export function AiSummaryWidget(): JSX.Element {
  const summary = useWidgetValue<typeof definitions.GET>()?.summary;
  const response = useWidgetResponse();
  const mutations = useWidgetEndpointMutations();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();

  const open = ({
    alias,
    args,
    urlPathParams,
  }: {
    alias: string;
    args?: Record<string, string>;
    urlPathParams?: Record<string, string>;
  }): void => {
    void resolveEndpoint(alias).then((endpoint) => {
      if (endpoint) {
        push(endpoint, { data: args, urlPathParams });
      }
      return undefined;
    });
  };

  const reported = summary?.attention.find(
    (alert) => alert.label === "reported",
  );
  const count = new Intl.NumberFormat(stableIntlLocale(locale));
  return (
    // The start page and the tool page name it already: no second title here.
    <Div className="flex min-w-0 flex-col gap-5">
      {summary ? (
        <>
          <Div className="flex flex-col gap-3 rounded-lg border bg-card p-4 @lg:flex-row @lg:items-center @lg:justify-between">
            <Div className="min-w-0 space-y-1">
              <H2 className="text-base font-semibold">{t("moderation")}</H2>
              <P className="text-sm text-muted-foreground">
                {reported
                  ? t("reportedTotal", { count: count.format(reported.count) })
                  : summary.attentionAvailable
                    ? t("clear")
                    : t("unavailable")}
              </P>
            </Div>
            {interactive && (
              <Div className="flex flex-wrap gap-2">
                {reported && (
                  <Button type="button" onClick={() => open(reported.drill)}>
                    {t("reviewSkills")}
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => open({ alias: "chat-moderation" })}
                >
                  {t("reviewChats")}
                </Button>
              </Div>
            )}
          </Div>
          <Div className="flex flex-col gap-3 @lg:grid @lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
            <Div className="min-w-0 space-y-2">
              <H2 className="text-base font-semibold">
                {t("conversationActivity")}
              </H2>
              <P className="text-sm text-muted-foreground">
                {t("conversationPeriod", {
                  from: formatDocDate(summary.from, locale),
                  to: formatDocDate(summary.to, locale),
                })}
              </P>
              <CategorySummaryPanel
                summary={{
                  ...summary,
                  kpis: summary.kpis.filter(
                    (metric) => metric.label === "conversations",
                  ),
                }}
                section="metrics"
                locale={locale}
                translate={t}
                attentionTitle={t("attention")}
                clearLabel={t("clear")}
                unavailable={t("unavailable")}
                recentTitle={t("recent")}
              />
            </Div>
            <Div className="min-w-0 space-y-2">
              <H2 className="text-base font-semibold">{t("catalog")}</H2>
              <Div className="grid grid-cols-2 gap-2 @lg:grid-cols-3">
                <CategorySummaryPanel
                  summary={{
                    ...summary,
                    kpis: summary.kpis.filter(
                      (metric) => metric.label !== "conversations",
                    ),
                    destinationCounts: undefined,
                  }}
                  section="metrics"
                  locale={locale}
                  translate={t}
                  attentionTitle={t("attention")}
                  clearLabel={t("clear")}
                  unavailable={t("unavailable")}
                  recentTitle={t("recent")}
                  onOpen={interactive ? open : undefined}
                />
              </Div>
            </Div>
          </Div>
        </>
      ) : response?.success === false ? (
        <EmptyBlock
          title={t("failed")}
          message={response.message}
          action={
            interactive
              ? {
                  label: t("retry"),
                  onClick: () => void mutations?.read?.refetch(),
                }
              : undefined
          }
        />
      ) : (
        <LoadingBlock message={t("loading")} />
      )}
    </Div>
  );
}

AiSummaryWidget.cliWidget = true;
