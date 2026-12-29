/**
 * Notifications list widget - unread first, click to open the result.
 * One widget for every surface: Div/Span/Link resolve per platform.
 */

"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatSimpleDate } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Bell } from "next-vibe/ui/components/icons/Bell";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { scopedTranslation as paginationTranslation } from "next-vibe/unified-ui/hooks/i18n";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import { PaginationWidget } from "next-vibe/unified-ui/widgets/containers/pagination/widget";
import type { ReactNode } from "react";

import { DocumentPageSize } from "@/finance/document-list-ui";

import type definition from "./definition";
import { useMarkNotificationRead } from "./use-mark-read";

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

export function NotificationsListContainer({
  field,
}: CustomWidgetProps): React.JSX.Element {
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const value = useWidgetValue<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();

  const items = value?.notifications ?? [];
  const unreadCount = value?.unreadCount ?? 0;
  const paginationInfo = value?.paginationInfo;

  const { markRead, pending, error } = useMarkNotificationRead();

  const responseOnly = useWidgetResponseOnly();
  if (responseOnly) {
    return (
      <CollectionResult
        title={t("list.get.titleShort")}
        description={t("list.get.description")}
        empty={t("list.get.emptyTitle")}
        emptyHint={t("list.get.emptyHint")}
        rows={items.map((item) => ({
          id: item.id,
          title: item.title,
          facts: [item.body, formatSimpleDate(item.createdAt, locale)],
          meta: item.read ? undefined : t("list.get.unread"),
        }))}
      />
    );
  }

  return (
    <WidgetShell className="gap-4">
      <Div className="flex items-center justify-between gap-3">
        <Span className="text-sm text-muted-foreground">
          {unreadCount > 0
            ? `${new Intl.NumberFormat(toIntlLocale(locale)).format(unreadCount)} ${t("list.get.unread")}`
            : t("list.get.emptyTitle")}
        </Span>
        {unreadCount > 0 && interactive && (
          <Button
            variant="ghost"
            size="sm"
            type="button"
            disabled={pending}
            onClick={() => {
              void markRead({ all: true });
            }}
          >
            {t("list.get.markAllRead")}
          </Button>
        )}
      </Div>

      {error && (
        <Span role="alert" className="text-sm text-destructive">
          {error}
        </Span>
      )}
      {items.length > 0 ? (
        <Div className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border bg-card shadow-sm">
          {items.map((item) => {
            const row = (
              <Div
                className={cn(
                  "flex items-start gap-3 px-4 py-3.5 sm:px-5",
                  !item.read && "bg-primary/5",
                )}
              >
                <Span
                  className={cn(
                    "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                    item.read ? "bg-transparent" : "bg-primary",
                  )}
                />
                <Div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <Span
                    className={cn(
                      "text-sm",
                      item.read ? "font-normal" : "font-semibold",
                    )}
                  >
                    {item.title}
                  </Span>
                  {item.body && (
                    <Span className="text-xs text-muted-foreground">
                      {item.body}
                    </Span>
                  )}
                  <Span className="text-xs text-muted-foreground">
                    {formatSimpleDate(item.createdAt, locale)}
                  </Span>
                </Div>
              </Div>
            );
            return (
              <Div
                key={item.id}
                className="flex flex-wrap items-center justify-between"
              >
                {item.link && interactive ? (
                  <Link
                    className="min-w-0 flex-1 hover:bg-accent/50 focus-visible:bg-accent/50"
                    href={`/${locale}${item.link}`}
                    onClick={() => {
                      if (!item.read) {
                        void markRead({ id: item.id });
                      }
                    }}
                  >
                    {row}
                  </Link>
                ) : (
                  <Div className="min-w-0 flex-1">{row}</Div>
                )}
                {!item.read && interactive && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="mx-3"
                    disabled={pending}
                    onClick={() => void markRead({ id: item.id })}
                  >
                    {t("read.post.submit.label")}
                  </Button>
                )}
              </Div>
            );
          })}
        </Div>
      ) : (
        <Div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card px-6 py-12 text-center">
          <Span className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Bell className="h-5 w-5" />
          </Span>
          <Div className="flex flex-col gap-1">
            <Span className="text-sm font-semibold">
              {t("list.get.emptyTitle")}
            </Span>
            <Span className="text-sm text-muted-foreground">
              {t("list.get.emptyHint")}
            </Span>
          </Div>
        </Div>
      )}

      {paginationInfo && items.length > 0 && (
        <PaginationWidget
          field={withValue(
            field.children.paginationInfo,
            paginationInfo,
            value,
          )}
          fieldName={"paginationInfo"}
        />
      )}
    </WidgetShell>
  );
}

export function NotificationsListControls({
  children,
}: {
  children: ReactNode;
}): React.JSX.Element {
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const value = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const { t: paginationT } = paginationTranslation.scopedT(locale);
  const { markRead, pending, error } = useMarkNotificationRead();
  const unreadCount = value?.unreadCount ?? 0;
  const items = new Map(value?.notifications.map((item) => [item.id, item]));

  return (
    <CollectionButtons
      allowed={unreadCount > 0}
      main={{
        label: t("list.get.markAllRead"),
        onClick: () => {
          if (!pending) {
            void markRead({ all: true });
          }
        },
      }}
      header={
        <>
          {unreadCount > 0 && (
            <Span className="text-sm text-muted-foreground">
              {new Intl.NumberFormat(toIntlLocale(locale)).format(unreadCount)}{" "}
              {t("list.get.unread")}
            </Span>
          )}
          {error && (
            <Span role="alert" className="text-sm text-destructive">
              {error}
            </Span>
          )}
        </>
      }
      footer={
        value &&
        value.paginationInfo.totalCount > 0 && (
          <Div className="flex justify-end px-4 pb-2">
            <DocumentPageSize
              label={paginationT("widgets.pagination.itemsPerPage")}
              value={value.pageSizeApplied}
              onChange={(size) => {
                form.setValue(
                  "paginationInfo",
                  { page: 1, limit: size },
                  { shouldDirty: true },
                );
                onSubmit?.();
              }}
            />
          </Div>
        )
      }
      renderCell={(...[column, , { id }]) => {
        const item = typeof id === "string" ? items.get(id) : undefined;
        if (column === "createdAt" && item) {
          return formatSimpleDate(item.createdAt, locale);
        }
        if (column === "read" && item) {
          return t(
            item.read
              ? "list.get.response.notifications.read"
              : "list.get.unread",
          );
        }
        if (column === "title" && item && !item.read) {
          return <Span className="font-semibold">{item.title}</Span>;
        }
        return undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}
