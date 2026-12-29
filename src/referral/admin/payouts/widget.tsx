"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  formatCurrency,
  formatDate,
} from "next-vibe/core/i18n/core/localization-utils";
import { isAgentPlatform, isCliPlatform } from "next-vibe/platforms/platforms";
import { Alert } from "next-vibe/ui/components/alert";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { MoreHorizontal } from "next-vibe/ui/components/icons/MoreHorizontal";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import {
  RecordFormView,
  RecordSheet,
  RecordSheetTitle,
} from "next-vibe/unified-ui/templates/record/form-view";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, type ReactNode, useMemo, useState } from "react";

import {
  PayoutCurrency,
  PayoutStatus,
  type PayoutStatusValue,
} from "../../enum";
import type { ReferralT } from "../../i18n";
import {
  type adminPayoutActions,
  canDocumentReferralPayout,
  getAdminPayoutActions,
} from "../../payout-actions";
import payoutDetail from "./[requestId]/definition";
import definitions from "./definition";
import type { Payout } from "./shared";

const statusVariants: Record<typeof PayoutStatusValue, StatusPillVariant> = {
  [PayoutStatus.PENDING]: "info",
  [PayoutStatus.APPROVED]: "info",
  [PayoutStatus.REJECTED]: "danger",
  [PayoutStatus.PROCESSING]: "info",
  [PayoutStatus.COMPLETED]: "success",
  [PayoutStatus.FAILED]: "danger",
};

const actionLabels = {
  approve: "admin.payouts.widget.approve",
  reject: "admin.payouts.widget.reject",
  complete: "admin.payouts.widget.complete",
} as const;

const actionTitles = {
  approve: "admin.payouts.widget.confirmApprove",
  reject: "admin.payouts.widget.confirmReject",
  complete: "admin.payouts.widget.confirmComplete",
} as const;

const actionDescriptions = {
  approve: "admin.payouts.widget.approveDetail",
  reject: "admin.payouts.widget.rejectDetail",
  complete: "admin.payouts.widget.completeDetail",
} as const;

function isOpenStatus(status: typeof PayoutStatusValue): boolean {
  return (
    status === PayoutStatus.PENDING ||
    status === PayoutStatus.APPROVED ||
    status === PayoutStatus.PROCESSING
  );
}

function nextStepKey(
  item: Payout,
):
  | "admin.payouts.widget.nextStep.failed"
  | "admin.payouts.widget.nextStep.processing"
  | "admin.payouts.widget.nextStep.credits"
  | null {
  if (item.status === PayoutStatus.FAILED) {
    return "admin.payouts.widget.nextStep.failed";
  }
  if (item.status === PayoutStatus.PROCESSING) {
    return "admin.payouts.widget.nextStep.processing";
  }
  if (
    item.currency === PayoutCurrency.CREDITS &&
    item.status === PayoutStatus.PENDING
  ) {
    return "admin.payouts.widget.nextStep.credits";
  }
  return null;
}

function formatPayoutValue(
  item: Payout,
  locale: CountryLanguage,
  t: ReferralT,
): string {
  return t("admin.payouts.widget.amount", {
    credits: item.amountCents.toLocaleString(locale.split("-")[0]),
    value: formatCurrency(item.amountCents / 100, "USD", locale),
  });
}

/** First 6 and last 4 characters: enough to match a wallet or reference by eye. */
function maskValue(value: string): string {
  return value.length > 14 ? `${value.slice(0, 6)}…${value.slice(-4)}` : value;
}

function CopyValue({
  value,
  label,
  copyLabel,
  copiedLabel,
}: {
  value: string;
  label: string;
  copyLabel: string;
  copiedLabel: string;
}): JSX.Element {
  const [copied, setCopied] = useState(false);
  const platform = useWidgetPlatform();
  const logger = useWidgetLogger();
  if (isCliPlatform(platform) || isAgentPlatform(platform)) {
    return (
      <Span className="font-mono text-xs">
        {label}: {value}
      </Span>
    );
  }
  return (
    <Div className="flex min-w-0 flex-col gap-0.5">
      <Span className="text-xs text-muted-foreground">{label}</Span>
      <Div className="flex min-w-0 items-center gap-1">
        <Span className="font-mono text-xs" title={value}>
          {maskValue(value)}
        </Span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7 text-muted-foreground"
          aria-label={`${copyLabel}: ${label}`}
          title={copied ? copiedLabel : copyLabel}
          onClick={(event) => {
            event.stopPropagation();
            void copyToClipboard(value, logger).then((ok) => {
              setCopied(ok);
              if (ok) {
                setTimeout(() => setCopied(false), 1500);
              }
              return ok;
            });
          }}
        >
          {copied ? (
            <Check className="size-3.5 text-success" />
          ) : (
            <Copy className="size-3.5" />
          )}
        </Button>
      </Div>
    </Div>
  );
}

