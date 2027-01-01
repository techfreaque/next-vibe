"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { supportsTextFileDownload } from "next-vibe/ui/lib/download";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useState } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { FileDropArea } from "@/finance/file-drop-area";

import type definition from "./definition";
import type { DatevImportResponseOutput } from "./definition";
import { MAX_IMPORT_BYTES } from "./model";

/** Base64 of a picked file. */
const readFile = (file: File): Promise<string | undefined> =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.addEventListener("loadend", () =>
      resolve(
        typeof reader.result === "string"
          ? reader.result.split(",")[1]
          : undefined,
      ),
    );
    reader.readAsDataURL(file);
  });

export function DatevImportWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const response = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const onSubmit = useWidgetOnSubmit();
  const submitting = useWidgetIsSubmitting() === true;
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const toolCompanyId = useToolCompanyId();
  const companyId = form.watch("companyId");
  const filename = form.watch("filename");
  const [tooLarge, setTooLarge] = useState(false);

  const submit = (enter: boolean): void => {
    form.setValue("enter", enter, { shouldDirty: true });
    onSubmit?.();
  };
  const pick = async (file: File | undefined): Promise<void> => {
    if (!file || submitting) {
      return;
    }
    const tooBig = file.size > MAX_IMPORT_BYTES;
    setTooLarge(tooBig);
    const contents = tooBig ? undefined : await readFile(file);
    if (contents) {
      form.setValue("filename", file.name.slice(0, 200), { shouldDirty: true });
      form.setValue("file", contents, { shouldDirty: true });
      submit(false);
    }
  };
  const showEntries = (): void => {
    void import("../../journal/list/definition").then((module) =>
      navigation.push(module.default.GET, {
        data: { companyId, search: filename },
      }),
    );
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("importTitle")}
        subtitle={t("importDescription")}
      />
      {interactive && !toolCompanyId && (
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
      )}
      {interactive &&
        companyId &&
        !response?.entered &&
        (supportsTextFileDownload ? (
          <FileDropArea
            accept=".csv,.txt,text/csv"
            chooseLabel={t("importChoose")}
            replaceLabel={t("importOther")}
            hint={t("importDrop")}
            fileName={filename}
            error={tooLarge ? t("importTooLarge") : undefined}
            disabled={submitting}
            onFile={(file) => void pick(file)}
          />
        ) : (
          <P>{t("importFileHint")}</P>
        ))}
      <FormAlertWidget field={{}} />
      {response && (
        <Result
          result={response}
          interactive={interactive}
          submitting={submitting}
          onEnter={() => submit(true)}
          onShow={showEntries}
        />
      )}
    </WidgetShell>
  );
}

function Result({
  result,
  interactive,
  submitting,
  onEnter,
  onShow,
}: {
  result: DatevImportResponseOutput;
  interactive: boolean;
  submitting: boolean;
  onEnter: () => void;
  onShow: () => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const { entered, issues, rows, bookingCount, knownCount, newAccounts } =
    result;
  return (
    <>
      {entered ? (
        <Div className="flex flex-wrap items-center gap-3">
          <P className="font-medium">
            {t("importDone", { count: bookingCount })}
          </P>
          {interactive && (
            <Button type="button" onClick={onShow}>
              {t("importShow")}
            </Button>
          )}
        </Div>
      ) : (
        <SectionGroup title={t("importCheck")}>
          <Div className="flex flex-col gap-2 text-sm">
            {issues.map(({ kind, values, count }) => (
              <P key={kind} className="font-medium">
                {t(kind, {
                  values:
                    values.join(", ") + (count > values.length ? ", …" : ""),
                })}
              </P>
            ))}
            {issues.length === 0 && <P>{t("complete")}</P>}
            {knownCount > 0 && <P>{t("importKnown", { count: knownCount })}</P>}
            {newAccounts.length > 0 && (
              <P>{`${t("importNewAccounts")} ${newAccounts.join(", ")}`}</P>
            )}
            {rows.some(({ tax }) => tax !== 0) && <P>{t("importTaxNote")}</P>}
            <P className="text-muted-foreground">{t("importOpenItems")}</P>
          </Div>
        </SectionGroup>
      )}
      {rows.length > 0 && (
        <SectionGroup title={`${t("importRows")}: ${bookingCount}`}>
          <Div className="flex flex-col gap-3">
            <P className="text-sm text-muted-foreground">
              {[
                ...new Set(
                  [result.fromOut, result.toOut].map((day) =>
                    formatDocDate(day, locale),
                  ),
                ),
              ].join(" – ")}
            </P>
            <RecordTable
              label={t("importRows")}
              compact={
                <Div className="flex flex-col gap-2">
                  {rows.map((row) => (
                    <ListItem
                      key={row.line}
                      title={row.text || row.documentNumber}
                      wrapSubtitle
                      subtitle={`${t("importDebit")}: ${row.debit} · ${t("importCredit")}: ${row.credit}`}
                      meta={formatDocDate(row.day, locale)}
                      trailing={formatMoney(row.amount, "EUR", locale)}
                    />
                  ))}
                </Div>
              }
              columns={[
                { id: "day", label: t("importDay") },
                { id: "text", label: t("importText") },
                { id: "debit", label: t("importDebit") },
                { id: "credit", label: t("importCredit") },
                { id: "amount", label: t("importAmount"), numeric: true },
                { id: "tax", label: t("importTax"), numeric: true },
              ]}
              rows={rows.map((row) => ({
                id: String(row.line),
                cells: {
                  day: formatDocDate(row.day, locale),
                  text: [row.text, row.documentNumber]
                    .filter(Boolean)
                    .join(" · "),
                  debit: row.debit,
                  credit: row.credit,
                  amount: formatMoney(row.amount, "EUR", locale),
                  tax: row.tax ? formatMoney(row.tax, "EUR", locale) : "",
                },
              }))}
            />
            {bookingCount > rows.length && (
              <P className="text-sm text-muted-foreground">
                {t("importMore", { count: rows.length })}
              </P>
            )}
          </Div>
        </SectionGroup>
      )}
      {interactive && !entered && issues.length === 0 && bookingCount > 0 && (
        <Button
          type="button"
          className="self-start"
          disabled={submitting}
          onClick={onEnter}
        >
          {t(submitting ? "importEntering" : "importEnter")}
        </Button>
      )}
    </>
  );
}
