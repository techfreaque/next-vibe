"use client";

import type {
  CustomColumnValue,
  CustomColumnValues,
} from "next-vibe/core/definition/custom-columns";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { isAgentPlatform, isCliPlatform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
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
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { formatCustomValue } from "next-vibe/unified-ui/templates/collection/custom-columns";
import { type JSX, useId, useMemo, useState } from "react";

import type { CustomFieldEntityValue } from "../enum";
import type { CustomFieldInput } from "../schema";
import definition from "./definition";
import saveDefinition from "./save/definition";

function FieldInput({
  field,
  value,
  disabled,
  onChange,
  emptyLabel,
}: {
  field: CustomFieldInput;
  value: CustomColumnValue | undefined;
  disabled: boolean;
  onChange: (value: CustomColumnValue) => void;
  emptyLabel: string;
}): JSX.Element {
  const id = useId();
  const locale = useWidgetLocale();
  const options =
    field.kind === "boolean"
      ? [true, false].map((option) => ({
          value: String(option),
          label: formatCustomValue(field, option, locale),
        }))
      : field.options.map((option) => ({ value: option, label: option }));
  const selected = value === undefined || value === null ? "" : String(value);

  return (
    <Div className="flex min-w-0 flex-col gap-1.5">
      <Label className="break-words" htmlFor={id}>
        {field.label}
        {field.required && " *"}
      </Label>
      {field.kind === "choice" || field.kind === "boolean" ? (
        <Select
          value={selected ? `value:${selected}` : "empty"}
          disabled={disabled}
          required={field.required}
          onValueChange={(next) => {
            if (next === "empty") {
              onChange(null);
              return;
            }
            const option = next.slice("value:".length);
            onChange(field.kind === "boolean" ? option === "true" : option);
          }}
        >
          <SelectTrigger id={id} className="w-full min-w-0 [&>span]:truncate">
            <SelectValue>
              {options.find((option) => option.value === selected)?.label ??
                (selected || emptyLabel)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="empty">{emptyLabel}</SelectItem>
            {options.map((option) => (
              <SelectItem key={option.value} value={`value:${option.value}`}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input
          id={id}
          type={field.kind === "date" ? "date" : "text"}
          keyboardType={field.kind === "number" ? "decimal-pad" : undefined}
          className="min-w-0"
          disabled={disabled}
          required={field.required}
          value={selected}
          onChangeText={onChange}
        />
      )}
    </Div>
  );
}

/**
 * The record's custom fields: inputs for members, read-only values for
 * viewers, saved in one go. CLI and AI get the plain values.
 */
export function CustomFieldValuesWidget(): JSX.Element | null {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const navigation = useWidgetNavigation();
  const response = useWidgetResponse();
  const [draft, setDraft] = useState<CustomColumnValues>();
  const save = useEndpoint(
    saveDefinition,
    useMemo(() => ({}), []),
    logger,
    user,
  ).create;

  if (!data) {
    return response?.success === false ? (
      <ResultBanner variant="danger" title={response.message} />
    ) : null;
  }
  const editable = interactive && data.canEdit;
  const manage = (): void => {
    void import("../list/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId: data.record.companyId },
      }),
    );
  };

  // Most records have none: one line, not an empty card.
  if (data.fields.length === 0) {
    return (
      <Div className="flex min-w-0 flex-row flex-wrap items-center gap-x-3 gap-y-1">
        <Span className="text-sm text-muted-foreground">
          {t("values.noFields")}
        </Span>
        {interactive && data.canManage && (
          <Button type="button" variant="link" size="sm" onClick={manage}>
            {t("values.manage")}
          </Button>
        )}
      </Div>
    );
  }

  if (!editable) {
    return (
      <SectionGroup title={t("values.heading")}>
        <DetailGrid columns={2}>
          {data.fields.map((field) => (
            <DetailField
              key={field.key}
              label={field.label}
              value={
                formatCustomValue(
                  field,
                  data.values[field.key] ?? null,
                  locale,
                ) ?? t("values.none")
              }
            />
          ))}
        </DetailGrid>
        {interactive ? (
          <P className="text-xs text-muted-foreground">
            {t("values.readOnly")}
          </P>
        ) : null}
      </SectionGroup>
    );
  }

  const submit = async (): Promise<void> => {
    const request = data.record;
    if (!save || !draft) {
      return;
    }
    save.setValue("companyId", request.companyId);
    save.setValue("entity", request.entity);
    save.setValue("recordId", request.recordId);
    const separator =
      new Intl.NumberFormat(toIntlLocale(locale))
        .formatToParts(1.1)
        .find((part) => part.type === "decimal")?.value ?? ".";
    const submitted = { ...draft };
    for (const field of data.fields) {
      const value = draft[field.key];
      if (field.kind === "number" && typeof value === "string") {
        const input = value.trim().replace(separator, ".");
        if (input === "") {
          submitted[field.key] = null;
        } else if (
          /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/u.test(input)
        ) {
          const number = Number(input);
          if (Number.isFinite(number)) {
            submitted[field.key] = number;
          }
        }
      }
    }
    save.setValue("values", submitted);
    if (!(await save.submitForm())) {
      return;
    }
    setDraft(undefined);
  };
  const result = save?.response;
  const showSaved = result?.success && !draft;
  const failed = result?.success === false ? result : undefined;

  return (
    <SectionGroup title={t("values.heading")}>
      <Div
        className="grid grid-cols-1 gap-4 @2xl:grid-cols-2"
        data-custom-fields=""
      >
        {data.fields.map((field) => (
          <FieldInput
            key={field.key}
            field={field}
            value={
              draft && Object.hasOwn(draft, field.key)
                ? draft[field.key]
                : data.values[field.key]
            }
            disabled={save?.isSubmitting ?? false}
            emptyLabel={t(field.required ? "values.choose" : "values.none")}
            onChange={(value) =>
              setDraft((current) => ({ ...current, [field.key]: value }))
            }
          />
        ))}
      </Div>
      {failed ? (
        <Div role="alert">
          <ResultBanner variant="danger" title={failed.message} />
        </Div>
      ) : null}
      {showSaved ? (
        <Div aria-live="polite">
          <ResultBanner variant="success" title={t("save.success")} />
        </Div>
      ) : null}
      <Div className="flex flex-row flex-wrap items-center justify-end gap-2">
        {data.canManage ? (
          <Button type="button" variant="ghost" size="sm" onClick={manage}>
            {t("values.manage")}
          </Button>
        ) : null}
        <Button
          type="button"
          size="sm"
          disabled={!draft || !save || save.isSubmitting}
          onClick={() => void submit()}
          data-custom-fields-save=""
        >
          {t("save.titleShort")}
        </Button>
      </Div>
    </SectionGroup>
  );
}

/** A record page's custom fields panel (web only, like the files panel). */
export function RecordCustomFieldsPanel({
  companyId,
  entity,
  recordId,
}: {
  companyId: string;
  entity: typeof CustomFieldEntityValue;
  recordId: string;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const responseOnly = useWidgetResponseOnly();
  if (responseOnly || isCliPlatform(platform) || isAgentPlatform(platform)) {
    return null;
  }
  return (
    <EndpointsPage
      key={`${companyId}:${entity}:${recordId}`}
      endpoint={definition}
      locale={locale}
      user={user}
      logger={logger}
      platform={platform}
      endpointOptions={{
        read: { initialState: { companyId, entity, recordId } },
      }}
    />
  );
}
