"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";
import {
  useToolCompanyId,
  useWorkspaceCompany,
} from "@/companies/_shared/workspace-company-context";

import listDefinition from "../../list/definition";
import type definitions from "./definition";

export function InventoryStocktakePostWidget({
  field: { children },
}: {
  field: typeof definitions.POST.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definitions.POST>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showActions = interactive && !responseOnly;

  const form = useWidgetForm<typeof definitions.POST>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const toolCompanyId = useToolCompanyId();
  const activeCompanyId = useWorkspaceCompany()?.active?.id;
  const companyId = toolCompanyId ?? activeCompanyId;
  const sessionId = form.watch("sessionId");

  // Show what is about to be corrected before anything is booked.
  const session = useApiQuery({
    endpoint: listDefinition.GET,
    requestData: { companyId: companyId ?? "" },
    options: { enabled: showActions && Boolean(companyId) },
    logger,
    user,
  }).data?.sessions.find((item) => item.id === sessionId);

  const openList = (): void => {
    void (async (): Promise<void> => {
      const { default: def } = await import("../../list/definition");
      navigation.push(def.GET, {
        data: data ? { companyId: data.companyId } : undefined,
      });
    })();
  };

  const openJournal = (entryId: string): void => {
    void (async (): Promise<void> => {
      const { default: def } =
        await import("@/chart-of-accounts/journal/[entryId]/get/definition");
      navigation.push(def.GET, { urlPathParams: { entryId } });
    })();
  };

  if (data?.id) {
    const netVariance = formatMoney(
      data.totalVarianceValueCents / 100,
      data.currency,
      locale,
    );
    return (
      <WidgetShell layout="page">
        <WidgetHeader
          size="page"
          title={t("post.title")}
          subtitle={t("post.description")}
          actions={
            showActions ? (
              <Div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openList}
                >
                  {t("post.backToList")}
                </Button>
                {data.varianceJournalEntryId && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      if (data.varianceJournalEntryId) {
                        openJournal(data.varianceJournalEntryId);
                      }
                    }}
                  >
                    {t("post.openJournal")}
                  </Button>
                )}
              </Div>
            ) : undefined
          }
        />
        <ResultBanner
          variant={data.idempotentReplay ? "info" : "success"}
          title={t("post.success")}
          message={
            data.idempotentReplay
              ? t("post.replayNotice", { sessionNumber: data.sessionNumber })
              : t("post.postedNotice", {
                  sessionNumber: data.sessionNumber,
                  adjustedLineCount: String(data.adjustedLineCount),
                  netVariance,
                })
          }
        />
        <DetailGrid>
          <DetailField
            label={t("fields.sessionNumber")}
            value={data.sessionNumber}
            mono
          />
          <DetailField
            label={t("fields.status")}
            value={t(`status.${data.status}`)}
          />
          <DetailField
            label={t("fields.adjustedLineCount")}
            value={String(data.adjustedLineCount)}
          />
          <DetailField
            label={t("fields.netVarianceValue")}
            value={netVariance}
          />
          <DetailField
            label={t("fields.varianceJournalEntryNumber")}
            value={data.varianceJournalEntryNumber ?? "-"}
            mono
          />
        </DetailGrid>
      </WidgetShell>
    );
  }

  return (
    <AdminForm
      title={t("post.title")}
      description={session?.sessionNumber ?? t("post.description")}
      backButton={
        showActions && navigation.canGoBack ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigation.pop()}
          >
            <ChevronLeft className="h-4 w-4" />
            {t("list.back")}
          </Button>
        ) : undefined
      }
      primaryAction={
        showActions ? (
          <SubmitButtonWidget<typeof definitions.POST>
            field={{ text: "post.submitAction" as const }}
          />
        ) : undefined
      }
    >
      {showActions && (
        <>
          {session && (
            <DetailGrid>
              <DetailField
                label={t("fields.warehouseName")}
                value={session.warehouseName}
              />
              <DetailField
                label={t("fields.asOfDate")}
                value={formatDocDate(session.asOfDate, locale)}
              />
              <DetailField
                label={t("fields.varianceLineCount")}
                value={`${session.varianceLineCount} / ${session.lineCount}`}
              />
              <DetailField
                label={t("fields.netVarianceValue")}
                value={formatMoney(
                  session.netVarianceValueCents / 100,
                  session.currency,
                  locale,
                )}
              />
            </DetailGrid>
          )}
          <ResultBanner
            variant="warning"
            title={t("post.title")}
            message={t("post.consequence")}
          />
          <AdminFormMore title={t("post.accountsSection")}>
            <AccountFieldWidget
              fieldName="inventoryAssetAccountId"
              field={children.inventoryAssetAccountId}
            />
            <AccountFieldWidget
              fieldName="varianceAccountId"
              field={children.varianceAccountId}
            />
          </AdminFormMore>
        </>
      )}
    </AdminForm>
  );
}
