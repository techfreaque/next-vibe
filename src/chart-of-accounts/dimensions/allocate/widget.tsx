"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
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
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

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
        <SelectFieldWidget fieldName="mode" field={children.mode} />
        {mode === "ALLOCATE" ? (
          <TextFieldWidget
            fieldName="journalEntryLineId"
            field={children.journalEntryLineId}
          />
        ) : (
          <SelectFieldWidget
            fieldName="dimensionType"
            field={children.dimensionType}
          />
        )}
      </Div>

      <SubmitButtonWidget
        field={{
          text:
            mode === "AUTO_ASSIGN"
              ? "widget.runAutoAssignBtn"
              : "widget.saveAllocationBtn",
        }}
      />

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
                        {alloc.amount.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {`${alloc.percentage.toFixed(2)}%`}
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
