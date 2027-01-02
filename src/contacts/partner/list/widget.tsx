"use client";

import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { Button, type ButtonMouseEvent } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Upload } from "next-vibe/ui/components/icons/Upload";
import { Users } from "next-vibe/ui/components/icons/Users";
import { Input } from "next-vibe/ui/components/input";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import {
  readResourceField,
  type ResourceRecord,
} from "next-vibe/unified-ui/templates/collection/projection";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import { countryLabel } from "next-vibe/unified-ui/widgets/form-fields/_shared/use-input-kind";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, type ReactNode, useEffect } from "react";

import { CustomFieldEntity } from "@/companies/custom-fields/enum";
import { MoveInKind } from "@/companies/move-in/enum";

import {
  PartnerRoleFilter,
  type PartnerRoleFilterValue,
  PartnerStatusFilter,
  type PartnerStatusFilterValue,
  PartnerSubscription,
} from "../../enum";
import type definition from "./definition";
import type { PartnerListResponseOutput } from "./definition";

export function PartnerCollectionControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const { push } = useWidgetNavigation();
  const ownCompanyId = data?.selectedCompanyId;
  return (
    <CollectionSlots
      toolbarLeading={
        data?.canCreate && ownCompanyId ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={t("widget.import")}
            title={t("widget.import")}
            onClick={() => {
              void import("@/companies/move-in/definition").then(
                ({ default: moveIn }) =>
                  push(moveIn.POST, {
                    data: {
                      companyId: ownCompanyId,
                      kind: MoveInKind.CUSTOMERS,
                    },
                  }),
              );
            }}
          >
            <Upload className="size-4" aria-hidden="true" />
            <Span className="hidden @md:inline">{t("widget.import")}</Span>
          </Button>
        ) : undefined
      }
      titleForRequest={(request) => {
        const role = roleOf(request);
        return role === PartnerRoleFilter.ALL ? undefined : t(role);
      }}
      groupTabs={{ wrap: true }}
      compactLabels={["phone", "openBalance", "payable", "toBill"]}
      hiddenColumns={(request) => SILENT_COLUMNS[roleOf(request)] ?? []}
      renderCell={(key, value, row) => {
        // One contact can be both, the grouping field names only one.
        if (key === "role") {
          return (
            <Span>
              {[
                row.isCustomer === true ? t("widget.customerBadge") : null,
                row.isVendor === true ? t("widget.vendorBadge") : null,
              ]
                .filter(Boolean)
                .join(" · ") || "-"}
            </Span>
          );
        }
        if (key === "country" && typeof value === "string") {
          return formatCountryDisplayName(value, locale);
        }
        return undefined;
      }}
      customEdit={(row, column) => {
        const companyId = data?.selectedCompanyId;
        const recordId =
          typeof row.partnerId === "string" ? row.partnerId : undefined;
        if (
          !data?.canEditCustomFields ||
          !companyId ||
          !recordId ||
          row.companyId !== companyId
        ) {
          return undefined;
        }
        return async (value) => {
          const [save, list] = await Promise.all([
            import("@/companies/custom-fields/values/save/definition"),
            import("./definition"),
          ]);
          const endpoint = save.default.PUT;
          const response = await apiClient.mutate(
            endpoint,
            logger,
            user,
            {
              companyId,
              recordId,
              entity: CustomFieldEntity.CONTACT_PARTNER,
              values: { [column.key]: value },
            },
            undefined,
            locale,
            endpoint.options?.mutationOptions,
          );
          if (!response.success) {
            return response.message;
          }
          await apiClient.refetchEndpointVariants(list.default.GET, logger);
          return undefined;
        };
      }}
    >
      {children}
    </CollectionSlots>
  );
}

type Partner = PartnerListResponseOutput["partners"][number];

const ROLES: readonly (typeof PartnerRoleFilterValue)[] = [
  PartnerRoleFilter.ALL,
  PartnerRoleFilter.CUSTOMER,
  PartnerRoleFilter.VENDOR,
  PartnerRoleFilter.USER,
];
/** What a tab already says, or what its contacts never have. */
const SILENT_COLUMNS: Partial<
  Record<typeof PartnerRoleFilterValue, readonly string[]>
> = {
  [PartnerRoleFilter.CUSTOMER]: ["role", "payable"],
  [PartnerRoleFilter.VENDOR]: ["role", "openBalance", "toBill"],
  [PartnerRoleFilter.USER]: ["role", "openBalance", "payable", "toBill"],
};
const roleOf = (request: ResourceRecord): typeof PartnerRoleFilterValue =>
  ROLES.find((value) => value === readResourceField(request, "role")) ??
  PartnerRoleFilter.ALL;
const STATUSES: readonly (typeof PartnerStatusFilterValue)[] = [
  PartnerStatusFilter.ACTIVE,
  PartnerStatusFilter.ARCHIVED,
  PartnerStatusFilter.ALL,
];
const GRID =
  "@3xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1.4fr)_minmax(0,0.9fr)_8rem_1rem]";

