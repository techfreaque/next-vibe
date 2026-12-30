"use client";

import { Button } from "next-vibe/ui/components/button";
import { Label } from "next-vibe/ui/components/label";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { supportsTextFileDownload } from "next-vibe/ui/lib/download";
import type { AdminRecordAction } from "next-vibe/unified-ui/_shared/admin-record-detail";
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
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FileBox } from "next-vibe/unified-ui/widgets/form-fields/file-field/file-box";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, type ReactNode, useEffect, useRef, useState } from "react";

import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { MAX_ORIGINAL_BYTES, ORIGINAL_ACCEPT } from "./limits";
import { ArchiveBackButton } from "./widget-parts";

export function useBillArchiveActions(
  companyId: string | undefined,
  billId: string | undefined,
): AdminRecordAction[] {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const navigation = useWidgetNavigation();
  if (!companyId || !billId) {
    return [];
  }
  const data = { companyId, billId };
  return [
    ...(supportsTextFileDownload
      ? [
          {
            key: "attach-bill-file",
            label: t("attachBillFile"),
            onClick: () => navigation.push(definition.POST, { data }),
          },
        ]
      : []),
    {
      key: "bill-archive",
      label: t("list.title"),
      onClick: () => navigation.push(definition.GET, { data }),
    },
  ];
}

export function ArchiveListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const data = useWidgetValue<typeof definition.GET>();
  const [companyId, billId, year] = form.watch(["companyId", "billId", "year"]);
  // The archive opens on the current year, like a paper binder.
  useEffect(() => {
    if (!billId && year === undefined) {
      form.setValue("year", new Date().getFullYear());
    }
  }, [billId, year, form]);

  const selected =
    data?.selectedCompanyId === companyId &&
    data?.selectedBillId === (billId ?? null)
      ? data
      : undefined;
  const exportArchive = (): void => {
    if (selected) {
      void import("./export/definition").then(({ default: endpoint }) =>
        navigation.push(endpoint.POST, {
          data: {
            companyId: selected.selectedCompanyId,
            year: selected.selectedYear ?? undefined,
          },
        }),
      );
    }
  };
  const attach = (): void => {
    if (selected?.selectedBillId) {
      navigation.push(definition.POST, {
        data: {
          companyId: selected.selectedCompanyId,
          billId: selected.selectedBillId,
        },
      });
    }
  };
  const canAttach =
    supportsTextFileDownload && Boolean(selected?.selectedBillId);
  const searching = Boolean(selected?.selectedSearch);
  const exportAction = { label: t("export.title"), onClick: exportArchive };
  return (
    <CollectionButtons
      allowed={Boolean(selected)}
      main={
        canAttach
          ? { label: t("attachBillFile"), onClick: attach }
          : searching
            ? undefined
            : exportAction
      }
      more={canAttach || searching ? [exportAction] : []}
      renderCell={(column, value) =>
        column === "held"
          ? t(value === true ? "fields.held" : "hold.clear")
          : undefined
      }
    >
      {children}
    </CollectionButtons>
  );
}

export function ArchiveListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  return (
    <CollectionResult
      title={data?.billNumber ?? t("list.title")}
      description={t("list.description")}
      empty={t("list.empty")}
      emptyHint={t("list.description")}
      rows={(data?.originals ?? []).map((row) => ({
        id: row.id,
        title: row.filename,
        facts: [
          row.supplier,
          row.billNumber,
          formatDocDate(row.documentDate, locale),
          formatMoney(row.amount, row.currency, locale),
          ...(row.held ? [t("fields.held")] : []),
        ],
      }))}
    />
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
          <FileBox
            id="accounting-original-file"
            accept={ORIGINAL_ACCEPT}
            onFiles={([file]) => pick(file)}
          />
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
