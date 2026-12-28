"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { H2 } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import type { JSX } from "react";

import { SkillStatus } from "../enum";
import { scopedTranslation as skillLabels } from "../labels/i18n";
import type definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

export function SkillModerationContainer({
  field,
}: CustomWidgetProps): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { t: skillLabel } = skillLabels.scopedT(locale);
  const form = useWidgetForm<typeof definition.GET>();
  const mutations = useWidgetEndpointMutations();
  const { push } = useWidgetNavigation();
  const offset = form.watch("offset") ?? 0;
  const limit = form.watch("limit") ?? 50;
  const formatCount = new Intl.NumberFormat(stableIntlLocale(locale));
  const moveTo = (start: number): void => {
    form.setValue("offset", start, { shouldDirty: true });
  };

  const handleModerate = (id: string, action: "hide" | "clear"): void => {
    void import("./definition").then(({ default: moderation }) => {
      push(moderation.PATCH, {
        data: { id, action },
        renderInModal: true,
        popNavigationOnSuccess: 1,
        onSuccessCallback: () => void mutations?.read?.refetch(),
      });
      return undefined;
    });
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("get.title")}
        backButton={<NavigateButtonWidget field={field.children.backButton} />}
        titleAccessory={
          data && <Span>{formatCount.format(data.totalCount)}</Span>
        }
        actions={
          interactive &&
          data &&
          (offset > 0 || data.totalCount > limit) && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={offset === 0}
                onClick={() => moveTo(Math.max(0, offset - limit))}
              >
                {t("get.previous")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={offset + limit >= data.totalCount}
                onClick={() => moveTo(offset + limit)}
              >
                {t("get.next")}
              </Button>
            </>
          )
        }
      />
      {response?.success === false ? (
        <EmptyBlock
          title={t("get.errors.server.title")}
          message={response.message}
          action={
            interactive
              ? {
                  label: t("get.retry"),
                  onClick: () => void mutations?.read?.refetch(),
                }
              : undefined
          }
        />
      ) : !data ? (
        <LoadingBlock message={t("get.loading")} />
      ) : data.skills.length === 0 ? (
        <EmptyBlock
          title={offset > 0 ? t("get.emptyPage") : t("get.empty")}
          action={
            interactive && offset > 0
              ? {
                  label: t("get.firstPage"),
                  onClick: () => moveTo(0),
                }
              : undefined
          }
        />
      ) : (
        <Div className="divide-y rounded-lg border bg-card">
          {data.skills.map((skill) => (
            <Div
              key={skill.id}
              className="flex flex-col gap-3 p-4 @lg:flex-row @lg:items-center @lg:justify-between"
            >
              <Div className="min-w-0 space-y-2">
                <H2 className="break-words border-0 pb-0 text-base font-semibold">
                  {skill.name}
                </H2>
                <Div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <Span>
                    {`${t("get.response.skills.reportCount.content")} · ${formatCount.format(skill.reportCount)}`}
                  </Span>
                  <Span>
                    {`${t("get.response.skills.voteCount.content")} · ${formatCount.format(skill.voteCount)}`}
                  </Span>
                  {skill.status && (
                    <StatusPill
                      status={skillLabel(skill.status)}
                      variant={
                        skill.status === SkillStatus.PUBLISHED
                          ? "success"
                          : "muted"
                      }
                    />
                  )}
                </Div>
              </Div>
              {interactive && (
                <Div className="flex flex-wrap gap-2">
                  {skill.status === SkillStatus.PUBLISHED && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleModerate(skill.id, "hide")}
                    >
                      {t("patch.actions.hide")}
                    </Button>
                  )}
                  <Button
                    type="button"
                    onClick={() => handleModerate(skill.id, "clear")}
                  >
                    {t("patch.actions.clear")}
                  </Button>
                </Div>
              )}
            </Div>
          ))}
        </Div>
      )}
    </WidgetShell>
  );
}

SkillModerationContainer.cliWidget = true;
