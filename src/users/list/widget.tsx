"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatRelativeDate } from "next-vibe/core/i18n/core/language-utils";
import { scopedTranslation as tableTranslation } from "next-vibe/dataflow/views/table/i18n";
import { getSenseTableVisibleColumns } from "next-vibe/dataflow/views/table/schema";
import { SenseTableOptions } from "next-vibe/dataflow/views/table/toolbar";
import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { Pre } from "next-vibe/ui/components/pre";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import {
  type CollectionQuery,
  currentCollectionExport,
} from "next-vibe/unified-ui/templates/collection/model";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import { scopedTranslation as panelTranslation } from "next-vibe/unified-ui/templates/control-panel/i18n";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import type React from "react";
import { useState } from "react";

import { useWorkspaceCompany } from "@/companies/_shared/workspace-company-context";
import { ChannelType } from "@/leads/growth/enum";
import { scopedTranslation as growthTranslation } from "@/leads/growth/i18n";

import {
  cell,
  formatDay,
  formatNumber,
  formatUsd,
  roleLabel,
  subscriptionPlanLabel,
  subscriptionStatusLabel,
  subscriptionStatusVariant,
} from "../format";
import { scopedTranslation as accountTranslation } from "../user/[id]/i18n";
import {
  effectiveUserAudience,
  userCollectionColumnFields,
  userCollectionScope,
} from "./collection";
import { FREE_BURN_MIN_CREDITS, USERS_LIST_ALIAS } from "./constants";
import definition, {
  type UserListResponseOutput,
  type UserListRow,
} from "./definition";
import {
  AccountStateFilter,
  LastActiveFilter,
  ListSortOrder,
  PayerFilter,
  UserListSortField,
  UsersAudience,
} from "./enum";

type AccountStateValue =
  (typeof AccountStateFilter)[keyof typeof AccountStateFilter];
type SortFieldValue =
  (typeof UserListSortField)[keyof typeof UserListSortField];
type ListT = ReturnType<typeof useWidgetTranslation<typeof definition.GET>>;

const ADMIN_ROLE = "enums.userRole.admin";

/** One line of attribution: channel / campaign, plus the ref code once. */
function sourceText(
  user: UserListRow,
  t: ListT,
  locale: CountryLanguage,
): string {
  const code = user.referralCode ?? user.firstRefCode;
  if (!user.source && code) {
    return t("widget.refCode", { code });
  }
  const [channel, ...campaignParts] = user.source?.split(" / ") ?? [];
  const localizedSource =
    channel === "direct"
      ? [
          growthTranslation.scopedT(locale).t(ChannelType.DIRECT),
          ...campaignParts,
        ].join(" / ")
      : user.source;
  const source =
    localizedSource ??
    (user.referredByEmail
      ? t("widget.referredBy", { email: user.referredByEmail })
      : "");
  if (code && !source.toLowerCase().includes(code.toLowerCase())) {
    return [source, t("widget.refCode", { code })].filter(Boolean).join(" · ");
  }
  return source;
}

/** Shorten from the middle so the email domain stays visible. */
function middleTruncate(value: string, width: number): string {
  if (value.length <= width) {
    return value;
  }
  const keep = width - 1;
  const head = Math.ceil(keep / 2);
  return `${value.slice(0, head)}~${value.slice(value.length - (keep - head))}`;
}

/** Never paid but spent at least the free-burn threshold. */
function isFreeBurner(user: UserListRow): boolean {
  return (
    !user.roles.includes(ADMIN_ROLE) &&
    user.paymentsCount === 0 &&
    user.creditsSpent >= FREE_BURN_MIN_CREDITS
  );
}

function displayName(user: UserListRow): string {
  return user.privateName || user.publicName || user.email;
}

// ─── CLI / MCP text output ──────────────────────────────────────────────────