type PayoutFlag = "over" | "duplicate" | null;

function flagOf(item: Payout): PayoutFlag {
  if (isOpenStatus(item.status) && item.partner.freeCents < 0) {
    return "over";
  }
  if (item.duplicateCount > 0 && isOpenStatus(item.status)) {
    return "duplicate";
  }
  return null;
}

function PayoutStatusPill({
  status,
}: {
  status: Payout["status"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.GET>();
  return <StatusPill status={t(status)} variant={statusVariants[status]} />;
}

function PayoutFlagLine({ item }: { item: Payout }): JSX.Element | null {
  const t = useWidgetTranslation<typeof definitions.GET>();
  const flag = flagOf(item);
  if (!flag) {
    return null;
  }
  return (
    <Span className="inline-flex items-center gap-1 text-xs font-medium text-destructive">
      <AlertTriangle className="size-3.5 shrink-0" />
      {flag === "over"
        ? t("admin.payouts.widget.flagOver")
        : t("admin.payouts.widget.flagDuplicate", {
            count: item.duplicateCount,
          })}
    </Span>
  );
}

export function PayoutCollectionControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.GET>();
  const form = useWidgetForm<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const navigate = useRelatedEntityNavigation();
  const read = useWidgetEndpointMutations()?.read;
  const userId = form?.watch("userId");
  const rows = new Map(data?.items.map((item) => [item.id, item]));

  return (
    <CollectionButtons
      allowed
      main={{
        label: t("admin.payouts.manual.submit"),
        onClick: () =>
          navigate(
            async () => (await import("./manual/definition")).default.POST,
            {
              data: userId ? { userId } : undefined,
              renderInModal: true,
            },
          ),
      }}
      toolbarLeading={
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={read?.isFetching}
          onClick={() => {
            void read?.refetch();
          }}
        >
          {t("admin.payouts.widget.refresh")}
        </Button>
      }
      rowTitle={({ id }) => {
        const item = typeof id === "string" ? rows.get(id) : undefined;
        return item?.partnerName ?? item?.userEmail;
      }}
      renderCell={(...[column, , row]) => {
        const item = typeof row.id === "string" ? rows.get(row.id) : undefined;
        if (!item) {
          return undefined;
        }
        switch (column) {
          case "status":
            return (
              <Div className="flex flex-col items-start gap-1">
                <PayoutStatusPill status={item.status} />
                <PayoutFlagLine item={item} />
              </Div>
            );
          case "amountCents":
            return (
              <Span className="tabular-nums whitespace-nowrap">
                {formatMoney(item.amountCents / 100, "USD", locale)}
              </Span>
            );
          default:
            return undefined;
        }
      }}
    >
      {children}
    </CollectionButtons>
  );
}

function payoutStatusBadge(status: Payout["status"]): JSX.Element {
  return <PayoutStatusPill status={status} />;
}

export function AdminPayoutsContainer(): JSX.Element {
  const data = useWidgetValue<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const navigate = useRelatedEntityNavigation();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const platform = useWidgetPlatform();
  const showEvidence = isCliPlatform(platform) || isAgentPlatform(platform);
  return (
    <CollectionResult
      title={t("admin.payouts.get.title")}
      description={t("admin.payouts.widget.subtitle")}
      empty={t("admin.payouts.widget.emptyAll")}
      emptyHint={t("admin.payouts.widget.emptyAllHint")}
      rows={(data?.items ?? []).map((item) => ({
        id: item.id,
        title: item.partnerName ?? item.userEmail,
        facts: [
          item.partnerName ? item.userEmail : undefined,
          t(item.currency),
          formatDocDate(item.createdAt, locale),
          formatMoney(item.amountCents / 100, "USD", locale),
        ],
        badges: payoutStatusBadge(item.status),
        meta: showEvidence
          ? [
              item.walletAddress,
              item.externalReference,
              item.adminNotes,
              item.rejectionReason,
              item.id,
            ]
              .filter(Boolean)
              .join(" · ")
          : undefined,
        onClick:
          interactive && !responseOnly
            ? () =>
                navigate(() => Promise.resolve(payoutDetail.GET), {
                  urlPathParams: { requestId: item.id },
                })
            : undefined,
      }))}
    />
  );
}

function PayoutActions({ item }: { item: Payout }): JSX.Element {
  const t = useWidgetTranslation<typeof payoutDetail.GET>();
  const navigate = useRelatedEntityNavigation();
  function openAction(action: (typeof adminPayoutActions)[number]): void {
    navigate(() => Promise.resolve(definitions.POST), {
      data: { requestId: item.id, action },
      renderInModal: true,
      popNavigationOnSuccess: 1,
    });
  }

  function openPartner(): void {
    navigate(
      () =>
        import("@/users/view/definition").then((module) => module.default.GET),
      {
        data: { userId: item.userId },
      },
    );
  }

  function openCodeReport(code: string): void {
    navigate(
      () => import("../code/definition").then((module) => module.default.GET),
      {
        data: { code },
      },
    );
  }

  function prepareBill(): void {
    navigate(
      async () =>
        (await import("@/finance/supplier-evidence/definition")).default.POST,
      {
        data: {
          operation: "referral",
          externalReference: item.id,
          dryRun: true,
        },
      },
    );
  }

  const actions = getAdminPayoutActions(item);
  const primary = actions.find((action) => action !== "reject");
  const canReject = actions.includes("reject");
  const overCommitted = isOpenStatus(item.status) && item.partner.freeCents < 0;
  return (
    <Div className="flex items-center justify-end gap-1">
      {primary && (
        <Button
          type="button"
          size="sm"
          variant={overCommitted ? "outline" : "default"}
          className="h-8"
          aria-label={t("admin.payouts.widget.actionFor", {
            action: t(actionLabels[primary]),
            email: item.userEmail,
          })}
          onClick={() => openAction(primary)}
        >
          {primary === "approve" && overCommitted
            ? t("admin.payouts.widget.approveOverBalance")
            : t(actionLabels[primary])}
        </Button>
      )}
      {!primary && canReject && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8"
          aria-label={t("admin.payouts.widget.actionFor", {
            action: t(actionLabels.reject),
            email: item.userEmail,
          })}
          onClick={() => openAction("reject")}
        >
          {t(actionLabels.reject)}
        </Button>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground"
            aria-label={t("admin.payouts.widget.moreFor", {
              email: item.userEmail,
            })}
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48" stopPropagation>
          <DropdownMenuItem onSelect={() => openPartner()}>
            {t("admin.payouts.widget.openPartner")}
          </DropdownMenuItem>
          {item.partnerCodes[0] && (
            <DropdownMenuItem
              onSelect={() => openCodeReport(item.partnerCodes[0] ?? "")}
            >
              {t("admin.payouts.widget.codeReport")}
            </DropdownMenuItem>
          )}
          {canDocumentReferralPayout(item) && (
            <DropdownMenuItem onSelect={() => prepareBill()}>
              {t("admin.payouts.widget.prepareBill")}
            </DropdownMenuItem>
          )}
          {primary && canReject && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onSelect={() => openAction("reject")}
              >
                {t("admin.payouts.widget.rejectEllipsis")}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </Div>
  );
}

function PayoutEvidence({ item }: { item: Payout }): JSX.Element {
  const t = useWidgetTranslation<typeof payoutDetail.GET>();
  const locale = useWidgetLocale();
  const money = (cents: number): string =>
    formatMoney(cents / 100, "USD", locale);
  const nextStep = nextStepKey(item);
  const overCommitted = isOpenStatus(item.status) && item.partner.freeCents < 0;
  return (
    <Div className="flex min-w-0 flex-col gap-3 text-sm">
      {overCommitted && (
        <Span className="font-medium text-destructive">
          {item.partner.openCount > 1
            ? t("admin.payouts.widget.overBalance", {
                count: item.partner.openCount,
                open: money(item.partner.openCents),
                available: money(item.partner.availableCents),
              })
            : t("admin.payouts.widget.overBalanceSingle", {
                amount: money(item.amountCents),
                available: money(item.partner.availableCents),
              })}
        </Span>
      )}
      {item.duplicateCount > 0 && isOpenStatus(item.status) && (
        <Span className="font-medium text-destructive">
          {t("admin.payouts.widget.possibleDuplicate", {
            count: item.duplicateCount,
          })}
        </Span>
      )}
      {nextStep && <Span className="text-muted-foreground">{t(nextStep)}</Span>}
      <DetailGrid columns={3}>
        <DetailField
          label={t("admin.payouts.widget.freeLabel")}
          value={
            <Span
              className={
                item.partner.freeCents < 0
                  ? "tabular-nums text-destructive"
                  : "tabular-nums"
              }
            >
              {money(item.partner.freeCents)}
            </Span>
          }
        />
        <DetailField
          label={t("admin.payouts.widget.earnedLabel")}
          value={t("admin.payouts.widget.earnedValue", {
            confirmed: money(item.partner.confirmedCents),
            pending: money(item.partner.pendingCents),
          })}
        />
        <DetailField
          label={t("admin.payouts.widget.paidLabel")}
          value={money(item.partner.paidOutCents)}
        />
        <DetailField
          label={t("admin.payouts.widget.codesLabel")}
          value={
            item.partnerCodes.length > 0
              ? t("admin.payouts.widget.codesValue", {
                  codes: item.partnerCodes.join(", "),
                  referred: item.partner.referredUsers,
                })
              : t("admin.payouts.widget.partnerNoCodes", {
                  referred: item.partner.referredUsers,
                })
          }
        />
        <DetailField
          label={t("admin.payouts.widget.valueLabel")}
          value={formatPayoutValue(item, locale, t)}
        />
        {item.processedAt && (
          <DetailField
            label={t("admin.payouts.widget.updatedLabel")}
            value={formatDate(new Date(item.processedAt), locale, "PP p")}
          />
        )}
        {item.rejectionReason && (
          <DetailField
            label={t("admin.payouts.fields.rejectionReason.label")}
            value={item.rejectionReason}
          />
        )}
        {item.adminNotes && (
          <DetailField
            label={t("admin.payouts.fields.adminNotes.label")}
            value={item.adminNotes}
          />
        )}
        {item.walletAddress && (
          <CopyValue
            value={item.walletAddress}
            label={t("payout.fields.walletAddress.label")}
            copyLabel={t("admin.payouts.widget.copy")}
            copiedLabel={t("admin.payouts.widget.copied")}
          />
        )}
        {item.externalReference && (
          <CopyValue
            value={item.externalReference}
            label={t("admin.payouts.manual.reference")}
            copyLabel={t("admin.payouts.widget.copy")}
            copiedLabel={t("admin.payouts.widget.copied")}
          />
        )}
        <CopyValue
          value={item.id}
          label={t("admin.payouts.widget.reference")}
          copyLabel={t("admin.payouts.widget.copy")}
          copiedLabel={t("admin.payouts.widget.copied")}
        />
      </DetailGrid>
    </Div>
  );
}

export function PayoutDetailWidget(): JSX.Element {
  const item = useWidgetValue<typeof payoutDetail.GET>()?.payout;
  const t = useWidgetTranslation<typeof payoutDetail.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();

  if (!item) {
    return <FormAlertWidget field={{}} />;
  }

  return (
    <RecordFormView
      locale={locale}
      title={item.partnerName ?? item.userEmail}
      buttons={
        interactive && !responseOnly ? <PayoutActions item={item} /> : undefined
      }
    >
      <RecordSheet>
        <RecordSheetTitle
          title={item.partnerName ?? item.userEmail}
          subtitle={item.partnerName ? item.userEmail : undefined}
          badges={<PayoutStatusPill status={item.status} />}
        />
        <DetailGrid columns={2}>
          <DetailField
            label={t("admin.payouts.widget.col.method")}
            value={t(item.currency)}
          />
          <DetailField
            label={t("admin.payouts.widget.col.requested")}
            value={formatDate(new Date(item.createdAt), locale, "PP p")}
          />
        </DetailGrid>
        <PayoutEvidence item={item} />
      </RecordSheet>
    </RecordFormView>
  );
}

export function PayoutActionContainer({
  field: { children },
}: {
  field: typeof definitions.POST.fields;
}): JSX.Element {
  const form = useWidgetForm<typeof definitions.POST>();
  const value = useWidgetValue<typeof definitions.POST>();
  const t = useWidgetTranslation<typeof definitions.POST>();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const responseOnly = useWidgetResponseOnly();
  const requestId = form?.watch("requestId");
  const action = form?.watch("action");
  const lookup = children.requestId.schema.safeParse(requestId);
  const lookupId = lookup.success ? lookup.data : undefined;
  const definitionsRead = useMemo(() => ({ GET: definitions.GET }), []);
  const options = useMemo(
    () => ({
      read: {
        initialState: {
          requestId: lookupId,
          userId: undefined,
          page: 1,
          limit: 1,
        },
        queryOptions: {
          enabled: Boolean(lookupId) && !responseOnly,
          refetchOnWindowFocus: false,
        },
      },
    }),
    [lookupId, responseOnly],
  );
  const { read } = useEndpoint(definitionsRead, options, logger, user);
  const payout = read.response?.success
    ? read.data?.items.find((item) => item.id === lookupId)
    : undefined;
  const allowedActions = payout ? getAdminPayoutActions(payout) : [];
  const allowed =
    !value?.success &&
    !read.isFetching &&
    (action ? allowedActions.includes(action) : false);

  const { pop, canGoBack } = useWidgetNavigation();
  const headerTitle =
    payout && action && allowedActions.includes(action)
      ? t(actionTitles[action])
      : t("admin.payouts.post.title");

  return (
    <WidgetShell className="gap-4">
      {!responseOnly && (
        <>
          <WidgetHeader
            title={headerTitle}
            backButton={<NavigateButtonWidget field={children.backButton} />}
          />
          {!payout && (
            <Div
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                }
              }}
            >
              <TextFieldWidget
                fieldName="requestId"
                field={children.requestId}
              />
            </Div>
          )}
          {lookupId && read.isFetching && (
            <LoadingBlock message={t("admin.payouts.widget.loading")} />
          )}
          {lookupId && !read.isFetching && !payout && (
            <EmptyBlock
              title={t("admin.payouts.widget.lookupFailed")}
              message={read.error?.message ?? t("payout.errors.notFound")}
              action={{
                label: t("admin.payouts.widget.refresh"),
                onClick: () => {
                  void read.refetch();
                },
              }}
            />
          )}
          {payout && (
            <DetailGrid columns={2}>
              <DetailField
                label={t("admin.payouts.widget.col.partner")}
                value={payout.partnerName ?? payout.userEmail}
              />
              <DetailField
                label={t("admin.payouts.widget.state")}
                value={
                  <StatusPill
                    status={t(payout.status)}
                    variant={statusVariants[payout.status]}
                  />
                }
              />
              <DetailField
                label={t("admin.payouts.widget.valueLabel")}
                value={formatPayoutValue(payout, locale, t)}
              />
              <DetailField
                label={t("admin.payouts.widget.destinationLabel")}
                value={t(payout.currency)}
              />
              {payout.walletAddress && (
                <DetailField
                  className="@sm:col-span-2"
                  label={t("payout.fields.walletAddress.label")}
                  value={payout.walletAddress}
                  mono
                  copyable
                  copyLabel={t("admin.payouts.widget.copy")}
                />
              )}
            </DetailGrid>
          )}
          {!value?.success &&
            payout &&
            allowedActions.length > 0 &&
            (allowedActions.length > 1 ||
              !action ||
              !allowedActions.includes(action)) && (
              <SelectFieldWidget
                fieldName="action"
                field={{
                  ...children.action,
                  options: children.action.options.filter((option) =>
                    allowedActions.includes(option.value),
                  ),
                }}
              />
            )}
          {!value?.success &&
            payout &&
            (!allowedActions.length ||
              (action ? !allowedActions.includes(action) : false)) && (
              <Span className="text-sm text-muted-foreground">
                {t("payout.errors.invalidStatus")}
              </Span>
            )}
          {allowed && action && (
            <>
              <Span className="text-sm text-muted-foreground">
                {t(actionDescriptions[action])}
              </Span>
              {action === "reject" ? (
                <TextFieldWidget
                  fieldName="rejectionReason"
                  field={children.rejectionReason}
                />
              ) : (
                <TextFieldWidget
                  fieldName="adminNotes"
                  field={children.adminNotes}
                />
              )}
              <Div className="flex flex-wrap items-center justify-end gap-2">
                {canGoBack && (
                  <Button type="button" variant="ghost" onClick={() => pop()}>
                    {t("admin.payouts.widget.cancel")}
                  </Button>
                )}
                <SubmitButtonWidget<typeof definitions.POST>
                  field={children.submitButton}
                  label={action ? t(actionTitles[action]) : undefined}
                  variant={action === "reject" ? "destructive" : "default"}
                />
              </Div>
            </>
          )}
        </>
      )}
      <FormAlertWidget field={{}} />
      {value?.message && <Alert variant="success">{value.message}</Alert>}
    </WidgetShell>
  );
}
