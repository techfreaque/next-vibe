"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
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
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { MAX_ORIGINAL_BYTES, ORIGINAL_ACCEPT } from "./limits";
import { ArchiveBackButton } from "./widget-parts";

export function BillArchiveLink({
  companyId,
  billId,
}: {
  companyId: string;
  billId: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const navigation = useWidgetNavigation();
  return (
    <Div className="flex flex-wrap gap-2">
      {supportsTextFileDownload && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            navigation.push(definition.POST, { data: { companyId, billId } })
          }
        >
          {t("attachBillFile")}
        </Button>
      )}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() =>
          navigation.push(definition.GET, { data: { companyId, billId } })
        }
      >
        {t("list.title")}
      </Button>
    </Div>
  );
}

export function ArchiveListWidget({
  field,
}: {
  field: typeof definition.GET.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const editable = useWidgetIsInteractive() && !responseOnly;
  const result = useWidgetValue<typeof definition.GET>();
  const [companyId, billId, year, search, before] = form.watch([
    "companyId",
    "billId",
    "year",
    "search",
    "before",
  ]);
  const locale = useWidgetLocale();
  // The archive opens on the current year, like a paper binder.
  const yearUnset = editable && !billId && year === undefined;
  useEffect(() => {
    if (yearUnset) {
      form.setValue("year", new Date().getFullYear());
    }
  }, [yearUnset, form]);
  const data =
    result &&
    (!editable ||
      (result.selectedCompanyId === companyId &&
        result.selectedBillId === (billId ?? null)))
      ? result
      : undefined;
  const next = data?.next;

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("list.title")}
        subtitle={data?.billNumber ?? t("list.description")}
        backButton={<ArchiveBackButton />}
        actions={
          editable &&
          data && (
            <Div className="flex flex-row flex-wrap gap-2">
              {data.selectedBillId && supportsTextFileDownload && (
                <Button
                  type="button"
                  onClick={() => {
                    if (data.selectedBillId) {
                      navigation.push(definition.POST, {
                        data: {
                          companyId: data.selectedCompanyId,
                          billId: data.selectedBillId,
                        },
                      });
                    }
                  }}
                >
                  {t("attachBillFile")}
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  void import("./export/definition").then(
                    ({ default: endpoint }) =>
                      navigation.push(endpoint.POST, {
                        data: {
                          companyId: data.selectedCompanyId,
                          year: data.selectedYear ?? undefined,
                        },
                      }),
                  );
                }}
              >
                {t("export.title")}
              </Button>
            </Div>
          )
        }
      />
      {editable && (
        <Div className="grid gap-3 rounded-xl border bg-card p-4 @lg:grid-cols-4 @lg:items-end">
          {!billId && (
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={field.children.companyId}
            />
          )}
          <NumberFieldWidget fieldName="year" field={field.children.year} />
          <TextFieldWidget fieldName="search" field={field.children.search} />
          <SubmitButtonWidget<typeof definition.GET>
            field={{ text: "actions.search" }}
          />
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {data &&
        (data.originals.length ? (
          data.originals.map((row) => (
            <Div
              key={row.id}
              className="flex flex-col items-start gap-1 rounded-lg border p-3"
            >
              <P className="break-all font-semibold">{row.filename}</P>
              <P>
                {[
                  row.supplier,
                  row.billNumber,
                  formatDocDate(row.documentDate, locale),
                  formatMoney(row.amount, row.currency, locale),
                ].join(" · ")}
              </P>
              {row.held && <P>{t("fields.held")}</P>}
              {editable && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    void import("./original/definition").then(
                      ({ default: endpoint }) =>
                        navigation.push(endpoint.POST, {
                          data: {
                            companyId: row.companyId,
                            billId: row.recordId,
                            id: row.id,
                          },
                        }),
                    );
                  }}
                >
                  {t("original.title")}
                </Button>
              )}
            </Div>
          ))
        ) : (
          <EmptyBlock title={t("list.empty")} />
        ))}
      {editable && data && (next || before) && (
        <Div className="flex flex-row gap-2">
          {Boolean(before) && (
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                navigation.push(definition.GET, {
                  data: { companyId, billId, year, search },
                })
              }
            >
              {t("actions.first")}
            </Button>
          )}
          {typeof next === "number" && (
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                navigation.push(definition.GET, {
                  data: {
                    companyId: data.selectedCompanyId,
                    billId: data.selectedBillId ?? undefined,
                    year: data.selectedYear ?? undefined,
                    search: data.selectedSearch ?? undefined,
                    before: next,
                  },
                })
              }
            >
              {t("actions.next")}
            </Button>
          )}
        </Div>
      )}
    </WidgetShell>
  );
}

export function ArchiveRegisterWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const result = useWidgetValue<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const [companyId, billId, filename] = form.watch([
    "companyId",
    "billId",
    "filename",
  ]);
  const reader = useRef<FileReader | null>(null);
  const [pending, setPending] = useState(false);
  const [fileError, setFileError] = useState(false);

  const pick = (file: File | undefined): void => {
    reader.current?.abort();
    reader.current = null;
    form.setValue("file", "", { shouldDirty: true });
    form.setValue("filename", "", { shouldDirty: true });
    setPending(false);
    setFileError(false);
    if (!file) {
      return;
    }
    if (
      !file.size ||
      file.size > MAX_ORIGINAL_BYTES ||
      file.name.length > 145
    ) {
      setFileError(true);
      return;
    }
    const nextReader = new FileReader();
    reader.current = nextReader;
    setPending(true);
    nextReader.addEventListener("loadend", () => {
      if (reader.current !== nextReader) {
        return;
      }
      const contents =
        typeof nextReader.result === "string"
          ? nextReader.result.split(",")[1]
          : undefined;
      setPending(false);
      if (!contents) {
        setFileError(true);
        return;
      }
      form.setValue("file", contents, { shouldDirty: true });
      form.setValue("filename", file.name, { shouldDirty: true });
    });
    nextReader.readAsDataURL(file);
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("attachBillFile")}
        subtitle={t("register.description")}
        backButton={<ArchiveBackButton />}
      />
      <FormAlertWidget field={{}} />
      {result?.id && (
        <>
          <P>{t(result.reused ? "actions.reused" : "actions.saved")}</P>
          {interactive && (
            <Button
              type="button"
              onClick={() => {
                void import("./original/definition").then(
                  ({ default: endpoint }) =>
                    navigation.push(endpoint.POST, {
                      data: { companyId, billId, id: result.id },
                    }),
                );
              }}
            >
              {t("original.title")}
            </Button>
          )}
        </>
      )}
      {interactive && !result?.id && supportsTextFileDownload && (
        <>
          {!companyId && (
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={field.children.companyId}
            />
          )}
          {!billId && (
            <EntityPickerFieldWidget
              fieldName="billId"
              field={field.children.billId}
            />
          )}
          <Label htmlFor="accounting-original-file">{t("fields.file")}</Label>
          <Input
            id="accounting-original-file"
            type="file"
            accept={ORIGINAL_ACCEPT}
            onChange={(event) => pick(event.target.files?.[0])}
          />
          {filename && <P>{filename}</P>}
          {fileError && (
            <P className="text-destructive">{t("errors.invalid")}</P>
          )}
          <BooleanFieldWidget
            fieldName="accountingDocument"
            field={field.children.accountingDocument}
          />
          {!pending && filename && (
            <SubmitButtonWidget<typeof definition.POST>
              field={{ text: "register.title" }}
            />
          )}
        </>
      )}
      {interactive && !supportsTextFileDownload && (
        <P>{t("actions.browserFiles")}</P>
      )}
    </WidgetShell>
  );
}
