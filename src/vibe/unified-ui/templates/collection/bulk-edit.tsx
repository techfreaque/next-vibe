"use client";

import { Button } from "next-vibe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { CheckCircle2 } from "next-vibe/ui/components/icons/CheckCircle2";
import { Label } from "next-vibe/ui/components/label";
import { Li } from "next-vibe/ui/components/li";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { Ul } from "next-vibe/ui/components/ul";
import { type JSX, useId, useState } from "react";
import { z } from "zod";

import {
  type BulkEditResult,
  bulkEditResultSchema,
} from "../../../core/definition/custom-columns";
import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import { FieldDataType } from "../../../core/definition/enums";
import type { ResourceBulkEdit } from "../../../core/definition/resource-view";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import type { WidgetData } from "../../../core/utils/json";
import { Platform } from "../../../platforms/platforms";
import {
  extractAllFields,
  type ExtractedField,
} from "../../_shared/field-helpers";
import {
  useWidgetLogger,
  useWidgetUser,
} from "../../_shared/use-widget-context";
import { splitFormValues } from "../../hooks/split-form-values";
import { apiClient } from "../../hooks/store";
import { EndpointRenderer } from "../../renderers/web/EndpointRenderer";
import { BulkFieldInput } from "./bulk-field";
import { scopedTranslation } from "./i18n";
import { readResourceField, readResourceRecord } from "./projection";

function fieldLabel(field: ExtractedField<string>): string | undefined {
  if ("label" in field && typeof field.label === "string") {
    return field.label;
  }
  return "text" in field && typeof field.text === "string"
    ? field.text
    : undefined;
}

/**
 * Mass edit of a selection, like Odoo's list mass edit: choose one field,
 * set its value once, and the target applies it to every selected record,
 * checking each record's permission on its own. The summary lists what
 * failed and why.
 */
