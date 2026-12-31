"use client";

import { formatDate } from "next-vibe/core/i18n/core/localization-utils";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { AnalyticsToolbar } from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetOnSubmit,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { type JSX, useState } from "react";

import type definitions from "./definition";

export function ReferralCodeReportWidget({
  field: { children },
}: {
  field: (typeof definitions.GET)["fields"];
}): JSX.Element {
  const value = useWidgetValue<typeof definitions.GET>();
  const response = useWidgetResponse();
  const form = useWidgetForm<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const onSubmit = useWidgetOnSubmit();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const { read } = useWidgetEndpointMutations() ?? {};
  const navigate = useRelatedEntityNavigation();
  const canControl = interactive && !responseOnly;

  const code = form?.watch("code") ?? "";
  const [draft, setDraft] = useState<string | null>(null);

  function commitCode(): void {
    if (draft === null) {
      return;
    }
    const next = draft.trim();
    setDraft(null);
    if (next && next !== code) {
      form.setValue("code", next, { shouldDirty: true });
      onSubmit?.();
    }
  }

  const day = (iso: string): string => formatDate(new Date(iso), locale, "PP");

  function openUser(userId: string): void {
    navigate(
      () => import("@/users/view/definition").then((m) => m.default.GET),
      { data: { userId } },
    );
  }

  function openBonus(target: string): void {
    navigate(
      () => import("../code-bonus/definition").then((m) => m.default.POST),
      {
        data: { code: target },
        renderInModal: true,
        popNavigationOnSuccess: 1,
      },
    );
  }

  function openReassign(target: string): void {
    navigate(
      () => import("../code-reassign/definition").then((m) => m.default.POST),
      {
        data: { code: target },
        renderInModal: true,
        popNavigationOnSuccess: 1,
      },
    );
  }

  const codeInput = canControl ? (
    <Input
      type="text"
      value={draft ?? code}
      placeholder={t("get.fields.code.placeholder")}
      aria-label={t("get.fields.code.label")}
      className="h-8 w-full min-w-0 @md:w-48"
      onChangeText={(text) => setDraft(text)}
      onBlur={commitCode}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          commitCode();
        }
      }}
    />
  ) : null;

  const toolbar = (
    <AnalyticsToolbar
      locale={locale}
      period={value?.window}
      value={{
        range: form?.watch("range"),
        granularity: form?.watch("granularity"),
        from: form?.watch("from"),
        to: form?.watch("to"),
      }}
      onChange={(patch) => {
        if (patch.range) {
          form.setValue("range", patch.range, { shouldDirty: true });
        }
        if (patch.granularity) {
          form.setValue("granularity", patch.granularity, {
            shouldDirty: true,
          });
        }
        if ("from" in patch) {
          form.setValue("from", patch.from, { shouldDirty: true });
        }
        if ("to" in patch) {
          form.setValue("to", patch.to, { shouldDirty: true });
        }
        onSubmit?.();
      }}
      onRefresh={
        code
          ? (): void => {
              void read?.refetch();
            }
          : undefined
      }
      isLoading={read?.isFetching}
    >
      {codeInput}
    </AnalyticsToolbar>
  );

  const header = value?.header;

  return (
    <WidgetShell layout="page" className="min-w-0">
      {canControl && (
        <WidgetHeader
          size="page"
          title={header?.code ?? t("get.title")}
          subtitle={header ? undefined : t("get.widget.subtitle")}
          backButton={<NavigateButtonWidget field={children.backButton} />}
          actions={
            header && (
              <Div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => openBonus(header.code)}
                >
                  {t("get.widget.editBonus")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => openReassign(header.code)}
                >
                  {t("get.widget.reassign")}
                </Button>
              </Div>
            )
          }
        />
      )}
      {toolbar}
      <FormAlertWidget field={{}} />

      {header && (
        <Div className="rounded-lg border bg-card p-4">
          <DetailGrid columns={3}>
            <DetailField
              label={t("get.widget.owner")}
              value={
                canControl ? (
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto max-w-full justify-start truncate p-0"
                    onClick={() => openUser(header.ownerUserId)}
                  >
                    {header.ownerName ?? header.ownerEmail}
                  </Button>
                ) : (
                  (header.ownerName ?? header.ownerEmail)
                )
              }
            />
            <DetailField
              label={t("get.widget.ownerEmail")}
              value={header.ownerEmail}
              copyable
            />
            <DetailField
              label={t("get.widget.label")}
              value={header.label ?? t("get.widget.noLabel")}
            />
            <DetailField
              label={t("get.widget.status")}
              value={
                <StatusPill
                  status={
                    header.isActive
                      ? t("get.widget.active")
                      : t("get.widget.inactive")
                  }
                  variant={header.isActive ? "success" : "default"}
                />
              }
            />
            <DetailField
              label={t("get.widget.bonus")}
              value={
                header.bonusCredits > 0
                  ? t("get.widget.bonusValue", {
                      credits: header.bonusCredits,
                    })
                  : t("get.widget.noBonus")
              }
            />
            <DetailField
              label={t("get.widget.uses")}
              value={String(header.currentUses)}
            />
            <DetailField
              label={t("get.widget.created")}
              value={day(header.createdAt)}
            />
          </DetailGrid>
        </Div>
      )}

      {value?.view ? (
        <SenseDashboardWidget inline filters={<></>} />
      ) : response?.success === false ? null : (
        <LoadingBlock message={t("get.widget.loading")} size="sm" />
      )}
    </WidgetShell>
  );
}