function renderText(
  data: UserListResponseOutput,
  t: ListT,
  locale: CountryLanguage,
): string {
  const { summary, users } = data;
  const lines: string[] = [];
  lines.push(
    t("widget.text.header", {
      total: summary.totalCount,
      paying: summary.payingCount,
      paid: formatUsd(summary.totalPaidUsd, locale),
    }),
  );
  lines.push(
    t("widget.text.subheader", {
      verified: summary.verifiedCount,
      active: summary.activeMonthCount,
      banned: summary.bannedCount,
      weekly: summary.signupsByWeek.join(" "),
    }),
  );
  if (users.length === 0) {
    lines.push(t("widget.empty.filtered"));
    return lines.join("\n");
  }
  lines.push("");
  lines.push(
    [
      cell(t("widget.columns.user"), 44),
      cell(t("widget.columns.flags"), 28),
      cell(t("widget.columns.joined"), 12),
      cell(t("widget.columns.lastActive"), 14),
      cell(t("widget.columns.credits"), 9),
      cell(t("widget.columns.spent"), 20),
      cell(t("widget.columns.paid"), 9),
      cell(t("widget.columns.subscription"), 10),
      cell(t("widget.columns.source"), 22),
      t("widget.columns.id"),
    ].join(" "),
  );
  for (const user of users) {
    const flags = [
      user.roles.includes(ADMIN_ROLE) ? t("widget.flags.admin") : "",
      user.isBanned ? t("widget.flags.banned") : "",
      user.emailVerified ? "" : t("widget.flags.unverified"),
      isFreeBurner(user) ? t("widget.flags.freeBurn") : "",
    ]
      .filter(Boolean)
      .join(",");
    lines.push(
      [
        cell(middleTruncate(user.email, 44), 44),
        cell(flags || "-", 28),
        cell(formatDay(user.createdAt, locale), 12),
        cell(
          user.lastActiveAt
            ? formatRelativeDate(user.lastActiveAt, locale)
            : t("widget.never"),
          14,
        ),
        cell(formatNumber(user.creditBalance, locale), 9),
        cell(
          `${formatNumber(user.creditsSpent, locale)} (${formatNumber(user.creditsSpent30d, locale)} 30d)`,
          20,
        ),
        cell(
          user.totalPaidUsd > 0 ? formatUsd(user.totalPaidUsd, locale) : "-",
          9,
        ),
        cell(
          user.plan
            ? subscriptionPlanLabel(user.plan, locale)
            : user.subscriptionStatus
              ? subscriptionStatusLabel(user.subscriptionStatus, locale)
              : "-",
          10,
        ),
        cell(sourceText(user, t, locale) || t("widget.notTracked"), 22),
        user.id,
      ].join(" "),
    );
  }
  if (summary.pageCount > 1) {
    lines.push("");
    lines.push(
      t("widget.text.pageHint", {
        page: summary.page,
        pages: summary.pageCount,
        next: Math.min(summary.page + 1, summary.pageCount),
      }),
    );
  }
  lines.push(t("widget.text.detailHint"));
  return lines.join("\n");
}

function planLabel(
  user: UserListRow,
  t: ListT,
  locale: CountryLanguage,
): string {
  if (user.plan) {
    return subscriptionPlanLabel(user.plan, locale);
  }
  return user.paymentsCount > 0 ? t("widget.oneOff") : t("widget.planFree");
}

function AccountStatus({
  user,
  t,
  locale,
}: {
  user: UserListRow;
  t: ListT;
  locale: CountryLanguage;
}): React.JSX.Element {
  if (user.isBanned) {
    return (
      <StatusPill
        status="banned"
        label={t("widget.flags.banned")}
        variant="danger"
      />
    );
  }
  if (!user.isActive) {
    return (
      <StatusPill
        status="inactive"
        label={t("widget.accountInactive")}
        variant="muted"
      />
    );
  }
  if (user.subscriptionStatus) {
    return (
      <StatusPill
        status={user.subscriptionStatus}
        label={subscriptionStatusLabel(user.subscriptionStatus, locale)}
        variant={subscriptionStatusVariant(user.subscriptionStatus)}
      />
    );
  }
  return (
    <StatusPill
      status="active"
      label={t("widget.accountActive")}
      variant="muted"
    />
  );
}

function QuickChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}): React.JSX.Element {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "min-h-8 rounded-full border px-2.5 text-xs font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
          : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground",
      )}
    >
      {label}
    </Button>
  );
}

