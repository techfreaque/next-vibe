"use client";

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  AutocompleteField,
  type AutocompleteOption,
} from "next-vibe/ui/components/autocomplete-field";
import { FormField } from "next-vibe/ui/components/form/form";
import type { ReactFormFieldProps } from "next-vibe/unified-ui/_shared/react-types";
import type { StringWidgetSchema } from "next-vibe/unified-ui/_shared/schema-constraints";
import type { FieldUsageConfig } from "next-vibe/unified-ui/_shared/types";
import {
  useIsMcp,
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { getTheme } from "next-vibe/unified-ui/widgets/form-fields/_shared/constants";
import { FieldFrame } from "next-vibe/unified-ui/widgets/form-fields/_shared/field-frame";
import { getFieldStyleClassName } from "next-vibe/unified-ui/widgets/form-fields/_shared/styling";
import { getFieldValidationState } from "next-vibe/unified-ui/widgets/form-fields/_shared/validation";
import type { EntityPickerFieldWidgetConfig } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/types";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import type { JSX } from "react";
import { z } from "zod";

import {
  useToolCompanyId,
  useWorkspaceCompany,
} from "@/companies/_shared/workspace-company-context";

import { AccountSubtype, AccountType } from "../enum";
import { scopedTranslation } from "../i18n";
import accountListDefinition from "./list/definition";

type AccountKind = keyof typeof AccountType;

/** Accounts as searchable choices under their kind, the usual kinds first. */
export function accountOptions(
  accounts: readonly {
    id: string;
    code: string;
    name: string;
    type: string;
    subtype: string;
  }[],
  first: readonly string[],
  t: ReturnType<typeof scopedTranslation.scopedT>["t"],
): AutocompleteOption[] {
  return [
    ...accounts.filter((account) => first.includes(account.type)),
    ...accounts.filter((account) => !first.includes(account.type)),
  ].map((account) => {
    const type = z.enum(AccountType).safeParse(account.type);
    return {
      value: account.id,
      label: t("accountField.option", {
        code: account.code,
        name: account.name,
      }),
      category: type.success ? t(type.data) : undefined,
      // Bank fees belong here, and nobody looks for them under this name.
      description:
        account.subtype === AccountSubtype.FINANCIAL_EXPENSE
          ? t("accountField.financialExpenseHint")
          : undefined,
    };
  });
}

/**
 * An account of the company's books, found by number or name. Only accounts
 * that take bookings are offered, and with `types` only the fitting kind.
 */
export function AccountFieldWidget<
  TEndpoint extends CreateApiEndpointAny,
  TKey extends (TEndpoint extends CreateApiEndpointAny
    ? TEndpoint["scopedTranslation"]["ScopedTranslationKey"]
    : never),
  TSchema extends StringWidgetSchema,
  TUsage extends FieldUsageConfig,
>({
  field,
  fieldName,
  companyId,
  types,
  prefer,
  subtypes,
}: ReactFormFieldProps<
  TEndpoint,
  TUsage,
  EntityPickerFieldWidgetConfig<TKey, TSchema, TUsage>
> & {
  /** Company of the record; else the form's or the chosen company. */
  companyId?: string | null;
  types?: readonly AccountKind[];
  /** Kinds listed first; the others stay below. */
  prefer?: readonly AccountKind[];
  subtypes?: (typeof AccountSubtype)[keyof typeof AccountSubtype][];
}): JSX.Element {
  const form = useWidgetForm<CreateApiEndpointAny>();
  const isMcp = useIsMcp();
  const interactive = useWidgetIsInteractive();
  const isDisabled = useWidgetDisabled();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<TEndpoint>();
  const { t: accountT } = scopedTranslation.scopedT(locale);
  const toolCompanyId = useToolCompanyId();
  const activeCompanyId = useWorkspaceCompany()?.active?.id;
  const formCompanyId = z.uuid().safeParse(form?.watch("companyId"));
  const scope =
    companyId ??
    (formCompanyId.success ? formCompanyId.data : undefined) ??
    toolCompanyId ??
    activeCompanyId;
  const picks = interactive && !isMcp;
  const accounts = useApiQuery({
    endpoint: accountListDefinition.GET,
    requestData: {
      companyId: scope,
      postableOnly: true,
      pageSize: 2000,
      ...(subtypes && { subtypes }),
    },
    options: { enabled: picks && Boolean(scope) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data?.accounts;

  if (!form || !picks) {
    return <EntityPickerFieldWidget fieldName={fieldName} field={field} />;
  }
  const allowed: string[] | undefined = types?.map((type) => AccountType[type]);
  const first: string[] = prefer?.map((type) => AccountType[type]) ?? [];
  const usable = (accounts ?? []).filter(
    (account) => !allowed || allowed.includes(account.type),
  );
  const options = accountOptions(usable, first, accountT);
  const theme = getTheme(field.theme);
  const isRequired = !(field.schema.isOptional() || field.schema.isNullable());
  const cleared = field.schema.isNullable() ? null : undefined;
  const label = field.label ? t(field.label) : undefined;

  return (
    <FormField
      control={form.control}
      name={fieldName}
      render={({ field: formField, fieldState }) => {
        const chosen =
          typeof formField.value === "string" ? formField.value : "";
        // Until the accounts are here, an id must not show as the choice.
        const known = options.some((option) => option.value === chosen);
        return (
          <FieldFrame
            label={label}
            // The list itself says which kind of account it takes.
            description={
              field.description && !types ? t(field.description) : undefined
            }
            required={isRequired}
            theme={theme}
            styles={getFieldStyleClassName(
              getFieldValidationState(
                formField.value,
                fieldState.error,
                isRequired,
              ),
              theme,
            )}
            className={field.className}
            t={t}
          >
            {() => (
              <AutocompleteField
                aria-label={label}
                value={known ? chosen : ""}
                options={options}
                allowCustom={false}
                disabled={isDisabled || field.disabled}
                placeholder={accountT(
                  chosen && !known && !accounts
                    ? "accountField.loading"
                    : isRequired
                      ? "accountField.choose"
                      : "accountField.optional",
                )}
                searchPlaceholder={accountT("accountField.search")}
                onBlur={formField.onBlur}
                onChange={(value) => formField.onChange(value || cleared)}
              />
            )}
          </FieldFrame>
        );
      }}
    />
  );
}
