/**
 * The user's own support tickets, newest activity first. Status chips filter
 * the list; a row opens the conversation. One widget for every surface.
 */

"use client";

import { formatSimpleDate } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { HelpCircle } from "next-vibe/ui/components/icons/HelpCircle";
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
import { PaginationWidget } from "next-vibe/unified-ui/widgets/containers/pagination/widget";
import type { JSX } from "react";

import { ContactStatus } from "../../enum";
import { isCliPlatform, TicketStatusPill } from "../[ticketId]/widget";
import { TicketAuthorType } from "../enum";
import type definition from "./definition";
import type { SupportTicketSummary } from "./definition";

type TicketStatusValue = (typeof ContactStatus)[keyof typeof ContactStatus];

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

const FILTERS: readonly {
  id: "all" | "open" | "waiting" | "done";
  statuses: TicketStatusValue[] | undefined;
}[] = [
  { id: "all", statuses: undefined },
  {
    id: "open",
    statuses: [ContactStatus.NEW, ContactStatus.IN_PROGRESS],
  },
  { id: "waiting", statuses: [ContactStatus.WAITING_FOR_USER] },
  {
    id: "done",
    statuses: [ContactStatus.RESOLVED, ContactStatus.CLOSED],
  },
];

function sameStatuses(
  left: readonly TicketStatusValue[] | undefined,
  right: readonly TicketStatusValue[] | undefined,
): boolean {
  const a = left ?? [];
  const b = right ?? [];
  return a.length === b.length && a.every((status) => b.includes(status));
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
  const openContactForm = (): void => {
    void import("../../definition").then(({ default: contact }) =>
      navigation.push(contact.POST, {}),
    );
  };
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

  return (
    <WidgetShell className="gap-4">
      {showControls && (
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
      )}

      {tickets.length > 0 ? (
        <Div className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border bg-card shadow-sm">
          {tickets.map((ticket) => {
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
                {ticket.lastMessagePreview && ticket.messageCount > 1 && (
                  <Span className="line-clamp-2 text-sm text-muted-foreground">
                    <Span className="font-medium text-foreground">
                      {`${
                        ticket.lastMessageAuthor === TicketAuthorType.SUPPORT
                          ? t("enums.author.support")
                          : t("widget.you")
                      }: `}
                    </Span>
                    {ticket.lastMessagePreview}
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
          {showControls && (
            <Button type="button" size="sm" onClick={openContactForm}>
              {t("widget.newTicket")}
            </Button>
          )}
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