function UserFlags({
  row,
  t,
  locale,
}: {
  row: UserListRow;
  t: ListT;
  locale: CountryLanguage;
}): React.JSX.Element {
  return (
    <Div className="flex flex-wrap gap-1">
      {row.roles
        .filter((role) => role !== "enums.userRole.customer")
        .map((role) => (
          <StatusPill
            key={role}
            status={role}
            label={roleLabel(role, locale)}
            variant="muted"
          />
        ))}
      {isFreeBurner(row) && (
        <StatusPill
          status="free-burn"
          label={t("widget.flags.freeBurn")}
          variant="warning"
        />
      )}
      {!row.emailVerified && (
        <StatusPill
          status="unverified"
          label={t("widget.flags.unverified")}
          variant="warning"
        />
      )}
      <AccountStatus user={row} t={t} locale={locale} />
    </Div>
  );
}

export function UsersListControls({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const { endpointMutations } = useWidgetContext();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { push } = useWidgetNavigation();
  const companyId = useWorkspaceCompany()?.active?.id;
  const accountT = accountTranslation.scopedT(locale).t;
  const openRelated = useRelatedEntityNavigation();
  const [exportOpen, setExportOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportQuery, setExportQuery] = useState<CollectionQuery>({});
  const [exportResult, setExportResult] =
    useState<UserListResponseOutput["collectionExport"]>();
  const [exportError, setExportError] = useState(false);
  const { t: tableT } = tableTranslation.scopedT(locale);
  const rows = new Map((data?.users ?? []).map((row) => [row.id, row]));

  const search = form.watch("search");
  const matchingSearch = Boolean(
    search?.trim() &&
    data?.collectionScope === userCollectionScope(form.getValues()),
  );
  const payer = form.watch("payer");
  const accountState = form.watch("accountState");
  const lastActive = form.watch("lastActive");
  const freeBurn =
    payer === PayerFilter.FREE &&
    form.watch("spentMin") === FREE_BURN_MIN_CREDITS;
  const stateMatches = (state: AccountStateValue): boolean =>
    accountState?.length === 1 && accountState[0] === state;
  const toggleState = (state: AccountStateValue): void => {
    form.setValue("accountState", stateMatches(state) ? [] : [state]);
    onSubmit?.();
  };
  const sortDescending = (field: SortFieldValue): void => {
    form.setValue("sortBy", field);
    form.setValue("sortOrder", ListSortOrder.DESC);
  };
  const togglePayer = (
    filter: typeof PayerFilter.FREE | typeof PayerFilter.PAID,
  ): void => {
    const next = payer === filter && !freeBurn ? undefined : filter;
    form.setValue("payer", next);
    if (freeBurn) {
      form.setValue("spentMin", undefined);
    }
    if (next === PayerFilter.PAID) {
      sortDescending(UserListSortField.TOTAL_PAID);
    }
    onSubmit?.();
  };
  const toggleFreeBurn = (): void => {
    form.setValue("payer", freeBurn ? undefined : PayerFilter.FREE);
    form.setValue("spentMin", freeBurn ? undefined : FREE_BURN_MIN_CREDITS);
    if (!freeBurn) {
      form.setValue("audience", UsersAudience.HUMANS);
      sortDescending(UserListSortField.CREDITS_SPENT);
    }
    onSubmit?.();
  };
  const toggleActive = (): void => {
    const active = lastActive === LastActiveFilter.MONTH;
    form.setValue("lastActive", active ? undefined : LastActiveFilter.MONTH);
    if (!active) {
      sortDescending(UserListSortField.LAST_ACTIVE);
    }
    onSubmit?.();
  };
  const exportColumns = Object.entries(userCollectionColumnFields).map(
    ([id, field]) => ({
      id,
      label: t(
        definition.GET.fields.children.users.child.children[field].label,
      ),
      defaultHidden: ["spent", "plan", "source", "id"].includes(id),
    }),
  );
  const visibleExportColumns = getSenseTableVisibleColumns(
    exportColumns,
    exportQuery.columns,
  );
  const selectedExportColumns = visibleExportColumns.map(({ id }) => id);
  const scopedExport = currentCollectionExport(
    exportResult,
    { ...exportQuery, columns: selectedExportColumns },
    data?.collectionScope ?? "",
  );
  const exportMatches = async (collection: CollectionQuery): Promise<void> => {
    const input = definition.GET.requestSchema.safeParse(form.getValues());
    if (
      !input.success ||
      !data ||
      data.collectionScope !== userCollectionScope(input.data) ||
      exporting
    ) {
      setExportError(true);
      return;
    }
    const request = { ...input.data, page: 1, collection };
    setExporting(true);
    setExportError(false);
    try {
      const result = await apiClient.fetch(
        definition.GET,
        logger,
        user,
        request,
        undefined,
        locale,
      );
      const exported = result.success
        ? currentCollectionExport(
            result.data.collectionExport,
            collection,
            userCollectionScope(request),
          )
        : undefined;
      setExportResult(exported);
      setExportError(!exported);
    } finally {
      setExporting(false);
    }
  };

  const summary = data?.summary;
  const controls = summary && (
    <Div className="flex flex-wrap gap-2">
      <QuickChip
        label={t("widget.quick.paying", {
          count: formatNumber(summary.payingCount, locale),
        })}
        active={payer === PayerFilter.PAID}
        onClick={() => togglePayer(PayerFilter.PAID)}
      />
      <QuickChip
        label={t("widget.quick.free")}
        active={payer === PayerFilter.FREE && !freeBurn}
        onClick={() => togglePayer(PayerFilter.FREE)}
      />
      <QuickChip
        label={t("widget.quick.freeBurn", {
          min: formatNumber(FREE_BURN_MIN_CREDITS, locale),
          count: formatNumber(summary.freeBurnCount, locale),
        })}
        active={freeBurn}
        onClick={toggleFreeBurn}
      />
      <QuickChip
        label={t("widget.quick.banned", {
          count: formatNumber(summary.bannedCount, locale),
        })}
        active={stateMatches(AccountStateFilter.BANNED)}
        onClick={() => toggleState(AccountStateFilter.BANNED)}
      />
      <QuickChip
        label={t("widget.kpi.verified")}
        active={stateMatches(AccountStateFilter.VERIFIED)}
        onClick={() => toggleState(AccountStateFilter.VERIFIED)}
      />
      <QuickChip
        label={t("widget.kpi.active")}
        active={lastActive === LastActiveFilter.MONTH}
        onClick={toggleActive}
      />
    </Div>
  );

  const newUser = {
    label: t("widget.actions.newUser"),
    onClick: (): void =>
      void import("../create/definition").then(({ default: create }) =>
        push(create.POST),
      ),
  };
  return (
    <CollectionButtons
      allowed={Boolean(data)}
      main={
        companyId
          ? {
              label: t("widget.actions.teamAccess"),
              onClick: () =>
                openRelated(
                  () =>
                    import("@/companies/[companyId]/members/list/definition").then(
                      ({ default: members }) => members.GET,
                    ),
                  { urlPathParams: { companyId } },
                ),
            }
          : newUser
      }
      more={[
        ...(companyId ? [newUser] : []),
        {
          label: t("widget.actions.stats"),
          onClick: () => {
            const values = form.getValues();
            openRelated(
              () =>
                import("../stats/definition").then(
                  ({ default: stats }) => stats.GET,
                ),
              {
                data: {
                  audience: effectiveUserAudience(values),
                  channel: values.channel || undefined,
                  channelType: values.channelType,
                  refCode: values.refCode || undefined,
                  payer: values.payer,
                  plan: values.plan,
                  accountState: values.accountState,
                },
              },
            );
          },
        },
        {
          label: t("widget.actions.refresh"),
          onClick: () => void endpointMutations?.read?.refetch?.(),
        },
        {
          label: t("widget.actions.exportMatches"),
          onClick: () => setExportOpen(true),
        },
      ]}
      rowActions={({ id }) =>
        typeof id === "string" && matchingSearch
          ? [
              {
                id: "purchases",
                label: accountT("id.widget.relatedPayments"),
                placement: "button",
                showOnPhone: true,
                run: () =>
                  openRelated(
                    () =>
                      import("../view/definition").then(
                        ({ default: view }) => view.GET,
                      ),
                    { data: { userId: id, tab: "billing" } },
                  ),
              },
            ]
          : []
      }
      header={controls}
      footer={
        data && (
          <Div className="flex flex-wrap items-end gap-2">
            <NumberFieldWidget
              fieldName="limit"
              field={definition.GET.fields.children.limit}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onSubmit}
            >
              {panelTranslation.scopedT(locale).t("applyFilters")}
            </Button>
          </Div>
        )
      }
      rowTitle={({ id }) => {
        const row = typeof id === "string" ? rows.get(id) : undefined;
        return row ? displayName(row) : undefined;
      }}
      renderCell={(...[column, , { id }]) => {
        const row = typeof id === "string" ? rows.get(id) : undefined;
        if (!row) {
          return undefined;
        }
        switch (column) {
          case "createdAt":
            return formatDay(row.createdAt, locale);
          case "lastActiveAt":
            return row.lastActiveAt
              ? formatRelativeDate(row.lastActiveAt, locale)
              : t("widget.never");
          case "creditBalance":
            return t("widget.creditAmount", {
              count: formatNumber(row.creditBalance, locale),
            });
          case "creditsSpent":
            return (
              <>
                <Span>{formatNumber(row.creditsSpent, locale)}</Span>
                <Span className="block text-xs text-muted-foreground">
                  {t("widget.spent30d", {
                    count: formatNumber(row.creditsSpent30d, locale),
                  })}
                </Span>
              </>
            );
          case "totalPaidUsd":
            return formatUsd(row.totalPaidUsd, locale);
          case "plan":
            return (
              <>
                <Span>{planLabel(row, t, locale)}</Span>
                <UserFlags row={row} t={t} locale={locale} />
              </>
            );
          case "source":
            return sourceText(row, t, locale) || t("widget.notTracked");
          default:
            return undefined;
        }
      }}
    >
      {children}
      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{t("widget.actions.exportMatches")}</DialogTitle>
          </DialogHeader>
          <SenseTableOptions
            locale={locale}
            columns={exportColumns}
            visibleColumns={visibleExportColumns}
            query={exportQuery}
            result={{
              total: data?.summary.totalCount ?? 0,
              rows: [],
              ...scopedExport,
            }}
            onChange={(change) => {
              const next = { ...exportQuery, ...change, export: change.export };
              setExportQuery(next);
              if (change.export === true) {
                void exportMatches({ ...next, columns: selectedExportColumns });
              } else {
                setExportResult(undefined);
                setExportError(false);
              }
            }}
            capabilities={{ sort: false }}
            isLoading={exporting}
            exportError={exportError}
            exportFilename={`${USERS_LIST_ALIAS}.csv`}
            exportScope={data?.collectionScope}
            t={tableT}
          />
        </DialogContent>
      </Dialog>
    </CollectionButtons>
  );
}

