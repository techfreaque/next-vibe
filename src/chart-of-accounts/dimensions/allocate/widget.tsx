"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "next-vibe/ui/components/table";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { scopedTranslation as frameworkTranslation } from "next-vibe/unified-ui/hooks/i18n";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";
import { useFieldArray } from "react-hook-form";

import { scopedTranslation as accountingTranslation } from "../../i18n";
import journalEntry from "../../journal/[entryId]/get/definition";
import { journalLineType } from "../../shared/journal-validation";
import type definitions from "./definition";

interface DimensionsAllocateWidgetProps {
  field: (typeof definitions.POST)["fields"];
}

export function DimensionsAllocateWidget({
  field: { children },
}: DimensionsAllocateWidgetProps): JSX.Element {
  const data = useWidgetValue<typeof definitions.POST>();
  const form = useWidgetForm<typeof definitions.POST>();
  const t = useWidgetTranslation<typeof definitions.POST>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const mode = form.watch("mode") ?? "ALLOCATE";
  const companyId = form.watch("companyId");
  const entryId = form.watch("journalEntryId");
  const lineId = form.watch("journalEntryLineId");
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const { t: ledgerT } = accountingTranslation.scopedT(locale);
  const { t: frameworkT } = frameworkTranslation.scopedT(locale);
  const readOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { entryId: entryId ?? "" },
        queryOptions: { enabled: interactive && Boolean(companyId && entryId) },
      },
    }),
    [companyId, entryId, interactive],
  );
  const read = useEndpoint(journalEntry, readOptions, logger, user).read;
  const entry = read?.data?.result;
  const entryLines =
    entry?.id === entryId && entry?.companyId === companyId
      ? (entry?.lines ?? [])
      : [];
  const selectedLine = entryLines.find((line) => line.lineId === lineId);
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "allocations",
  });
  const split = children.allocations.child.children;
  const auto = mode === "AUTO_ASSIGN";
  const amountFormat = new Intl.NumberFormat(toIntlLocale(locale), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const percentFormat = new Intl.NumberFormat(toIntlLocale(locale), {
    style: "percent",
    maximumFractionDigits: 2,
  });

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("allocate.title")}
        subtitle={t("allocate.description")}
        backButton={
          interactive && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("widget.back")}
            </Button>
          ) : undefined
        }
      />

      <FormAlertWidget field={{}} />

      <Div className="grid grid-cols-1 gap-4 @md:grid-cols-2">
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={children.companyId}
        />
        <SelectFieldWidget fieldName="mode" field={children.mode} />
        {companyId && (
          <EntityPickerFieldWidget
            fieldName="journalEntryId"
            field={children.journalEntryId}
            listData={{ companyId }}
          />
        )}
        {auto && (
          <>
            <SelectFieldWidget
              fieldName="dimensionType"
              field={children.dimensionType}
            />
            <DateFieldWidget fieldName="from" field={children.from} />
            <DateFieldWidget fieldName="to" field={children.to} />
            <BooleanFieldWidget
              fieldName="includeDrafts"
              field={children.includeDrafts}
            />
          </>
        )}
        {!auto &&
          entryId &&
          (read?.response?.success === false ? (
            <ResultBanner variant="warning" title={read.response.message} />
          ) : !entry ? (
            <LoadingBlock message={frameworkT("widgets.recordState.loading")} />
          ) : (
            <Select
              value={selectedLine?.lineId}
              onValueChange={(value) => {
                form.setValue("journalEntryLineId", value, {
                  shouldDirty: true,
                });
                if (lineId !== value) {
                  remove();
                }
              }}
            >
              <SelectTrigger aria-label={t("fields.journalEntryLineId")}>
                <SelectValue placeholder={t("fields.journalEntryLineId")} />
              </SelectTrigger>
              <SelectContent>
                {entryLines.map((line) => {
                  const type = journalLineType(line.lineType);
                  return (
                    <SelectItem key={line.lineId} value={line.lineId}>
                      {[
                        line.accountCode,
                        line.lineDescription || line.accountName,
                        type && ledgerT(type),
                        formatMoney(line.amount, line.currency, locale),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          ))}
      </Div>
      {!auto && selectedLine && companyId && (
        <SectionGroup
          title={t("fields.allocations")}
          subtitle={t("widget.splitHint")}
        >
          <Div className="flex flex-col gap-3">
            {fields.map((row, index) => (
              <Div
                key={row.id}
                className="grid grid-cols-1 gap-2 rounded-md border p-3 @md:grid-cols-2"
              >
                <EntityPickerFieldWidget
                  fieldName={`allocations.${index}.dimensionId`}
                  field={split.dimensionId}
                  listData={{ companyId }}
                />
                <NumberFieldWidget
                  fieldName={`allocations.${index}.percentage`}
                  field={split.percentage}
                />
                <NumberFieldWidget
                  fieldName={`allocations.${index}.amount`}
                  field={split.amount}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => remove(index)}
                >
                  {t("widget.removeRow")}
                </Button>
              </Div>
            ))}
            <Button
              type="button"
              variant="outline"
              className="self-start"
              onClick={() => append({ dimensionId: "" })}
            >
              {t("widget.addSplitRow")}
            </Button>
          </Div>
        </SectionGroup>
      )}
      {companyId && (auto || (selectedLine && fields.length > 0)) && (
        <SubmitButtonWidget
          field={{
            text: auto ? "widget.runAutoAssignBtn" : "widget.saveAllocationBtn",
          }}
        />
      )}

      {data && (
        <Div className="flex flex-col gap-3 mt-4">
          <ResultBanner
            variant="success"
            title={t("allocate.success")}
            message={t("widget.allocatedSummary", {
              count: data.allocatedCount,
              skipped: data.skippedCount,
            })}
          />
          {data.savedAllocations.length > 0 && (
            <Div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("fields.dimensionId")}</TableHead>
                    <TableHead>{t("widget.colType")}</TableHead>
                    <TableHead className="text-right">
                      {t("fields.amount")}
                    </TableHead>
                    <TableHead className="text-right">
                      {t("fields.percentage")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.savedAllocations.map((alloc) => (
                    <TableRow key={alloc.id}>
                      <TableCell>
                        <Span className="font-mono text-xs mr-1.5">
                          {alloc.dimensionCode}
                        </Span>
                        <Span>{alloc.dimensionName}</Span>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {t(`dimensionType.${alloc.dimensionType}`)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {amountFormat.format(alloc.amount)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {percentFormat.format(alloc.percentage / 100)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Div>
          )}
        </Div>
      )}
    </WidgetShell>
  );
}
