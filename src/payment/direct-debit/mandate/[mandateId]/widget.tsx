"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { MandateAction, MandateStatus } from "../../enum";
import { CollectedItems } from "../../shared/collected-items";
import { groupedIban, mandateVariant } from "../../shared/mandate-words";
import type definition from "./definition";

export function MandateRecordWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  if (!data) {
    return (
      <AdminRecordDetail
        title={t("mandate.title")}
        state={{ kind: "loading", label: t("mandate.title") }}
      />
    );
  }
  const { companyId, mandate, canManage } = data;
  const active = mandate.status === MandateStatus.ACTIVE;
  const change = (
    action: typeof MandateAction.SAVE | typeof MandateAction.REVOKE,
  ): void => {
    void import("../definition").then(({ default: form }) =>
      push(form.POST, {
        data: { companyId, action, mandateId: mandate.id },
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const signAgain = (): void => {
    void Promise.all([import("../definition"), import("./definition")]).then(
      ([{ default: form }, { default: record }]) =>
        push(form.POST, {
          data: {
            companyId,
            action: MandateAction.SAVE,
            partnerId: mandate.partnerId,
            scheme: mandate.scheme,
          },
          replaceOnSuccess: {
            endpoint: record.GET,
            getUrlPathParams: ({ mandate: created }) => ({
              mandateId: created.id,
            }),
          },
        }),
    );
  };
  return (
    <AdminRecordDetail
      wideBody
      title={mandate.partnerName}
      subtitle={mandate.reference}
      status={{
        status: mandate.status,
        label: t(mandate.status),
        variant: mandateVariant(mandate.status),
      }}
      primaryAction={
        canManage
          ? active
            ? {
                key: "change",
                label: t("mandate.change"),
                onClick: () => change(MandateAction.SAVE),
              }
            : {
                key: "new",
                label: t("mandate.signAgain"),
                onClick: signAgain,
              }
          : undefined
      }
      secondaryActions={
        canManage && active
          ? [
              {
                key: "revoke",
                label: t("mandate.revokeSubmit"),
                onClick: () => change(MandateAction.REVOKE),
              },
            ]
          : []
      }
      overview={
        active ? undefined : (
          <ResultBanner
            variant={
              mandate.status === MandateStatus.EXPIRED ? "warning" : "info"
            }
            title={
              mandate.status === MandateStatus.EXPIRED
                ? t("mandate.lapsedTitle")
                : mandate.revokedOn
                  ? t("mandate.revokedOn", {
                      date: formatDocDate(mandate.revokedOn, locale),
                    })
                  : t(mandate.status)
            }
            message={
              mandate.status === MandateStatus.EXPIRED
                ? t("mandate.lapsedHint")
                : (mandate.revokeReason ?? undefined)
            }
          />
        )
      }
      facts={[
        {
          key: "iban",
          label: t("fields.iban"),
          value: groupedIban(mandate.iban),
        },
        {
          key: "holder",
          label: t("fields.debtorName"),
          value: mandate.debtorName,
        },
        { key: "bic", label: t("fields.bic"), value: mandate.bic ?? "-" },
        {
          key: "signed",
          label: t("fields.signedOn"),
          value: formatDocDate(mandate.signedOn, locale),
        },
        {
          key: "scheme",
          label: t("fields.scheme"),
          value: t(mandate.scheme),
        },
        {
          key: "last",
          label: t("fields.lastCollection"),
          value: mandate.lastCollectionOn
            ? formatDocDate(mandate.lastCollectionOn, locale)
            : "-",
        },
        ...(mandate.note
          ? [{ key: "note", label: t("fields.note"), value: mandate.note }]
          : []),
      ]}
    >
      <CollectedItems
        on="mandate"
        items={data.items}
        collecting={active}
        companyId={companyId}
        canManage={canManage}
      />
    </AdminRecordDetail>
  );
}
