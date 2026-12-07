"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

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
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("post.title")}
        subtitle={t("post.description")}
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
      />

      <FormAlertWidget field={{}} />

      {showActions && (
        <Div className="flex flex-col gap-5">
          <SectionGroup title={t("post.sectionTitle")}>
            <Div className="grid gap-4 @md:grid-cols-2">
              <TextFieldWidget
                fieldName="sessionId"
                field={withValue(children.sessionId, undefined, null)}
              />
              <TextFieldWidget
                fieldName="idempotencyKey"
                field={withValue(children.idempotencyKey, undefined, null)}
              />
              <TextFieldWidget
                fieldName="inventoryAssetAccountId"
                field={withValue(
                  children.inventoryAssetAccountId,
                  undefined,
                  null,
                )}
              />
              <TextFieldWidget
                fieldName="varianceAccountId"
                field={withValue(children.varianceAccountId, undefined, null)}
              />
            </Div>
          </SectionGroup>

          <Div className="flex justify-end">
            <SubmitButtonWidget<typeof definitions.POST>
              field={{ text: "post.submitAction" as const }}
            />
          </Div>
        </Div>
      )}
    </WidgetShell>
  );
}
