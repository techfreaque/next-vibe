"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useState } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { FileDropArea } from "@/finance/file-drop-area";

import type undoDefinition from "./[batchId]/undo/definition";
import { ACCEPT } from "./constants";
import type definition from "./definition";

/** Choose a file, look at every row, then take the good ones over. */
export function MoveInWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const onSubmit = useWidgetOnSubmit();
  const submitting = useWidgetIsSubmitting();
  const data = useWidgetValue<typeof definition.POST>();
  const toolCompanyId = useToolCompanyId();
  const { push } = useWidgetNavigation();
  const [fileName, setFileName] = useState<string>();
  const report = data?.report;
  const companyId = form.watch("companyId");

  const readFile = (file: File | undefined): void => {
    if (!file) {
      return;
    }
    void file.arrayBuffer().then((buffer) => {
      let binary = "";
      for (const byte of new Uint8Array(buffer)) {
        binary += String.fromCharCode(byte);
      }
      form.setValue("file", btoa(binary), { shouldDirty: true });
      form.setValue("fileName", file.name, { shouldDirty: true });
      form.setValue("apply", false);
      setFileName(file.name);
      return buffer;
    });
  };

  // The form is read after this handler returns, so the flag is taken back
  // only once the request is over.
  useEffect(() => {
    if (!submitting) {
      form.setValue("apply", false);
    }
  }, [submitting, form]);
  const apply = (): void => {
    form.setValue("apply", true);
    onSubmit?.();
  };
  const history = (): void => {
    void import("./definition").then((def) =>
      push(def.default.GET, { data: { companyId } }),
    );
  };
  const c = field.children;

  return (
    <AdminForm
      title={t("title")}
      description={t("description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "check", loadingText: "check" }}
        />
      }
      result={
        report ? (
          <Div className="flex flex-col gap-3">
            <ResultBanner
              variant={report.errors > 0 ? "warning" : "success"}
              title={
                report.created > 0
                  ? t("saved", { count: report.created })
                  : t("found", { count: report.ready })
              }
              message={t("summary", {
                exists: report.exists,
                errors: report.errors,
              })}
            >
              <Div className="mt-2 flex flex-wrap gap-2">
                {report.ready > 0 ? (
                  <Button
                    type="button"
                    size="sm"
                    disabled={submitting}
                    onClick={apply}
                  >
                    {t("apply")} ({report.ready})
                  </Button>
                ) : null}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={history}
                >
                  {t("history")}
                </Button>
              </Div>
            </ResultBanner>
            {report.ignored.length > 0 ? (
              <P className="text-sm text-muted-foreground">
                {t("ignored", { columns: report.ignored.join(", ") })}
              </P>
            ) : null}
            <Div className="max-h-96 divide-y overflow-auto rounded-md border">
              {report.rows.map((row) => (
                <Div
                  key={row.line}
                  className="flex flex-wrap items-baseline gap-x-3 px-3 py-2 text-sm"
                >
                  <Span className="w-10 text-muted-foreground">{row.line}</Span>
                  <Span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    {row.name || "–"}
                  </Span>
                  <Span
                    className={
                      row.status === "error"
                        ? "text-destructive"
                        : "text-muted-foreground"
                    }
                  >
                    {row.message ?? t(`statuses.${row.status}`)}
                  </Span>
                </Div>
              ))}
            </Div>
          </Div>
        ) : undefined
      }
    >
      {!toolCompanyId ? (
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      ) : null}
      <SelectFieldWidget fieldName="kind" field={c.kind} />
      <Div className="@lg:col-span-2">
        <FileDropArea
          accept={ACCEPT}
          chooseLabel={t("file")}
          hint={t("fileHint")}
          fileName={fileName}
          onFile={readFile}
        />
      </Div>
    </AdminForm>
  );
}

export function MoveInListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const undo = (batchId: string): void => {
    void import("./[batchId]/undo/definition").then((def) =>
      push(def.default.POST, { urlPathParams: { batchId } }),
    );
  };
  return (
    <Div className="flex flex-col gap-2 p-4">
      {data?.batches.length === 0 ? <P>{t("noHistory")}</P> : null}
      {data?.batches.map((batch) => (
        <Div
          key={batch.id}
          className="flex flex-wrap items-center gap-3 rounded-md border px-3 py-2 text-sm"
        >
          <Span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
            {`${new Date(batch.createdAt).toLocaleString(locale)} · ${batch.fileName} · ${batch.count}`}
          </Span>
          {batch.undone ? (
            <Span className="text-muted-foreground">{t("undone")}</Span>
          ) : (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => undo(batch.id)}
            >
              {t("undo")}
            </Button>
          )}
        </Div>
      ))}
    </Div>
  );
}

export function MoveInUndoWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof undoDefinition.POST>();
  const data = useWidgetValue<typeof undoDefinition.POST>();
  return (
    <Div className="flex flex-col gap-3 p-4">
      <P>{t("undoDescription")}</P>
      {data?.removed === undefined ? (
        <SubmitButtonWidget<typeof undoDefinition.POST>
          field={{ text: "undo", loadingText: "undo" }}
        />
      ) : (
        <ResultBanner
          variant="success"
          title={t("undone")}
          message={t("undoResult", { removed: data.removed, kept: data.kept })}
        />
      )}
    </Div>
  );
}
