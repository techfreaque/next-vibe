/**
 * Custom Widget for Email Messages List
 */

"use client";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatSimpleDate } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { GitBranch } from "next-vibe/ui/components/icons/GitBranch";
import { Mail } from "next-vibe/ui/components/icons/Mail";
import { MessageCircle } from "next-vibe/ui/components/icons/MessageCircle";
import { RefreshCw } from "next-vibe/ui/components/icons/RefreshCw";
import { Send } from "next-vibe/ui/components/icons/Send";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { canRetryRecordRead } from "next-vibe/unified-ui/_shared/admin-record-context";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useDirectoryHistory } from "next-vibe/unified-ui/hooks/use-directory-history";
import { useCollectionPage } from "next-vibe/unified-ui/templates/collection";
import { CollectionWorkspace } from "next-vibe/unified-ui/templates/collection/workspace";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import React, { useCallback, useMemo } from "react";

import { scopedTranslation as messagesScopedTranslation } from "@/messenger/messages/i18n";

import type { MessengerChannelFilterValue } from "../../accounts/enum";
import {
  MessageChannel,
  MessengerChannelFilter,
  MessengerChannelFilterOptions,
} from "../../accounts/enum";
import type { MessageStatusFilterValue, MessageTypeFilterValue } from "../enum";
import {
  MessageStatus,
  MessageStatusFilter,
  MessageTypeFilter,
  MessageTypeFilterOptions,
} from "../enum";
import { MESSENGER_MESSAGES_ALIAS } from "./constants";
import type definition from "./definition";
import type { EmailsListResponseOutput } from "./definition";

type EmailItem = NonNullable<EmailsListResponseOutput["emails"]>[number];

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

type PillVariant = "default" | "success" | "warning" | "danger" | "info";

const STATUS_VARIANT: Record<string, PillVariant> = {
  [MessageStatus.SENT]: "success",
  [MessageStatus.DELIVERED]: "success",
  [MessageStatus.FAILED]: "danger",
  [MessageStatus.PENDING]: "warning",
  [MessageStatus.BOUNCED]: "warning",
  [MessageStatus.OPENED]: "info",
  [MessageStatus.CLICKED]: "info",
};

const STATUS_TABS = [
  {
    label: "widget.tabs.all",
    value: MessageStatusFilter.ANY,
  },
  {
    label: "widget.tabs.sent",
    value: MessageStatusFilter.SENT,
  },
  {
    label: "widget.tabs.delivered",
    value: MessageStatusFilter.DELIVERED,
  },
  {
    label: "widget.tabs.opened",
    value: MessageStatusFilter.OPENED,
  },
  {
    label: "widget.tabs.failed",
    value: MessageStatusFilter.FAILED,
  },
  {
    label: "widget.tabs.bounced",
    value: MessageStatusFilter.BOUNCED,
  },
] as const;

const CHANNEL_ICON: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  [MessageChannel.EMAIL]: Mail,
  [MessageChannel.SMS]: Send,
  [MessageChannel.WHATSAPP]: MessageCircle,
  [MessageChannel.TELEGRAM]: MessageCircle,
};

function ChannelAvatar({ channel }: { channel: string }): React.JSX.Element {
  const Icon = CHANNEL_ICON[channel] ?? Mail;
  return (
    <Div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
      <Icon className="h-4 w-4 text-primary" />
    </Div>
  );
}

