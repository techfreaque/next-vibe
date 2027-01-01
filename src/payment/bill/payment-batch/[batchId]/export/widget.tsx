"use client";

import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "next-vibe/ui/components/collapsible";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Pre } from "next-vibe/ui/components/pre";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { DocumentTextExportButton } from "@/finance/document-text-export";

import type definition from "./definition";

export function PaymentBatchExportWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { push, pop, canGoBack } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const platform = useWidgetPlatform();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const batchId = form.watch("batchId");

  if (responseOnly && (isCliPlatform(platform) || platform === Platform.MCP)) {
    return (
      <Pre>
        {data
          ? `${data.fileName} (${data.sha256})\n${data.disclaimer}\n\n${data.content}`
          : ""}
      </Pre>
    );
  }

  const backButton = canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => pop()}
      className="self-start gap-1.5 -ml-1"
    >
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      {t("export.widget.back")}
    </Button>
  ) : undefined;

  const openDetail = (id: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../get/definition");
      push(def.default.GET, { urlPathParams: { batchId: id } });
    })();
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={
          data
            ? `${data.batchNumber} · ${t("export.title")}`
            : t("export.title")
        }
        subtitle={t("export.description")}
        backButton={backButton}
        actions={
          interactive && data ? (
            <DocumentTextExportButton
              filename={data.fileName}
              content={data.content}
              mimeType={data.mimeType}
              downloadLabel={t("export.widget.downloadButton", {
                fileName: data.fileName,
              })}
              copyLabel={t("export.widget.copyButton")}
              copiedLabel={t("export.widget.copiedButton")}
              copyErrorLabel={t("export.widget.copyFailedButton")}
            />
          ) : undefined
        }
      />

      <FormAlertWidget field={{}} />

      {!data ? (
        <Div className="flex flex-col gap-4">
          {!batchId && (
            <EntityPickerFieldWidget
              fieldName="batchId"
              field={{ ...field.children.batchId, hidden: false }}
            />
          )}
          <SelectFieldWidget fieldName="format" field={field.children.format} />
          <P className="text-xs text-muted-foreground">
            {t("export.widget.nonEurNotice")}
          </P>
          {interactive && (
            <Div className="flex justify-end">
              <SubmitButtonWidget<typeof definition.POST>
                field={{ text: "export.widget.generateButton" as const }}
              />
            </Div>
          )}
        </Div>
      ) : (
        <Div className="flex flex-col gap-4">
          <ResultBanner
            variant="warning"
            title={t(
              data.alreadyMade
                ? "fileAgain.title"
                : "export.widget.disclaimerTitle",
            )}
            message={data.disclaimer}
          />

          <DetailGrid columns={2}>
            <DetailField
              label={t("export.widget.fileNameLabel")}
              value={data.fileName}
              mono
            />
            <DetailField
              label={t("export.response.controlSum")}
              value={formatMoney(data.controlSum, data.currency, locale)}
            />
            <DetailField
              label={t("export.response.itemCount")}
              value={data.itemCount}
            />
            <DetailField
              label={t("export.widget.sha256Label")}
              value={data.sha256}
              mono
            />
          </DetailGrid>

          <Collapsible>
            <CollapsibleTrigger asChild>
              <Button type="button" variant="outline" size="sm">
                {t("export.widget.previewButton")}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <Pre className="mt-3 max-h-[480px] overflow-auto rounded-md border bg-muted p-3 text-xs">
                {data.content}
              </Pre>
            </CollapsibleContent>
          </Collapsible>

          {interactive && (
            <Div className="flex justify-start">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => openDetail(data.batchIdResponse)}
              >
                {t("export.widget.viewBatch")}
              </Button>
            </Div>
          )}
        </Div>
      )}
    </WidgetShell>
  );
}