/** The result widget also supplies the existing account picker. */
export function UsersListWidget(): React.JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const platform = useWidgetPlatform();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive();
  const onPick = usePickerCallback<UserListRow>();
  const openRelated = useRelatedEntityNavigation();
  if (responseOnly && (isCliPlatform(platform) || platform === Platform.MCP)) {
    return <Pre>{data ? renderText(data, t, locale) : ""}</Pre>;
  }

  return (
    <>
      {interactive && onPick && (
        <TextFieldWidget
          fieldName="search"
          field={definition.GET.fields.children.search}
        />
      )}
      <CollectionResult
        title={t("get.titleShort")}
        description={t("widget.directoryHint")}
        empty={t("widget.empty.filtered")}
        emptyHint={t("widget.empty.filteredHint")}
        rows={(data?.users ?? []).map((row) => {
          const badges = <UserFlags row={row} t={t} locale={locale} />;
          return {
            id: row.id,
            title: displayName(row),
            facts: [
              row.email,
              formatDay(row.createdAt, locale),
              planLabel(row, t, locale),
            ],
            meta: t("widget.creditAmount", {
              count: formatNumber(row.creditBalance, locale),
            }),
            badges,
            onClick: interactive
              ? () => {
                  if (onPick) {
                    onPick(row);
                    return;
                  }
                  openRelated(
                    () =>
                      import("../user/[id]/definition").then(
                        ({ default: record }) => record.GET,
                      ),
                    {
                      urlPathParams: { id: row.id },
                    },
                  );
                }
              : undefined,
          };
        })}
      />
    </>
  );
}
