/**
 * The user's own support tickets, newest activity first. Status chips filter
 * the list; a row opens the conversation. One widget for every surface.
 */

"use client";

import { formatSimpleDate } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { HelpCircle } from "next-vibe/ui/components/icons/HelpCircle";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { scopedTranslation as paginationCopy } from "next-vibe/unified-ui/hooks/i18n";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import { PaginationWidget } from "next-vibe/unified-ui/widgets/containers/pagination/widget";
import type { JSX, ReactNode } from "react";

import { ContactStatus } from "../../enum";
import { isCliPlatform, TicketStatusPill } from "../[ticketId]/widget";
import { TicketAuthorType } from "../enum";
import type { SupportTicketsT } from "../i18n";
import type definition from "./definition";
import { type SupportTicketSummary, ticketStatusFilters } from "./definition";

type TicketStatusValue = (typeof ContactStatus)[keyof typeof ContactStatus];

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

const FILTERS: readonly {
  id: "all" | "open" | "waiting" | "done";
  statuses: TicketStatusValue[] | undefined;
}[] = [
  { id: "all", statuses: undefined },
  { id: "open", statuses: ticketStatusFilters.open },
  { id: "waiting", statuses: ticketStatusFilters.waiting },
  { id: "done", statuses: ticketStatusFilters.done },
];

function sameStatuses(
  left: readonly TicketStatusValue[] | undefined,
  right: readonly TicketStatusValue[] | undefined,
): boolean {
  const a = left ?? [];
  const b = right ?? [];
  return a.length === b.length && a.every((status) => b.includes(status));
}

function useNewTicket(): () => void {
  const { push } = useWidgetNavigation();
  return () => {
    void import("../../definition").then(({ default: contact }) =>
      push(contact.POST, {}),
    );
  };
}

function ticketPreview(
  ticket: SupportTicketSummary,
  t: SupportTicketsT,
): string | undefined {
  if (!ticket.lastMessagePreview || ticket.messageCount < 2) {
    return undefined;
  }
  const author =
    ticket.lastMessageAuthor === TicketAuthorType.SUPPORT
      ? t("enums.author.support")
      : t("widget.you");
  return `${author}: ${ticket.lastMessagePreview}`;
}

function TicketPageSize(): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = paginationCopy.scopedT(locale);
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const size = form.watch("paginationInfo.limit");
  return (
    <Div className="flex items-center justify-end gap-2 px-4 py-2">
      <Span className="text-sm text-muted-foreground">
        {t("widgets.pagination.itemsPerPage")}
      </Span>
      <Select
        value={String(size)}
        onValueChange={(value) => {
          form.setValue("paginationInfo.limit", Number(value), {
            shouldDirty: true,
          });
          onSubmit?.();
        }}
      >
        <SelectTrigger
          className="w-20"
          aria-label={t("widgets.pagination.itemsPerPage")}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="10">10</SelectItem>
          <SelectItem value="20">20</SelectItem>
          <SelectItem value="50">50</SelectItem>
          <SelectItem value="100">100</SelectItem>
        </SelectContent>
      </Select>
    </Div>
  );
}

