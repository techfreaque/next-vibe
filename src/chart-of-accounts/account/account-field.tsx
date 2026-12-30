"use client";

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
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
import { everydayCosts } from "./everyday-costs/everyday-costs";
import accountListDefinition, {
  type CoaAccountListResponseOutput,
} from "./list/definition";
import { scopedTranslation as accountListCopy } from "./list/i18n";

type AccountKind = keyof typeof AccountType;

export const paymentAccountSubtypes = [
  AccountSubtype.BANK,
  AccountSubtype.CASH,
];

export function usePostingAccounts(
  companyId: string | null | undefined,
  enabled: boolean,
  subtypes?: (typeof AccountSubtype)[keyof typeof AccountSubtype][],
  /** Also the account for what the owner pays privately, if there is one. */
  includeOwnerAccount?: boolean,
): CoaAccountListResponseOutput["accounts"] | undefined {
  const accounts = useApiQuery({
    endpoint: accountListDefinition.GET,
    requestData: {
      companyId: companyId ?? undefined,
      postableOnly: true,
      pageSize: 2000,
      ...(subtypes && { subtypes }),
      ...(includeOwnerAccount && { includeOwnerAccount }),
    },
    options: { enabled: enabled && Boolean(companyId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data?.accounts;
  return accounts?.filter(
    (account) =>
      account.companyId === companyId && account.isActive && account.isPostable,
  );
}

/** The owner's equity account under its everyday name, others as they are. */
export function paymentSourceName(
  account: { name: string; type: string },
  locale: CountryLanguage,
): string {
  return account.type === AccountType.EQUITY
    ? scopedTranslation.scopedT(locale).t("accountField.ownerPrivate")
    : account.name;
}

/**
 * Accounts as searchable choices under their kind, the usual kinds first.
 * Cost accounts say what belongs there and are found by it: "parking".
 */
export function accountOptions(
  accounts: readonly {
    id: string;
    code: string;
    name: string;
    type: string;
    subtype: string;
    isSystem?: boolean;
  }[],
  first: readonly string[],
  locale: CountryLanguage,
  nameFirst = false,
  presentation?: "payment" | "cost",
  costDescription?: string,
): AutocompleteOption[] {
  const { t } = scopedTranslation.scopedT(locale);
  const costs = everydayCosts(accounts, locale);
  const preferred = [
    ...accounts.filter((account) => first.includes(account.type)),
    ...accounts.filter((account) => !first.includes(account.type)),
  ];
  const ordered =
    presentation === "payment"
      ? preferred.toSorted(
          (a, b) => Number(Boolean(a.isSystem)) - Number(Boolean(b.isSystem)),
        )
      : preferred;
  return ordered.map((account) => {
    const type = z.enum(AccountType).safeParse(account.type);
    const subtype = z.enum(AccountSubtype).safeParse(account.subtype);
    const examples = costs.examplesOf(account.id);
    const name = toTranslatedKey(account.name);
    const shortExamples =
      presentation === "cost" ? costs.examplesOf(account.id, 1) : undefined;
    const everydayLabel =
      shortExamples && shortExamples !== account.name
        ? shortExamples === examples
          ? toTranslatedKey(shortExamples)
          : t("accountField.examplesAndMore", { examples: shortExamples })
        : undefined;
    const label =
      presentation === "payment"
        ? toTranslatedKey(paymentSourceName(account, locale))
        : nameFirst || presentation
          ? name
          : t("accountField.option", {
              code: account.code,
              name: account.name,
            });
    const details =
      presentation === "payment" && account.type === AccountType.EQUITY
        ? t("accountField.ownerPrivateHint")
        : presentation === "payment" && account.isSystem
          ? accountListCopy.scopedT(locale).t("picker.chartDefault")
          : undefined;
    const described =
      presentation === "cost" && costDescription
        ? costs.describedExamples(account.id, costDescription)
        : undefined;
    return {
      value: account.id,
      selectedLabel: described ? toTranslatedKey(described) : undefined,
      searchLabel:
        presentation === "cost"
          ? (search) => {
              const matched = costs.matchedExamples(account.id, search);
              return matched ? toTranslatedKey(matched) : undefined;
            }
          : undefined,
      label: everydayLabel ?? label,
      category: !presentation && type.success ? t(type.data) : undefined,
      description: everydayLabel
        ? name
        : presentation
          ? details
          : nameFirst || examples
            ? toTranslatedKey(
                [nameFirst && account.code, examples]
                  .filter(Boolean)
                  .join(" · "),
              )
            : undefined,
      matches: (search) =>
        (Boolean(presentation) && account.code.includes(search.trim())) ||
        (presentation === "payment" &&
          subtype.success &&
          t(subtype.data).toLocaleLowerCase().includes(search)) ||
        costs.suits(account.id, search),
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
  includeOwnerAccount,
  nameFirst = false,
  presentation,
  costDescription,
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
  /** Adds the owner's private account to the given subtypes. */
  includeOwnerAccount?: boolean;
  /** Show the name in the field and the code beneath it in the choices. */
  nameFirst?: boolean;
  presentation?: "payment" | "cost";
  costDescription?: string;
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
  const accounts = usePostingAccounts(
    scope,
    picks,
    subtypes,
    includeOwnerAccount,
  );

  if (!form || !picks) {
    return <EntityPickerFieldWidget fieldName={fieldName} field={field} />;
  }
  const allowed: string[] | undefined = types?.map((type) => AccountType[type]);
  const first: string[] = prefer?.map((type) => AccountType[type]) ?? [];
  const usable = (accounts ?? []).filter(
    (account) => !allowed || allowed.includes(account.type),
  );
  const options = accountOptions(
    usable,
    first,
    locale,
    nameFirst,
    presentation,
    costDescription,
  );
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
                placeholder={
                  chosen && !known && !accounts
                    ? accountT("accountField.loading")
                    : field.placeholder
                      ? t(field.placeholder)
                      : accountT(
                          isRequired
                            ? "accountField.choose"
                            : "accountField.optional",
                        )
                }
                searchPlaceholder={accountT(
                  presentation === "cost"
                    ? "accountField.searchCost"
                    : "accountField.search",
                )}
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
