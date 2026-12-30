"use client";

import { Button } from "next-vibe/ui/components/button";
import { Link } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { type JSX, useEffect, useRef, useState } from "react";

import applyBalance from "@/finance/opening-balance/apply/definition";
import { BankBalanceFields } from "@/finance/opening-balance/bank-balance-form";
import openingBalance from "@/finance/opening-balance/definition";

import onboard from "../[companyId]/onboard/definition";
import { proposeOpeningMonth } from "../[companyId]/onboard/first-period";
import { getCompanySetupCountry } from "../[companyId]/onboard/setup-country";
import type { FirstDayStepProps } from "./company-step";
import { FirstDayMore, firstDayToolHref } from "./controls";
import { scopedTranslation } from "./i18n/index";

export function BankStep({
  company,
  user,
  locale,
  progress,
  update,
}: FirstDayStepProps & {
  company: NonNullable<FirstDayStepProps["progress"]["company"]>;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  const setup = useApiMutation(onboard.POST, logger, user);
  const apply = useApiMutation(applyBalance.POST, logger, user);
  const [setupError, setSetupError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const started = useRef(false);
  const prepare = async (): Promise<void> => {
    setSetupError(undefined);
    const response = await setup.mutateAsync({
      urlPathParams: { companyId: company.id },
      requestData: {
        country: getCompanySetupCountry(company.country),
        openFirstPeriod: true,
        ...proposeOpeningMonth(locale),
      },
      retryIdempotentTransport: true,
    });
    if (response.success) {
      update({ booksReady: true });
    } else {
      setSetupError(response.message);
    }
  };

  useEffect(() => {
    if (!progress.booksReady && !started.current) {
      started.current = true;
      void prepare();
    }
  });

  return (
    <>
      {progress.booksReady ? (
        <BankBalanceFields
          companyId={company.id}
          locale={locale}
          user={user}
          logger={logger}
          pending={apply.isPending}
          error={saveError}
          more={t("moreBank")}
          zeroAmountHint={t("number")}
          onSave={async (goLiveDate, trialBalance, amount) => {
            setSaveError(undefined);
            const bank = {
              date: goLiveDate.toISOString().slice(0, 10),
              amount,
            };
            if (amount === 0) {
              update({ bank });
              return;
            }
            const response = await apply.mutateAsync({
              requestData: {
                companyId: company.id,
                goLiveDate,
                trialBalance,
                confirmed: true,
              },
              retryIdempotentTransport: true,
            });
            if (response.success) {
              update({
                bank: { ...bank, entryId: response.data.receipt.entryId },
              });
            } else {
              setSaveError(response.message);
            }
          }}
        />
      ) : setupError ? (
        <ResultBanner variant="danger" title={setupError}>
          <Button type="button" onClick={() => void prepare()}>
            {t("retry")}
          </Button>
        </ResultBanner>
      ) : (
        <LoadingBlock message={t("preparingBank")} />
      )}
      <FirstDayMore label={t("more")}>
        <Button variant="outline" asChild>
          <Link
            href={firstDayToolHref(locale, openingBalance.GET, {
              companyId: company.id,
            })}
          >
            {t("fullBank")}
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link
            href={firstDayToolHref(locale, onboard.POST, {
              companyId: company.id,
            })}
          >
            {t("bookSettings")}
          </Link>
        </Button>
      </FirstDayMore>
    </>
  );
}