export function SupportTicketsListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  const newTicket = useNewTicket();
  const tickets = new Map(
    (data?.tickets ?? []).map((ticket) => [ticket.id, ticket]),
  );

  return (
    <CollectionButtons
      allowed
      main={{ label: t("widget.newTicket"), onClick: newTicket }}
      footer={data?.tickets.length ? <TicketPageSize /> : undefined}
      renderCell={(...[column, , { id }]) => {
        const ticket = typeof id === "string" ? tickets.get(id) : undefined;
        if (ticket && column === "status") {
          return (
            <TicketStatusPill
              status={ticket.status}
              t={t}
              audience="customer"
            />
          );
        }
        if (ticket && column === "lastActivityAt") {
          return formatSimpleDate(ticket.lastActivityAt, locale);
        }
        if (ticket && column === "lastMessagePreview") {
          return (
            <Span className="line-clamp-2 text-muted-foreground">
              {ticketPreview(ticket, t)}
            </Span>
          );
        }
        return undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

export function SupportTicketsListWidget({
  field,
}: CustomWidgetProps): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const platform = useWidgetPlatform();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();

  const tickets = value?.tickets ?? [];
  const isCli = isCliPlatform(platform);
  const showControls = interactive && !responseOnly && !isCli;
  const activeStatuses = form?.watch("status");

  const open = (ticket: SupportTicketSummary): void => {
    void import("../[ticketId]/definition").then(({ default: detail }) =>
      navigation.push(detail.GET, {
        urlPathParams: { ticketId: ticket.ticketRef },
      }),
    );
  };
  const openContactForm = useNewTicket();
  const applyFilter = (statuses: TicketStatusValue[] | undefined): void => {
    form?.setValue("status", statuses, { shouldDirty: true });
    onSubmit?.();
  };

  if (isCli) {
    if (tickets.length === 0) {
      return <Span>{t("widget.emptyTitle")}</Span>;
    }
    return (
      <Div className="flex flex-col gap-1">
        {tickets.map((ticket) => (
          <Div key={ticket.id} className="flex flex-col">
            <Span className="font-semibold">
              {`${ticket.ticketRef} · ${t(ticket.status)} · ${ticket.title}`}
            </Span>
            {ticket.lastMessagePreview && (
              <Span className="text-muted-foreground">
                {ticket.lastMessageAuthor === TicketAuthorType.SUPPORT
                  ? `${t("enums.author.support")}: `
                  : ""}
                {ticket.lastMessagePreview}
              </Span>
            )}
          </Div>
        ))}
      </Div>
    );
  }

  if (!showControls) {
    return (
      <CollectionResult
        title={t("list.titleShort")}
        description={t("list.description")}
        empty={t("widget.emptyTitle")}
        emptyHint={t("widget.emptyHint")}
        rows={tickets.map((ticket) => {
          const badges = (
            <TicketStatusPill
              status={ticket.status}
              t={t}
              audience="customer"
            />
          );
          return {
            id: ticket.id,
            title: ticket.title,
            facts: [
              ticket.ticketRef,
              t(ticket.category),
              ticketPreview(ticket, t),
            ],
            meta: formatSimpleDate(ticket.lastActivityAt, locale),
            badges,
            onClick: interactive ? () => open(ticket) : undefined,
          };
        })}
      />
    );
  }

  return (
    <WidgetShell className="gap-4">
      <Div className="flex flex-row flex-wrap items-center justify-between gap-3">
        <Div className="flex flex-row flex-wrap gap-1.5">
          {FILTERS.map((filter) => {
            const active = sameStatuses(filter.statuses, activeStatuses);
            return (
              <Button
                key={filter.id}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                aria-pressed={active}
                className="h-8 rounded-full px-3"
                onClick={() => applyFilter(filter.statuses)}
              >
                {t(`widget.filters.${filter.id}`)}
              </Button>
            );
          })}
        </Div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={openContactForm}
        >
          {t("widget.newTicket")}
        </Button>
      </Div>

      {tickets.length > 0 ? (
        <Div className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border bg-card shadow-sm">
          {tickets.map((ticket) => {
            const preview = ticketPreview(ticket, t);
            const supportAnswered =
              ticket.status === ContactStatus.WAITING_FOR_USER;
            return (
              <Div
                key={ticket.id}
                tabIndex={0}
                onClick={() => open(ticket)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    open(ticket);
                  }
                }}
                className={cn(
                  "flex cursor-pointer flex-col gap-1.5 px-4 py-3.5 outline-none hover:bg-accent/50 focus-visible:bg-accent/50 sm:px-5",
                  supportAnswered && "bg-primary/5",
                )}
              >
                <Div className="flex flex-row flex-wrap items-center gap-2">
                  <Span className="text-xs font-medium text-muted-foreground tabular-nums">
                    {ticket.ticketRef}
                  </Span>
                  <TicketStatusPill
                    status={ticket.status}
                    t={t}
                    audience="customer"
                  />
                  <Span className="text-xs text-muted-foreground">
                    {t(ticket.category)}
                  </Span>
                  <Span className="ml-auto text-xs text-muted-foreground">
                    {formatSimpleDate(ticket.lastActivityAt, locale)}
                  </Span>
                </Div>
                <Span className="text-sm font-semibold [overflow-wrap:anywhere]">
                  {ticket.title}
                </Span>
                {preview && (
                  <Span className="line-clamp-2 text-sm text-muted-foreground">
                    {preview}
                  </Span>
                )}
              </Div>
            );
          })}
        </Div>
      ) : (
        <Div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card px-6 py-12 text-center">
          <Span className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <HelpCircle className="h-5 w-5" />
          </Span>
          <Div className="flex flex-col gap-1">
            <Span className="text-sm font-semibold">
              {t("widget.emptyTitle")}
            </Span>
            <Span className="max-w-sm text-sm text-muted-foreground">
              {t("widget.emptyHint")}
            </Span>
          </Div>
          <Button type="button" size="sm" onClick={openContactForm}>
            {t("widget.newTicket")}
          </Button>
        </Div>
      )}

      {value?.paginationInfo && tickets.length > 0 && (
        <PaginationWidget
          field={withValue(
            field.children.paginationInfo,
            value.paginationInfo,
            value,
          )}
          fieldName={"paginationInfo"}
        />
      )}
    </WidgetShell>
  );
}