export function PartnerListWidget(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _props: { field: (typeof definition.GET)["fields"] },
): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.GET>();
  const onPick = usePickerCallback<{
    id: string;
    name: string;
    email: string | null;
  }>();
  const isPickerMode = !!onPick;
  // Read-only views (shared samples, response-only renders) show the list
  // without filters or row navigation.
  const interactive = useWidgetIsInteractive();
  const role = form?.watch("role") ?? PartnerRoleFilter.ALL;
  const customers = !isPickerMode && role === PartnerRoleFilter.CUSTOMER;
  const status = form?.watch("status") ?? PartnerStatusFilter.ACTIVE;
  const search = form?.watch("search") ?? "";
  const page = data?.currentPage ?? 1;
  const pageCount = data?.pageCount ?? 1;

  const recordsOnly = form?.watch("recordsOnly");
  useEffect(() => {
    if (isPickerMode && !recordsOnly) {
      form?.setValue("recordsOnly", true, { shouldDirty: true });
    }
  }, [form, isPickerMode, recordsOnly]);

  const setPage = (next: number): void => {
    form?.setValue("page", next, { shouldDirty: true });
  };
  const openPartner = (partner: Partner): void => {
    const partnerId = partner.partnerId;
    if (onPick) {
      if (partnerId) {
        onPick({
          id: partnerId,
          name: partner.name,
          email: partner.email,
        });
      }
      return;
    }
    if (partnerId) {
      void import("../[partnerId]/get/definition").then((def) =>
        navigation.push(def.default.GET, {
          urlPathParams: { partnerId },
        }),
      );
      return;
    }
    // A platform user without a contact record opens the user account.
    const accountId = partner.userId;
    if (accountId) {
      void import("@/users/user/[id]/definition").then((def) =>
        navigation.push(def.default.GET, {
          urlPathParams: { id: accountId },
        }),
      );
    }
  };
  // A picker hands a contact record to a document: accounts without one
  // cannot be picked.
  const partners = (data?.partners ?? []).filter(
    (partner) => !isPickerMode || partner.partnerId !== null,
  );
  const createPartner = (e?: ButtonMouseEvent): void => {
    e?.stopPropagation();
    void (async (): Promise<void> => {
      const [createDef, getDef] = await Promise.all([
        import("../create/definition"),
        import("../[partnerId]/get/definition"),
      ]);
      navigation.push(createDef.default.POST, {
        data: {
          companyId: data?.selectedCompanyId ?? undefined,
          ...(customers ? { isCustomer: true } : {}),
        },
        ...(isPickerMode ? { popNavigationOnSuccess: 1 } : {}),
        replaceOnSuccess: {
          endpoint: getDef.default.GET,
          getUrlPathParams: (responseData) => ({
            partnerId: responseData.partner.id,
          }),
        },
      });
    })();
  };

  const back =
    navigation.canGoBack && !isPickerMode ? (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="-ml-1 gap-1.5"
        onClick={() => navigation.pop()}
      >
        <ChevronLeft className="h-4 w-4" />
        {t("widget.back")}
      </Button>
    ) : undefined;

  const roleLabel = (partner: Partner): string =>
    [
      partner.isCustomer ? t("widget.customerBadge") : null,
      partner.isVendor ? t("widget.vendorBadge") : null,
      !partner.partnerId && !partner.isCustomer ? t("widget.userBadge") : null,
    ]
      .filter(Boolean)
      .join(" · ");

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t(customers ? "list.customers" : "list.title")}
        subtitle={t(
          isPickerMode
            ? "fields.search.placeholder"
            : customers
              ? "list.findCustomer"
              : "list.description",
        )}
        backButton={back}
        actions={
          isPickerMode || !data?.canCreate ? undefined : (
            <Button type="button" onClick={createPartner}>
              {t(customers ? "widget.pickNewCustomer" : "widget.newContact")}
            </Button>
          )
        }
      />
      <FormAlertWidget field={{}} />

      {interactive ? (
        <Div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <Div className="flex flex-wrap gap-2">
            {ROLES.map((value) => (
              <Button
                key={value}
                type="button"
                size="sm"
                className="min-h-10 shrink-0 @2xl:min-h-9"
                aria-pressed={role === value}
                variant={role === value ? "default" : "outline"}
                onClick={() => {
                  if (form && role !== value) {
                    form.setValue("page", 1, { shouldDirty: true });
                    form.setValue("role", value, { shouldDirty: true });
                  }
                }}
              >
                {t(value)}
              </Button>
            ))}
            {STATUSES.map((value) => (
              <Button
                key={value}
                type="button"
                size="sm"
                className="min-h-10 shrink-0 @2xl:min-h-9"
                aria-pressed={status === value}
                variant={status === value ? "secondary" : "ghost"}
                onClick={() =>
                  form?.setValue("status", value, { shouldDirty: true })
                }
              >
                {t(value)}
              </Button>
            ))}
          </Div>
          <Div className="w-full @2xl:max-w-xs">
            <Input
              type="text"
              aria-label={t("fields.search.label")}
              placeholder={t("fields.search.placeholder")}
              value={search}
              onChangeText={(value) =>
                form?.setValue("search", value, { shouldDirty: true })
              }
            />
          </Div>
        </Div>
      ) : null}

      {!data ? (
        <LoadingBlock message={t("widget.loading")} />
      ) : partners.length === 0 ? (
        <Div className="rounded-xl border bg-card">
          <EmptyBlock
            size="page"
            icon={<Users className="h-6 w-6" />}
            title={
              data.total === 0 && !search
                ? t("widget.empty")
                : t("widget.noMatch")
            }
            message={
              data.total === 0 && !search ? t("widget.emptyHint") : undefined
            }
            action={
              isPickerMode || !data.canCreate
                ? undefined
                : {
                    label: t("widget.newContact"),
                    onClick: () => createPartner(),
                  }
            }
          />
        </Div>
      ) : (
        <Div className="overflow-hidden rounded-xl border bg-card">
          <Div
            className={`hidden gap-4 border-b px-4 py-2.5 text-xs font-medium text-muted-foreground @3xl:grid ${GRID}`}
          >
            <Span>{t("widget.colName")}</Span>
            <Span>{t("widget.colReach")}</Span>
            <Span>{t("widget.colPlace")}</Span>
            <Span>{t("widget.colRole")}</Span>
            <Span />
          </Div>
          <Div className="flex flex-col divide-y">
            {partners.map((partner) => (
              <Div
                key={`${partner.partnerId ?? "user"}:${partner.id}`}
                tabIndex={interactive ? 0 : undefined}
                onClick={interactive ? () => openPartner(partner) : undefined}
                onKeyDown={
                  interactive
                    ? (event) => {
                        if (event.key === "Enter") {
                          openPartner(partner);
                        }
                      }
                    : undefined
                }
                className={`flex min-h-14 flex-col ${interactive ? "cursor-pointer hover:bg-muted/40" : ""} gap-1 px-4 py-3 transition-colors @3xl:grid @3xl:items-center @3xl:gap-4 ${GRID} ${partner.isActive ? "" : "opacity-70"} ${partner.parentId ? "@3xl:pl-10" : ""}`}
              >
                <Div className="min-w-0">
                  <Span className="block break-words text-sm font-semibold">
                    {partner.name}
                  </Span>
                  <Span className="block text-xs text-muted-foreground">
                    {[
                      partner.parentName,
                      partner.parentId ? t(partner.addressType) : null,
                      isPickerMode || customers ? null : partner.code,
                      !isPickerMode && !customers && partner.vatNumber
                        ? `${countryLabel("vatId", partner.country, t("widget.vatLabel"), locale)} ${partner.vatNumber}`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </Span>
                  {!isPickerMode && partner.openBalance && (
                    <Span className="block text-xs text-muted-foreground">
                      {`${t("widget.unpaidInvoices")} · ${partner.openBalance}`}
                    </Span>
                  )}
                  {!isPickerMode && partner.payable && (
                    <Span className="block text-xs text-muted-foreground">
                      {`${t("widget.payable")} · ${partner.payable}`}
                    </Span>
                  )}
                  {!isPickerMode && partner.toBill && (
                    <Span className="block text-xs text-muted-foreground">
                      {`${t("widget.notYetInvoiced")} · ${partner.toBill}`}
                    </Span>
                  )}
                </Div>
                <Span className="min-w-0 break-all text-sm text-muted-foreground @3xl:break-words">
                  {[partner.email, partner.phone].filter(Boolean).join(" · ")}
                </Span>
                <Span className="text-sm text-muted-foreground">
                  {[
                    partner.city,
                    formatCountryDisplayName(partner.country, locale),
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </Span>
                <Div className="flex flex-wrap gap-1">
                  {partner.subscription ? (
                    <StatusPill
                      status={partner.subscription}
                      variant={
                        partner.subscription === PartnerSubscription.ACTIVE
                          ? "success"
                          : "muted"
                      }
                      label={t(partner.subscription)}
                    />
                  ) : null}
                  {partner.isActive ? (
                    roleLabel(partner) ? (
                      <StatusPill
                        status="active"
                        variant="info"
                        label={roleLabel(partner)}
                      />
                    ) : null
                  ) : (
                    <StatusPill
                      status="inactive"
                      variant="muted"
                      label={t("widget.archivedBadge")}
                    />
                  )}
                </Div>
                {interactive ? (
                  <ChevronRight className="hidden h-4 w-4 text-muted-foreground @3xl:block" />
                ) : (
                  <Span />
                )}
              </Div>
            ))}
          </Div>
          <Div className="flex items-center justify-between gap-3 border-t bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
            <Span>
              {t("widget.count", {
                shown: String(partners.length),
                total: String(data.total),
              })}
            </Span>
            {pageCount > 1 ? (
              <Div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                >
                  {t("widget.previous")}
                </Button>
                <Span className="tabular-nums">
                  {t("widget.pageOf", {
                    page: String(page),
                    pages: String(pageCount),
                  })}
                </Span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page >= pageCount}
                  onClick={() => setPage(page + 1)}
                >
                  {t("widget.next")}
                </Button>
              </Div>
            ) : null}
          </Div>
        </Div>
      )}
    </WidgetShell>
  );
}
