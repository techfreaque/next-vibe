"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { FormElement } from "next-vibe/ui/components/form-element";
import { Label } from "next-vibe/ui/components/label";
import { Link } from "next-vibe/ui/components/link";
import { P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import {
  buildIsoCountryOptions,
  CountryCombobox,
} from "next-vibe/unified-ui/widgets/form-fields/_shared/country-combobox";
import { type JSX, useId, useMemo, useState } from "react";

import { useWorkspaceCompany } from "../_shared/workspace-company-context";
import definition from "../create/definition";
import { scopedTranslation as companyTranslation } from "../create/i18n";
import { CompanyMemberRole, CompanyType } from "../enum";
import { FirstDayField, FirstDayMore, firstDayToolHref } from "./controls";
import { scopedTranslation } from "./i18n/index";
import type { FirstDayProgress } from "./progress";

export interface FirstDayStepProps {
  user: JwtPayloadType;
  locale: CountryLanguage;
  progress: FirstDayProgress;
  update: (values: Partial<FirstDayProgress>) => void;
}

export function CompanyStep({
  locale,
  user,
  update,
}: FirstDayStepProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: companyT } = companyTranslation.scopedT(locale);
  const logger = useLogger();
  const workspace = useWorkspaceCompany();
  const request = useApiMutation(definition.POST, logger, user);
  const countries = useMemo(() => buildIsoCountryOptions(locale), [locale]);
  const defaultCountry = getCountryFromLocale(locale);
  const countryId = useId();
  const [country, setCountry] = useState<string>(
    defaultCountry === "GLOBAL" ? "" : defaultCountry,
  );
  const [name, setName] = useState("");
  const [taxId, setTaxId] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [failure, setFailure] = useState<string>();
  const [submitted, setSubmitted] = useState(false);

  const save = async (): Promise<void> => {
    setSubmitted(true);
    if (
      !country ||
      !name.trim() ||
      !addressLine1.trim() ||
      !city.trim() ||
      !postalCode.trim() ||
      request.isPending
    ) {
      return;
    }
    setFailure(undefined);
    const response = await request.mutateAsync({
      requestData: {
        details: {
          name: name.trim(),
          type: CompanyType.B2C,
          country,
          taxId: taxId.trim() || undefined,
          email: undefined,
          phone: undefined,
          website: undefined,
          addressLine1: addressLine1.trim(),
          postalCode: postalCode.trim(),
          city: city.trim(),
        },
      },
    });
    if (!response.success) {
      setFailure(response.message);
      return;
    }
    const { id, name: savedName } = response.data.result;
    update({ company: { id, name: savedName, country } });
    workspace?.register(
      {
        id,
        name: savedName,
        country,
        currency: null,
        role: CompanyMemberRole.OWNER,
        hasRecords: false,
      },
      true,
    );
  };

  const required = (value: string): string | undefined =>
    submitted && !value.trim() ? t("required") : undefined;
  return (
    <FormElement onSubmit={save}>
      <Div className="flex flex-col gap-3">
        <FirstDayField
          label={t("shopName")}
          value={name}
          onChangeText={setName}
          maxLength={255}
          error={required(name)}
        />
        <FirstDayField
          label={companyT("post.addressLine1.label")}
          value={addressLine1}
          onChangeText={setAddressLine1}
          maxLength={255}
          error={required(addressLine1)}
        />
        <Div className="grid gap-3 sm:grid-cols-2">
          <FirstDayField
            label={companyT("post.postalCode.label")}
            value={postalCode}
            onChangeText={setPostalCode}
            maxLength={32}
            error={required(postalCode)}
          />
          <FirstDayField
            label={companyT("post.city.label")}
            value={city}
            onChangeText={setCity}
            maxLength={120}
            error={required(city)}
          />
        </Div>
        <Div className="grid gap-3 sm:grid-cols-2">
          <Div className="flex flex-col gap-1">
            <Label htmlFor={countryId}>{companyT("post.country.label")}</Label>
            <CountryCombobox
              id={countryId}
              locale={locale}
              options={countries}
              value={country}
              onChange={setCountry}
              placeholder={companyT("post.country.placeholder")}
              disabled={request.isPending}
            />
            {required(country) && (
              <P role="alert" className="text-sm text-destructive">
                {required(country)}
              </P>
            )}
          </Div>
          <FirstDayField
            label={companyT("post.taxId.label")}
            value={taxId}
            onChangeText={setTaxId}
            maxLength={50}
          />
        </Div>
        {failure && (
          <P role="alert" className="text-sm text-destructive">
            {failure}
          </P>
        )}
        <Button
          type="submit"
          className="min-h-11 self-start"
          disabled={request.isPending}
        >
          {t("saveCompany")}
        </Button>
        <FirstDayMore label={t("more")}>
          <Button variant="outline" asChild>
            <Link href={firstDayToolHref(locale, definition.POST)}>
              {t("fullCompany")}
            </Link>
          </Button>
        </FirstDayMore>
      </Div>
    </FormElement>
  );
}