export function EmailsListContainer({
  field,
}: CustomWidgetProps): React.JSX.Element {
  const { endpointMutations } = useWidgetContext();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const value = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const collectionPage = useCollectionPage();
  const messagesT = messagesScopedTranslation.scopedT(locale).t;
  const { push: navigate, pop } = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const saveDirectoryHistory = useDirectoryHistory(
    MESSENGER_MESSAGES_ALIAS,
    form.getValues,
  );

  const onPick = usePickerCallback<EmailItem>();
  const isPickerMode = !!onPick;
  const showControls = interactive && !responseOnly && !isPickerMode;

  const activeStatus: typeof MessageStatusFilterValue =
    form.watch("filters.status") ?? MessageStatusFilter.ANY;

  const emails = useMemo(() => value?.emails ?? [], [value?.emails]);
  const pagination = value?.pagination;
  const isLoading = value === null || value === undefined;

  const handleView = useCallback(
    (email: EmailItem): void => {
      if (isPickerMode && onPick) {
        onPick(email);
        pop();
        return;
      }
      void (async (): Promise<void> => {
        const msgDef = await import("../[id]/definition");
        saveDirectoryHistory();
        navigate(msgDef.default.GET, {
          urlPathParams: { id: email.emailCore.id },
        });
      })();
    },
    [isPickerMode, onPick, pop, navigate, saveDirectoryHistory],
  );

  const handleRefresh = useCallback((): void => {
    void endpointMutations?.read?.refetch?.();
  }, [endpointMutations]);

  const handleStats = useCallback((): void => {
    void (async (): Promise<void> => {
      const statsDef = await import("../stats/definition");
      navigate(statsDef.default.GET);
    })();
  }, [navigate]);

  const handleGraphs = useCallback((): void => {
    void (async (): Promise<void> => {
      const graphsDef = await import("next-vibe/dataflow/graphs/definition");
      navigate(graphsDef.default.GET, {
        data: { search: "messenger" },
      });
    })();
  }, [navigate]);

  const handleStatusTab = useCallback(
    (
      status: (typeof MessageStatusFilter)[keyof typeof MessageStatusFilter],
    ): void => {
      form.setValue("filters.status", status, { shouldDirty: true });
      form.setValue("displayOptions.page", 1, { shouldDirty: true });
    },
    [form],
  );

  const handlePageChange = useCallback(
    (newPage: number): void => {
      form.setValue("displayOptions.page", newPage, { shouldDirty: true });
    },
    [form],
  );

  const handleTypeFilter = useCallback(
    (typeVal: typeof MessageTypeFilterValue): void => {
      form.setValue("filters.type", typeVal, { shouldDirty: true });
      form.setValue("displayOptions.page", 1, { shouldDirty: true });
    },
    [form],
  );

  const handleChannelFilter = useCallback(
    (channelVal: typeof MessengerChannelFilterValue): void => {
      form.setValue("filters.channel", channelVal, { shouldDirty: true });
      form.setValue("displayOptions.page", 1, { shouldDirty: true });
    },
    [form],
  );

  const activeChannel: typeof MessengerChannelFilterValue =
    form.watch("filters.channel") ?? MessengerChannelFilter.ANY;

  const activeType: typeof MessageTypeFilterValue =
    form.watch("filters.type") ?? MessageTypeFilter.ANY;

  const search = form.watch("filters.search") ?? "";
  const searchId = React.useId();
  const updateSearch = (searchText: string): void => {
    form.setValue("displayOptions.page", 1, { shouldDirty: true });
    form.setValue("filters.search", searchText, { shouldDirty: true });
  };

  const currentPage = pagination?.page ?? 1;
  const totalPages = pagination?.totalPages ?? 1;
  const total = pagination?.total ?? 0;

  const headerActions = showControls ? (
    <Div className="flex flex-wrap items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleStats}
        className="gap-1"
      >
        {t("widget.stats")}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleGraphs}
        aria-label={t("widget.graphs")}
        className="gap-1"
      >
        <GitBranch className="h-4 w-4" />
        <Span className="hidden @sm:inline">{t("widget.graphs")}</Span>
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleRefresh}
        aria-label={t("widget.refresh")}
      >
        <RefreshCw className="h-4 w-4" />
      </Button>
    </Div>
  ) : undefined;

  const filters = (
    <Div className="flex min-w-0 flex-col gap-2">
      {/* Status filter tabs - scrollable */}
      <Div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
        {STATUS_TABS.map((tab) => {
          const isActive = activeStatus === tab.value;
          return (
            <Button
              key={tab.value}
              type="button"
              variant="ghost"
              size="sm"
              aria-pressed={isActive}
              onClick={() => handleStatusTab(tab.value)}
              className={cn(
                "flex-shrink-0 inline-flex items-center gap-1 px-3 py-1 h-7 rounded-full text-xs font-medium transition-colors border",
                isActive
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-transparent text-muted-foreground border-border hover:bg-accent",
              )}
            >
              {t(tab.label)}
            </Button>
          );
        })}
      </Div>

      <SectionGroup title={t("filters.title")} collapsible defaultOpen={false}>
        <Div className="flex min-w-0 flex-col gap-2">
          {/* Type filter chips - scrollable */}
          <Div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
            {MessageTypeFilterOptions.map((tab) => {
              const isActive = activeType === tab.value;
              return (
                <Button
                  key={tab.value}
                  type="button"
                  variant="ghost"
                  aria-pressed={isActive}
                  size="sm"
                  onClick={() => handleTypeFilter(tab.value)}
                  className={cn(
                    "flex-shrink-0 inline-flex items-center px-2.5 py-1 h-7 rounded-full text-xs font-medium border transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-transparent text-muted-foreground border-border hover:bg-accent",
                  )}
                >
                  {messagesT(tab.label)}
                </Button>
              );
            })}
          </Div>

          {/* Channel filter chips - scrollable */}
          <Div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
            {MessengerChannelFilterOptions.map((tab) => {
              const isActive = activeChannel === tab.value;
              return (
                <Button
                  key={tab.value}
                  type="button"
                  variant="ghost"
                  aria-pressed={isActive}
                  size="sm"
                  onClick={() => handleChannelFilter(tab.value)}
                  className={cn(
                    "flex-shrink-0 inline-flex items-center px-2.5 py-1 h-7 rounded-full text-xs font-medium border transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-transparent text-muted-foreground border-border hover:bg-accent",
                  )}
                >
                  {t(tab.label)}
                </Button>
              );
            })}
          </Div>

          <Div className="grid gap-2 @sm:grid-cols-2">
            <SelectFieldWidget
              fieldName="displayOptions.sortBy"
              field={field.children.displayOptions.children.sortBy}
            />
            <SelectFieldWidget
              fieldName="displayOptions.sortOrder"
              field={field.children.displayOptions.children.sortOrder}
            />
          </Div>
        </Div>
      </SectionGroup>
    </Div>
  );
  const filtered =
    Boolean(search.trim()) ||
    activeStatus !== MessageStatusFilter.ANY ||
    activeChannel !== MessengerChannelFilter.ANY ||
    activeType !== MessageTypeFilter.ANY;
  const title = `${t("title")}${total > 0 ? ` (${total.toLocaleString(stableIntlLocale(locale))})` : ""}`;

  if (collectionPage && showControls) {
    const columns = [
      { id: "subject", label: t("response.emails.item.subject") },
      { id: "recipient", label: t("response.emails.item.recipientEmail") },
      { id: "status", label: t("response.emails.item.status") },
      { id: "channel", label: t("response.emails.item.channel") },
      { id: "type", label: t("response.emails.item.type") },
    ];
    return (
      <CollectionWorkspace
        viewId={MESSENGER_MESSAGES_ALIAS}
        scopeKey={JSON.stringify([activeStatus, activeChannel, activeType])}
        locale={locale}
        question={title}
        summary=""
        scope={[]}
        views={[]}
        buttons={headerActions}
        filters={filters}
        columns={columns}
        identityColumn="subject"
        capabilities={{ sort: false, columns: false, export: false }}
        rows={emails.map((email) => {
          const { id, subject, status, channel } = email.emailCore;
          const { recipientEmail, recipientName } =
            email.emailParties.recipient;
          const { type } = email.emailMetadata;
          const { sentAt } = email.emailEngagement;
          const sentDate = sentAt ? formatSimpleDate(sentAt, locale) : null;
          const cells = {
            subject,
            recipient: recipientName ?? recipientEmail,
            status: messagesT(status),
            channel: t(channel ?? MessageChannel.EMAIL),
            type: type ? messagesT(type) : null,
          };
          const { retryCount } = email.technicalDetails;
          const { openedAt, clickedAt } = email.emailEngagement;
          const statusBadge = (
            <StatusPill
              status={cells.status}
              variant={STATUS_VARIANT[status] ?? "default"}
            />
          );
          return {
            record: { id, recordOf: "outgoing-message" },
            title: subject,
            detail: [recipientName ?? recipientEmail, sentDate]
              .filter(Boolean)
              .join(" · "),
            compactSummary: statusBadge,
            facts: [
              {
                label: t("response.emails.item.recipientEmail"),
                value: recipientEmail,
              },
              { label: t("response.emails.item.sentAt"), value: sentDate },
              { label: t("response.emails.item.status"), value: cells.status },
              {
                label: t("response.emails.item.channel"),
                value: cells.channel,
              },
              { label: t("response.emails.item.type"), value: cells.type },
              { label: t("widget.retries"), value: retryCount },
              ...(openedAt
                ? [
                    {
                      label: t("widget.opened"),
                      value: formatSimpleDate(openedAt, locale),
                    },
                  ]
                : []),
              ...(clickedAt
                ? [
                    {
                      label: t("widget.clicked"),
                      value: formatSimpleDate(clickedAt, locale),
                    },
                  ]
                : []),
            ],
            table: { key: id, cells },
            open: () => handleView(email),
          };
        })}
        result={{ total }}
        pageSize={pagination?.limit ?? 20}
        query={{ search, page: form.watch("displayOptions.page") ?? 1 }}
        onQueryChange={(query) => {
          if ((query.search ?? "") !== search) {
            updateSearch(query.search ?? "");
          } else if (query.page !== undefined && query.page !== currentPage) {
            handlePageChange(query.page);
          }
        }}
        searchField={{
          label: t("fields.search.label"),
          placeholder: t("fields.search.placeholder"),
        }}
        loading={endpointMutations?.read?.isFetching}
      />
    );
  }

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={title}
        actions={headerActions}
        border={false}
      />

      {showControls && (
        <>
          <Div className="flex flex-col gap-1">
            <Label htmlFor={searchId}>{t("fields.search.label")}</Label>
            <Input
              id={searchId}
              value={search}
              placeholder={t("fields.search.placeholder")}
              onChangeText={updateSearch}
            />
          </Div>
          {filters}
        </>
      )}

      {/* Email list */}
      <Div>
        {response?.success === false ? (
          <EmptyBlock
            title={response.message}
            action={
              showControls &&
              endpointMutations?.read &&
              canRetryRecordRead(response.errorType.errorCode)
                ? { label: t("widget.refresh"), onClick: handleRefresh }
                : undefined
            }
          />
        ) : isLoading ? (
          <LoadingBlock />
        ) : emails.length > 0 ? (
          <Div className="flex flex-col gap-2">
            {emails.map((email) => {
              const status = email.emailCore.status;
              const channel = email.emailCore.channel ?? MessageChannel.EMAIL;
              const subtitle = [
                `${t("widget.to")}: ${email.emailParties.recipient.recipientEmail}`,
                email.emailMetadata.type !== null &&
                email.emailMetadata.type !== undefined
                  ? messagesT(email.emailMetadata.type)
                  : null,
              ]
                .filter(Boolean)
                .join(" · ");

              const meta = (
                <>
                  {email.technicalDetails.retryCount > 0 && (
                    <Span className="text-xs text-muted-foreground">
                      {t("widget.retries")}: {email.technicalDetails.retryCount}
                    </Span>
                  )}
                  {email.emailEngagement.openedAt !== null &&
                    email.emailEngagement.openedAt !== undefined && (
                      <Span className="text-xs text-success">
                        {t("widget.opened")}
                      </Span>
                    )}
                  {email.emailEngagement.clickedAt !== null &&
                    email.emailEngagement.clickedAt !== undefined && (
                      <Span className="text-xs text-info">
                        {t("widget.clicked")}
                      </Span>
                    )}
                </>
              );

              return (
                <ListItem
                  key={email.emailCore.id}
                  avatar={<ChannelAvatar channel={channel} />}
                  title={email.emailCore.subject}
                  badges={
                    <StatusPill
                      status={messagesT(status)}
                      variant={STATUS_VARIANT[status] ?? "default"}
                    />
                  }
                  subtitle={subtitle}
                  meta={meta}
                  onClick={interactive ? () => handleView(email) : undefined}
                />
              );
            })}
          </Div>
        ) : (
          <EmptyBlock
            title={
              filtered ? t("widget.emptyFiltered") : t("widget.emptyState")
            }
            action={
              showControls && search.trim()
                ? {
                    label: t("widget.clearSearch"),
                    onClick: () => updateSearch(""),
                  }
                : undefined
            }
          />
        )}
      </Div>

      {/* Pagination — full mode only */}
      {showControls && totalPages > 1 && (
        <Div className="flex items-center justify-between border-t pt-3 text-sm text-muted-foreground">
          <Span>
            {t("widget.page")} {currentPage} / {totalPages}
          </Span>
          <Div className="flex gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => handlePageChange(currentPage - 1)}
              aria-label={t("widget.previousPage")}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
              aria-label={t("widget.nextPage")}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </Div>
        </Div>
      )}
    </WidgetShell>
  );
}