export function ResourceBulkEditDialog({
  spec,
  endpoint,
  keys,
  titles,
  locale,
  onClose,
  onSettled,
}: {
  spec: ResourceBulkEdit;
  endpoint: CreateApiEndpointAny;
  /** Identities of the selected records. */
  keys: readonly string[];
  /** Record titles by identity, for the failure list. */
  titles: ReadonlyMap<string, string>;
  locale: CountryLanguage;
  /** Closes the dialog; receives the identities that changed. */
  onClose: (succeeded: readonly string[]) => void;
  /** The change ran: the list reloads while the summary stays open. */
  onSettled: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const targetTranslator = endpoint.scopedTranslation.scopedT(locale);
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const selectId = useId();
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  const fields = extractAllFields(endpoint.fields).filter(([key]) =>
    spec.fields.includes(key),
  );
  const [chosen, setChosen] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [results, setResults] = useState<readonly BulkEditResult[]>();
  const chosenField = fields.find(([key]) => key === chosen);
  const labelOf = (key: string): string => {
    const field = fields.find(([candidate]) => candidate === key)?.[1];
    const label = field ? fieldLabel(field) : undefined;
    return label ? targetTranslator.t(label) : key;
  };
  const count = number.format(keys.length);

  const apply = async (value: WidgetData): Promise<void> => {
    if (!chosen) {
      return;
    }
    setBusy(true);
    setError(undefined);
    const response = await apiClient.mutate(
      endpoint,
      logger,
      user,
      // An untouched field sends nothing: the target says what is missing.
      value === undefined
        ? { [spec.ids]: [...keys] }
        : { [spec.ids]: [...keys], [chosen]: value },
      {},
      locale,
      endpoint.options?.mutationOptions,
    );
    setBusy(false);
    if (!response.success) {
      setError(response.message);
      return;
    }
    const parsed = z
      .array(bulkEditResultSchema)
      .safeParse(
        readResourceField(readResourceRecord(response.data), spec.results),
      );
    const returned = parsed.data ?? [];
    // A record the answer skips counts as failed, never as changed.
    setResults(
      keys.map(
        (key) =>
          returned.find((result) => result.id === key) ?? {
            id: key,
            ok: false,
            message: t("bulkEditMissing"),
          },
      ),
    );
    onSettled();
  };
  const close = (): void => {
    if (busy) {
      return;
    }
    onClose((results ?? []).filter((result) => result.ok).map(({ id }) => id));
  };

  const succeeded = results?.filter((result) => result.ok).length ?? 0;
  const failed = results?.filter((result) => !result.ok) ?? [];

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          close();
        }
      }}
    >
      <DialogContent className="max-w-md gap-5" data-bulk-edit="">
        <DialogHeader>
          <DialogTitle className="text-base">
            {results && chosen
              ? t("bulkEditDone", { field: labelOf(chosen) })
              : t("bulkEditTitle", { count })}
          </DialogTitle>
          <DialogDescription>
            {results ? t("selected", { count }) : t("bulkEditHint")}
          </DialogDescription>
        </DialogHeader>

        {results ? (
          <Div className="flex flex-col gap-3" data-bulk-summary="">
            <Div className="flex flex-row flex-wrap gap-x-5 gap-y-1 text-sm">
              <Span className="inline-flex items-center gap-1.5 font-medium">
                <CheckCircle2
                  className="size-4 text-success"
                  aria-hidden="true"
                />
                {t("bulkSucceeded", { count: number.format(succeeded) })}
              </Span>
              {failed.length > 0 && (
                <Span className="inline-flex items-center gap-1.5 font-medium text-destructive">
                  <AlertCircle className="size-4" aria-hidden="true" />
                  {t("bulkFailed", { count: number.format(failed.length) })}
                </Span>
              )}
            </Div>
            {failed.length > 0 && (
              <Ul className="max-h-48 list-none divide-y overflow-y-auto rounded-md border text-sm">
                {failed.map((result) => (
                  <Li
                    key={result.id}
                    className="flex flex-col gap-0.5 px-3 py-2"
                  >
                    <Span className="font-medium">
                      {titles.get(result.id) ?? result.id}
                    </Span>
                    {result.message && (
                      <Span className="text-muted-foreground [overflow-wrap:anywhere]">
                        {result.message}
                      </Span>
                    )}
                  </Li>
                ))}
              </Ul>
            )}
            <Div className="flex flex-row justify-end">
              <Button type="button" onClick={close}>
                {t("bulkClose")}
              </Button>
            </Div>
          </Div>
        ) : (
          <Div className="flex min-w-0 flex-col gap-4">
            <Div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor={selectId}>{t("bulkEditField")}</Label>
              <Select
                value={chosen}
                onValueChange={(value: string) => {
                  setChosen(value);
                  setError(undefined);
                }}
                disabled={busy}
              >
                <SelectTrigger id={selectId}>
                  <SelectValue placeholder={t("bulkEditFieldPlaceholder")}>
                    {chosen ? labelOf(chosen) : undefined}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {fields.map(([key]) => (
                    <SelectItem key={key} value={key}>
                      {labelOf(key)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Div>
            {error && (
              <P className="text-sm text-destructive" role="alert">
                {error}
              </P>
            )}
            {chosenField ? (
              <EndpointRenderer
                key={chosenField[0]}
                endpoint={endpoint}
                locale={locale}
                data={{ [spec.ids]: [...keys] }}
                response={undefined}
                logger={logger}
                user={user}
                platform={Platform.NEXT_PAGE}
                isSubmitting={busy}
                onSubmit={(values) => {
                  const data = readResourceRecord(
                    splitFormValues(endpoint, values).data,
                  );
                  const value = readResourceField(data, chosenField[0]);
                  // Nobody decided yes or no: ask, never switch it off.
                  if (
                    value === undefined &&
                    "fieldType" in chosenField[1] &&
                    chosenField[1].fieldType === FieldDataType.BOOLEAN
                  ) {
                    setError(t("bulkEditYesNo"));
                    return;
                  }
                  void apply(value);
                }}
                widget={
                  <Div className="flex min-w-0 flex-col gap-4">
                    <BulkFieldInput
                      name={chosenField[0]}
                      field={chosenField[1]}
                    />
                    <Div className="flex flex-row flex-wrap justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={close}
                        disabled={busy}
                      >
                        {t("bulkCancel")}
                      </Button>
                      <Button
                        type="submit"
                        disabled={busy}
                        data-bulk-edit-apply=""
                      >
                        {t("bulkEditApply", { count })}
                      </Button>
                    </Div>
                  </Div>
                }
              />
            ) : (
              <Div className="flex flex-row justify-end">
                <Button type="button" variant="outline" onClick={close}>
                  {t("bulkCancel")}
                </Button>
              </Div>
            )}
          </Div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** The edit form opened without a selection: records are chosen in the list. */
export function BulkEditNothingChosen({
  locale,
  onOpenList,
}: {
  locale: CountryLanguage;
  onOpenList: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <EmptyBlock
      title={t("bulkEditNoneTitle")}
      message={t("bulkEditNoneBody", {
        action: t("bulkEdit"),
        menu: t("bulkActions"),
      })}
      action={{ label: t("bulkEditOpenList"), onClick: onOpenList }}
    />
  );
}

/**
 * A bulk edit answer outside the list (tool page, CLI, AI): how many
 * records changed and why the others did not.
 */
export function BulkEditSummary({
  results,
  locale,
}: {
  results: readonly BulkEditResult[];
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  const failed = results.filter((result) => !result.ok);
  return (
    <Div className="flex flex-col gap-3" data-bulk-summary="">
      <Div className="flex flex-row flex-wrap gap-x-5 gap-y-1 text-sm">
        <Span className="inline-flex items-center gap-1.5 font-medium">
          <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
          {t("bulkSucceeded", {
            count: number.format(results.length - failed.length),
          })}
        </Span>
        {failed.length > 0 && (
          <Span className="inline-flex items-center gap-1.5 font-medium text-destructive">
            <AlertCircle className="size-4" aria-hidden="true" />
            {t("bulkFailed", { count: number.format(failed.length) })}
          </Span>
        )}
      </Div>
      {failed.length > 0 && (
        <Ul className="list-none divide-y rounded-md border text-sm">
          {failed.map((result) => (
            <Li key={result.id} className="flex flex-col gap-0.5 px-3 py-2">
              <Span className="font-mono text-xs">{result.id}</Span>
              {result.message && (
                <Span className="text-muted-foreground [overflow-wrap:anywhere]">
                  {result.message}
                </Span>
              )}
            </Li>
          ))}
        </Ul>
      )}
    </Div>
  );
}
