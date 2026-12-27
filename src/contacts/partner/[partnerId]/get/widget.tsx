"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Archive } from "next-vibe/ui/components/icons/Archive";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Pencil } from "next-vibe/ui/components/icons/Pencil";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import { UserPlus } from "next-vibe/ui/components/icons/UserPlus";
import { ListItem } from "next-vibe/ui/components/list-item";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  type AdminRecordAction,
  AdminRecordDetail,
  type AdminRecordFact,
} from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { RecordChatter } from "next-vibe/unified-ui/templates/record/chatter";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";
import { z } from "zod";

import { CustomFieldEntity } from "@/companies/custom-fields/enum";
import { RecordCustomFieldsPanel } from "@/companies/custom-fields/values/widget";
import { ContactTicketActivity } from "@/contact/tickets/admin/list/widget";
import { supportTicketEvents } from "@/crm/shared/support-ticket-events";
import { RecordAttachmentsPanel } from "@/documents/attachment/list/widget";
import { AttachmentRecordType } from "@/documents/enum";

import archiveDefinition from "../archive/definition";
import type definition from "./definition";

export function PartnerGetWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const result = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const form = useWidgetForm<typeof definition.GET>();
  const requestedId = form?.watch("partnerId");
  const partnerId = result?.id ?? "";
  const supportTickets = result?.supportTickets ?? [];

  const archiveOptions = useMemo(
    () => ({ create: { urlPathParams: { partnerId } } }),
    [partnerId],
  );
  const archive = useEndpoint(
    archiveDefinition,
    archiveOptions,
    logger,
    user,
  ).create;
  const archiveFailed = archive?.response?.success === false;
  const isActive = archive?.response?.success
    ? archive.response.data.partner.isActive
    : result?.isActive === true;

  const back = (): void => {
    if (navigation.canGoBack) {
      navigation.pop();
      return;
    }
    void import("../../list/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId: result?.companyId },
      }),
    );
  };
  const backButton = interactive && (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      className="-ml-2 gap-1.5 self-start"
      onClick={back}
    >
      <ChevronLeft className="size-4" aria-hidden="true" />
      {t("widget.allContacts")}
    </Button>
  );

  const edit = (): void => {
    if (!result) {
      return;
    }
    void import("../update/definition").then((mod) =>
      navigation.push(mod.default.PATCH, {
        urlPathParams: { partnerId: result.id },
        popNavigationOnSuccess: 1,
        onSuccessCallback: () => void read?.refetch(),
      }),
    );
  };
  const addChild = (): void => {
    if (!result) {
      return;
    }
    void import("../../create/definition").then((mod) =>
      navigation.push(mod.default.POST, {
        data: { companyId: result.companyId, parentId: result.id },
        popNavigationOnSuccess: 1,
        onSuccessCallback: () => void read?.refetch(),
      }),
    );
  };
  const openChild = (childId: string): void => {
    void import("./definition").then((mod) =>
      navigation.push(mod.default.GET, {
        urlPathParams: { partnerId: childId },
      }),
    );
  };
  const toggleArchive = (): void => {
    if (!archive || !result) {
      return;
    }
    void (async (): Promise<void> => {
      archive.setValue("restore", !isActive);
      if (await archive.submitForm()) {
        await read?.refetch();
      }
    })();
  };
  const openInvoices = (): void => {
    if (!result) {
      return;
    }
    void import("@/payment/invoice/list/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId: result.companyId, partnerId: result.id },
      }),
    );
  };
  const openSupplierSettings = (): void => {
    const vendorId = result?.vendorId;
    if (!vendorId) {
      return;
    }
    void import("@/purchasing/vendor/[vendorId]/get/definition").then((mod) =>
      navigation.push(mod.default.GET, { urlPathParams: { vendorId } }),
    );
  };
  const openQuotes = (): void => {
    if (!result) {
      return;
    }
    void import("@/payment/estimate/list/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId: result.companyId, partnerId: result.id },
      }),
    );
  };

  const address = result
    ? [
        result.addressLine1,
        result.addressLine2,
        [result.postalCode, result.city, result.region]
          .filter(Boolean)
          .join(" "),
        result.country,
      ]
        .filter(Boolean)
        .join(", ")
    : "";
  const terms = (days: number | null): string | undefined =>
    days === null
      ? undefined
      : days === 0
        ? t("widget.dueOnReceipt")
        : t("widget.netDays", {
            days: days.toLocaleString(stableIntlLocale(locale)),
          });

  const facts: AdminRecordFact[] = result
    ? [
        {
          key: "parent",
          label: t("response.parentName"),
          value: result.parentName ?? undefined,
        },
        {
          key: "type",
          label: t("fields.addressType.label"),
          value: result.parentId ? t(result.addressType) : undefined,
        },
        {
          key: "jobTitle",
          label: t("fields.jobTitle.label"),
          value: result.jobTitle ?? undefined,
        },
        {
          key: "email",
          label: t("fields.email.label"),
          value: result.email ?? undefined,
        },
        {
          key: "phone",
          label: t("fields.phone.label"),
          value: result.phone ?? undefined,
        },
        {
          key: "address",
          label: t("widget.address"),
          value: address || undefined,
          className: "@sm:col-span-2",
        },
        {
          key: "vat",
          label: t("fields.vatNumber.label"),
          value: result.vatNumber ?? undefined,
        },
        {
          key: "tax",
          label: t("fields.taxId.label"),
          value: result.taxId ?? undefined,
        },
        {
          key: "register",
          label: t("fields.registrationNumber.label"),
          value: result.registrationNumber ?? undefined,
        },
        {
          key: "customerTerms",
          label: t("fields.customerPaymentTermsDays.label"),
          value: terms(result.customerPaymentTermsDays),
        },
        {
          key: "vendorTerms",
          label: t("fields.vendorPaymentTermsDays.label"),
          value: terms(result.vendorPaymentTermsDays),
        },
        {
          key: "pricelist",
          label: t("fields.pricelistId.label"),
          value: result.pricelistName ?? undefined,
        },
        {
          key: "customerPaymentTerms",
          label: t("fields.customerPaymentTermsId.label"),
          value: result.customerPaymentTermsName ?? undefined,
        },
        {
          key: "vendorPaymentTerms",
          label: t("fields.vendorPaymentTermsId.label"),
          value: result.vendorPaymentTermsName ?? undefined,
        },
        {
          key: "currency",
          label: t("fields.defaultCurrency.label"),
          value: result.defaultCurrency ?? undefined,
        },
        {
          key: "iban",
          label: t("fields.iban.label"),
          value: result.iban
            ? [result.iban, result.bic].filter(Boolean).join(" · ")
            : undefined,
        },
        {
          key: "website",
          label: t("fields.website.label"),
          value: result.website ?? undefined,
        },
        {
          key: "language",
          label: t("fields.language.label"),
          value: result.language ?? undefined,
        },
        {
          key: "tags",
          label: t("fields.tags.label"),
          value: result.tags.length > 0 ? result.tags.join(", ") : undefined,
        },
        {
          key: "notes",
          label: t("fields.notes.label"),
          value: result.notes ?? undefined,
          className: "@sm:col-span-2 @lg:col-span-3",
        },
      ].filter((fact) => fact.value !== undefined && fact.value !== "")
    : [];

  if (
    !result &&
    response?.success !== false &&
    !z.uuid().safeParse(requestedId).success
  ) {
    return (
      <AdminRecordDetail title={t("get.titleShort")} backButton={backButton}>
        <EntityPickerFieldWidget
          fieldName="partnerId"
          field={field.children.partnerId}
        />
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "widget.select" }}
        />
      </AdminRecordDetail>
    );
  }

  const roles = result
    ? [
        result.isCustomer ? t("widget.customerBadge") : null,
        result.isVendor ? t("widget.vendorBadge") : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : "";
  const secondaryActions: AdminRecordAction[] =
    interactive && result?.canEdit
      ? result.parentId
        ? []
        : [
            {
              key: "child",
              label: t("widget.addPerson"),
              icon: <UserPlus className="size-4" aria-hidden="true" />,
              onClick: addChild,
            },
          ]
      : [];

  return (
    <AdminRecordDetail
      title={result?.name ?? t("get.titleShort")}
      subtitle={
        result
          ? [result.code, roles, result.companyName]
              .filter(Boolean)
              .join(" · ") || undefined
          : undefined
      }
      status={
        result
          ? {
              status: isActive ? "active" : "inactive",
              label: isActive
                ? t("widget.activeBadge")
                : t("widget.archivedBadge"),
              variant: isActive ? "success" : "muted",
            }
          : undefined
      }
      backButton={backButton}
      primaryAction={
        interactive && result?.canEdit
          ? {
              key: "edit",
              label: t("widget.edit"),
              icon: <Pencil className="size-4" aria-hidden="true" />,
              onClick: edit,
            }
          : undefined
      }
      secondaryActions={secondaryActions}
      moreActions={
        interactive && result?.canEdit && archive
          ? [
              isActive
                ? {
                    key: "archive",
                    label: t("widget.archive"),
                    icon: <Archive className="size-4" aria-hidden="true" />,
                    destructive: true,
                    disabled: archive.isSubmitting,
                    onClick: toggleArchive,
                    confirm: {
                      title: t("widget.archiveTitle", { name: result.name }),
                      message: t("widget.archiveMessage"),
                      confirmLabel: t("widget.archive"),
                    },
                  }
                : {
                    key: "restore",
                    label: t("widget.restore"),
                    icon: <RotateCcw className="size-4" aria-hidden="true" />,
                    disabled: archive.isSubmitting,
                    onClick: toggleArchive,
                  },
            ]
          : undefined
      }
      feedback={
        archiveFailed ? (
          <ResultBanner
            variant="danger"
            title={t("widget.archiveFailed")}
            message={archive?.response?.message}
          />
        ) : undefined
      }
      facts={facts}
      technicalDetails={
        result
          ? [{ key: "id", label: t("response.id"), value: result.id }]
          : undefined
      }
      state={
        result
          ? { kind: "ready" }
          : response?.success === false
            ? {
                kind: "error",
                title: t("widget.loadFailed"),
                message: response.message,
                action:
                  read && interactive
                    ? {
                        label: t("widget.retry"),
                        onClick: () => void read.refetch(),
                      }
                    : undefined,
                secondaryAction: interactive
                  ? { label: t("widget.allContacts"), onClick: back }
                  : undefined,
              }
            : { kind: "loading", label: t("widget.loadingOne") }
      }
    >
      {result ? (
        <Div className="flex flex-col gap-4">
          <SectionGroup title={t("widget.documentsTitle")}>
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!interactive}
                onClick={openQuotes}
              >
                {`${t("widget.quotes")} ${result.quoteCount.toLocaleString(stableIntlLocale(locale))}`}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!interactive}
                onClick={openInvoices}
              >
                {`${t("widget.invoices")} ${result.invoiceCount.toLocaleString(stableIntlLocale(locale))}`}
              </Button>
              {result.isVendor || result.billCount > 0 ? (
                <Button type="button" variant="outline" size="sm" disabled>
                  {`${t("widget.bills")} ${result.billCount.toLocaleString(stableIntlLocale(locale))}`}
                </Button>
              ) : null}
              {result.vendorId ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!interactive}
                  onClick={openSupplierSettings}
                >
                  {t("widget.supplierSettings")}
                </Button>
              ) : null}
            </Div>
          </SectionGroup>
          {result.parentId ? null : (
            <SectionGroup title={t("widget.childrenTitle")}>
              {result.children.length === 0 ? (
                <EmptyBlock
                  title={t("widget.noChildren")}
                  action={
                    interactive && result.canEdit
                      ? {
                          label: t("widget.addPerson"),
                          variant: "outline",
                          onClick: addChild,
                        }
                      : undefined
                  }
                />
              ) : (
                <Div className="flex flex-col divide-y">
                  {result.children.map((child) => (
                    <ListItem
                      key={child.id}
                      title={child.name}
                      subtitle={
                        [
                          child.jobTitle,
                          child.email,
                          child.phone,
                          [child.addressLine1, child.postalCode, child.city]
                            .filter(Boolean)
                            .join(" "),
                        ]
                          .filter(Boolean)
                          .join(" · ") || undefined
                      }
                      badges={
                        <StatusPill
                          status={child.isActive ? "active" : "inactive"}
                          variant={child.isActive ? "info" : "muted"}
                          label={
                            child.isActive
                              ? t(child.addressType)
                              : t("widget.archivedBadge")
                          }
                        />
                      }
                      onClick={
                        interactive ? () => openChild(child.id) : undefined
                      }
                    />
                  ))}
                </Div>
              )}
            </SectionGroup>
          )}
        </Div>
      ) : null}
      {supportTickets.length > 0 && (
        <RecordChatter
          locale={locale}
          events={supportTicketEvents(supportTickets, locale)}
        />
      )}
      {interactive && result && (
        <ContactTicketActivity key={result.id} partnerId={result.id} />
      )}
      {interactive && result ? (
        <RecordCustomFieldsPanel
          companyId={result.companyId}
          entity={CustomFieldEntity.CONTACT_PARTNER}
          recordId={result.id}
        />
      ) : null}
      {interactive && result ? (
        <RecordAttachmentsPanel
          companyId={result.companyId}
          recordType={AttachmentRecordType.CONTACT}
          recordId={result.id}
        />
      ) : null}
    </AdminRecordDetail>
  );
}
