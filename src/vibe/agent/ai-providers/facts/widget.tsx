"use client";

import { countryFlag } from "next-vibe/core/i18n/core/config";
import {
  getLanguageFromLocale,
  isCountryCode,
} from "next-vibe/core/i18n/core/language-utils";
import { formatSimpleDate } from "next-vibe/core/i18n/core/localization-utils";
import { getLocalizedCountryName } from "next-vibe/core/i18n/core/regions";
import { findProviderKey } from "next-vibe/env/providers/catalog";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { ExternalLink } from "next-vibe/ui/components/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useIsMcp,
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import {
  buildIsoCountryOptions,
  CountryCombobox,
} from "next-vibe/unified-ui/widgets/form-fields/_shared/country-combobox";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

import { BackButton } from "../back-button";
import { LabeledField } from "../labeled-field";
import ownServers from "../own-servers/definition";
import type definition from "./definition";
import { scopedTranslation } from "./i18n";
import { AGREEMENT_STATES, type ProviderFacts } from "./schema";

const NOT_ENTERED = "not-entered";

/** One line with what the administrator entered. Nothing entered: no line. */
export function ProviderFactsLine({
  facts,
}: {
  facts: ProviderFacts | undefined;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  if (!facts) {
    return null;
  }
  const { country, agreement, agreementDate, agreementUrl, note } = facts;
  const text = [
    country && isCountryCode(country)
      ? `${countryFlag(country)} ${getLocalizedCountryName(country, getLanguageFromLocale(locale))}`
      : null,
    agreement === "signed" && agreementDate
      ? t("agreementShort.signedOn", {
          date: formatSimpleDate(new Date(agreementDate), locale),
        })
      : agreement
        ? t(`agreementShort.${agreement}`)
        : null,
    note,
  ]
    .filter(Boolean)
    .join(" · ");
  return text || agreementUrl ? (
    <Span className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
      {text}
      {agreementUrl && (
        <ExternalLink
          href={agreementUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline-offset-4 hover:underline"
        >
          {t("openAgreement")}
        </ExternalLink>
      )}
    </Span>
  ) : null;
}

export function ProviderFactsForm({
  field,
}: {
  field: typeof definition.PATCH.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const locale = useWidgetLocale();
  const isMcp = useIsMcp();
  const responseOnly = useWidgetResponseOnly();
  const provider = form.watch("provider") ?? "";
  const known = findProviderKey(provider);
  // An own server is addressed by its id: the page shows its name.
  const servers = useApiQuery({
    endpoint: ownServers.GET,
    logger: useWidgetLogger(),
    user: useWidgetUser(),
    options: { enabled: provider !== "" && !known && !responseOnly },
  });
  const name =
    known?.name ??
    servers.data?.servers.find(({ id }) => id === provider)?.name;
  const countries = useMemo(
    () => [
      { value: NOT_ENTERED, label: t("notEntered") },
      ...buildIsoCountryOptions(locale),
    ],
    [locale, t],
  );

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }
  if (value) {
    return (
      <WidgetShell>
        <WidgetHeader
          size="page"
          backButton={<BackButton label={t("back")} />}
          title={t("title")}
          about={name}
        />
        <P className="text-sm">{t("saved")}</P>
        <ProviderFactsLine facts={value.facts} />
      </WidgetShell>
    );
  }
  if (responseOnly) {
    return <WidgetShell />;
  }

  const agreement = form.watch("agreement") ?? null;
  const agreementChoices = [NOT_ENTERED, ...AGREEMENT_STATES];
  return (
    <WidgetShell>
      <WidgetHeader
        size="page"
        backButton={<BackButton label={t("back")} />}
        title={t("title")}
        about={name}
      />
      <Div className="flex max-w-2xl flex-col gap-4">
        <P className="text-sm text-muted-foreground">{t("hint")}</P>
        <FormAlertWidget field={{}} />
        {!form.formState.defaultValues?.provider && (
          <TextFieldWidget
            fieldName="provider"
            field={field.children.provider}
          />
        )}
        <LabeledField label={t("country")} htmlFor="provider-country">
          <CountryCombobox
            id="provider-country"
            locale={locale}
            options={countries}
            value={form.watch("country") ?? NOT_ENTERED}
            onChange={(next) =>
              form.setValue("country", next === NOT_ENTERED ? null : next, {
                shouldDirty: true,
              })
            }
          />
        </LabeledField>
        <LabeledField label={t("agreement")} htmlFor="provider-agreement">
          <Select
            value={agreement ?? NOT_ENTERED}
            onValueChange={(next: string) =>
              form.setValue(
                "agreement",
                AGREEMENT_STATES.find((state) => state === next) ?? null,
                { shouldDirty: true },
              )
            }
          >
            <SelectTrigger id="provider-agreement">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {agreementChoices.map((choice) => {
                const state = AGREEMENT_STATES.find(
                  (entry) => entry === choice,
                );
                return (
                  <SelectItem key={choice} value={choice}>
                    {state ? t(`agreementStates.${state}`) : t("notEntered")}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </LabeledField>
        {agreement === "signed" && (
          <LabeledField label={t("agreementDate")} htmlFor="provider-signed-on">
            <Input
              id="provider-signed-on"
              type="date"
              value={form.watch("agreementDate") ?? ""}
              onChange={(event) =>
                form.setValue("agreementDate", event.target.value || null, {
                  shouldDirty: true,
                })
              }
            />
          </LabeledField>
        )}
        {agreement && agreement !== "none" && (
          <LabeledField
            label={t("agreementUrl")}
            hint={t("agreementUrlHint")}
            htmlFor="provider-agreement-url"
          >
            <Input
              id="provider-agreement-url"
              type="url"
              placeholder="https://"
              value={form.watch("agreementUrl") ?? ""}
              onChange={(event) =>
                form.setValue("agreementUrl", event.target.value || null, {
                  shouldDirty: true,
                })
              }
            />
          </LabeledField>
        )}
        <LabeledField
          label={t("note")}
          hint={t("noteHint")}
          htmlFor="provider-note"
        >
          <Input
            id="provider-note"
            value={form.watch("note") ?? ""}
            onChange={(event) =>
              form.setValue("note", event.target.value || null, {
                shouldDirty: true,
              })
            }
          />
        </LabeledField>
        <Div className="flex">
          <SubmitButtonWidget<typeof definition.PATCH>
            field={{ text: "submit" }}
          />
        </Div>
      </Div>
    </WidgetShell>
  );
}
ProviderFactsForm.cliWidget = true;
