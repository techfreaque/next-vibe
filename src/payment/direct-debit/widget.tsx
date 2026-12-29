"use client";

import { countryName } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import type definition from "./definition";
import { MandateAction } from "./enum";
import { groupedIban } from "./shared/mandate-words";

/** The ways from here: the setup, the mandates and the next file. */
function useDirectDebitSteps(): Record<
  | "enterCreditorId"
  | "enterBankAccount"
  | "addMandate"
  | "createCollection"
  | "openMandates",
  () => void
> {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const company = (): { companyId: string } => ({
    companyId: form.getValues("companyId"),
  });
  return {
    enterCreditorId: () => {
      void import("./settings/definition").then(({ default: settings }) =>
        push(settings.POST, {
          data: { ...company(), creditorId: data?.creditorId ?? "" },
          popNavigationOnSuccess: 1,
        }),
      );
    },
    enterBankAccount: () => {
      void import("@/payment/company-settings/definition").then(
        ({ default: settings }) => push(settings.GET, { data: company() }),
      );
    },
    addMandate: () => {
      void Promise.all([
        import("./mandate/definition"),
        import("./mandate/[mandateId]/definition"),
      ]).then(([{ default: mandate }, { default: record }]) =>
        push(mandate.POST, {
          data: { ...company(), action: MandateAction.SAVE },
          replaceOnSuccess: {
            endpoint: record.GET,
            getUrlPathParams: ({ mandate: created }) => ({
              mandateId: created.id,
            }),
          },
        }),
      );
    },
    createCollection: () => {
      void Promise.all([
        import("./collection/definition"),
        import("./collection/[collectionId]/definition"),
      ]).then(([{ default: collection }, { default: record }]) =>
        push(collection.POST, {
          data: { ...company(), collectionDate: data?.collectionDateOut },
          replaceOnSuccess: {
            endpoint: record.GET,
            getUrlPathParams: ({ collectionId }) => ({
              collectionId: collectionId ?? "",
            }),
          },
        }),
      );
    },
    openMandates: () => {
      void import("./mandate/list/definition").then(({ default: mandates }) =>
        push(mandates.GET, { data: company() }),
      );
    },
  };
}

/** What stands in the way, and otherwise what the next file would collect. */
function DirectDebitState(): JSX.Element | null {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const steps = useDirectDebitSteps();
  if (!data) {
    return null;
  }
  if (!data.profile.available) {
    return (
      <ResultBanner
        className="my-3"
        variant="warning"
        title={t("overview.notAvailableTitle")}
        message={t("errors.notAvailable", {
          country: countryName(data.profile.country, locale),
        })}
      />
    );
  }
  const ready = data.candidates.filter((row) => !row.skipReason);
  const readyTotal =
    ready.reduce((sum, row) => sum + Math.round(Number(row.amount) * 100), 0) /
    100;
  return (
    <Div className="my-3 flex flex-col gap-3">
      {data.creditorId && data.creditorIban ? null : (
        <ResultBanner
          variant="warning"
          title={t("overview.setupTitle")}
          message={
            data.canSetup
              ? t("overview.setupMessage")
              : t("overview.setupOthers")
          }
        >
          {interactive && data.canSetup ? (
            <Div className="flex flex-wrap gap-2">
              {data.creditorId ? null : (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={steps.enterCreditorId}
                >
                  {t("overview.enterCreditorId")}
                </Button>
              )}
              {data.creditorIban ? null : (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={steps.enterBankAccount}
                >
                  {t("overview.enterIban")}
                </Button>
              )}
            </Div>
          ) : null}
        </ResultBanner>
      )}
      <Div className="flex flex-col gap-3 rounded-lg border bg-card px-4 py-3">
        <DetailGrid columns={3}>
          <DetailField
            label={t("overview.readyFor", {
              date: formatDocDate(data.collectionDateOut, locale),
            })}
            value={
              ready.length > 0
                ? t("collection.summary", {
                    count: ready.length,
                    total: formatMoney(
                      readyTotal,
                      data.profile.currency,
                      locale,
                    ),
                  })
                : t("overview.nothingReady")
            }
          />
          <DetailField
            label={t("fields.creditorId")}
            value={data.creditorId ?? "-"}
          />
          <DetailField
            label={t("fields.creditorIban")}
            value={data.creditorIban ? groupedIban(data.creditorIban) : "-"}
          />
        </DetailGrid>
        <Span className="text-xs text-muted-foreground">
          {t("overview.rules", {
            notice: data.profile.preNotificationDays,
            lead: data.profile.leadBusinessDays,
            months: data.profile.mandateExpiryMonths,
          })}
        </Span>
        {/* An empty list shows only its main button, so the way to the mandates is here. */}
        {interactive &&
        data.collections.length === 0 &&
        data.activeMandates > 0 ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="self-start"
            onClick={steps.openMandates}
          >
            {t("mandates.title")}
          </Button>
        ) : null}
      </Div>
    </Div>
  );
}

export function DirectDebitControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const steps = useDirectDebitSteps();
  // The one filled button is the next step that is still missing. The setup
  // steps have their buttons in the banner.
  const canCollect = Boolean(
    data?.creditorId && data.creditorIban && data.activeMandates > 0,
  );
  const createCollection = {
    label: t("collection.create"),
    onClick: steps.createCollection,
  };
  const addMandate = {
    label: t("overview.addMandate"),
    onClick: steps.addMandate,
  };
  return (
    <CollectionButtons
      allowed={data?.canManage && data.profile.available}
      main={canCollect ? createCollection : addMandate}
      more={[
        {
          label: t("mandates.title"),
          everybody: true,
          onClick: steps.openMandates,
        },
        ...(data?.canSetup && data.creditorId
          ? [
              {
                label: t("settings.titleShort"),
                onClick: steps.enterCreditorId,
              },
            ]
          : []),
      ]}
      header={<DirectDebitState />}
    >
      {children}
    </CollectionButtons>
  );
}

/** The collection files as a result in a chat; the app shows the shared list. */
export function DirectDebitWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const rows = useWidgetValue<typeof definition.GET>()?.collections ?? [];
  return (
    <>
      <DirectDebitState />
      <CollectionResult
        title={t("overview.title")}
        description={t("overview.description")}
        empty={t("overview.empty")}
        emptyHint={t("overview.emptyHint")}
        rows={rows.map((row) => ({
          id: row.id,
          title: row.collectionNumber,
          facts: [
            formatDocDate(row.collectionDate, locale),
            `${t("fields.itemCount")}: ${row.itemCount}`,
            row.returnedCount > 0
              ? `${t("fields.returnedCount")}: ${row.returnedCount}`
              : null,
          ],
          meta: formatMoney(row.total, row.currency, locale),
        }))}
      />
    </>
  );
}
