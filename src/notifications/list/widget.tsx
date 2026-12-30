/**
 * Notifications list widget - unread first, click to open the result.
 * One widget for every surface: Div/Span/Link resolve per platform.
 */

"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatDate } from "next-vibe/core/i18n/core/localization-utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "next-vibe/ui/components/alert-dialog";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Bell } from "next-vibe/ui/components/icons/Bell";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { toast } from "next-vibe/ui/hooks/use-toast";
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
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import { PaginationWidget } from "next-vibe/unified-ui/widgets/containers/pagination/widget";
import type { ReactNode } from "react";

import { DocumentPageSize } from "@/finance/document-list-ui";

import { NotificationTypeOptions } from "../enum";
import type definition from "./definition";
import { useMarkNotificationRead } from "./use-mark-read";

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

function InboxReadControls({
  unreadCount,
}: {
  unreadCount: number;
}): React.JSX.Element {
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  const { markRead, pending, error } = useMarkNotificationRead();
  const markAll = async (): Promise<void> => {
    if (await markRead({ all: true })) {
      toast({ title: t("list.get.markedAll") });
    }
  };

  return (
    <Div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <Span className="text-sm text-muted-foreground">
        {t("list.get.inboxUnread")}:{" "}
        {new Intl.NumberFormat(toIntlLocale(locale)).format(unreadCount)}
      </Span>
      {unreadCount > 0 && interactive && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button type="button" variant="ghost" size="sm" disabled={pending}>
              {t("list.get.markAllRead")}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="w-[calc(100%-2rem)]">
            <AlertDialogHeader>
              <AlertDialogTitle>{t("list.get.markAllRead")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("list.get.markAllConfirm")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("list.get.cancel")}</AlertDialogCancel>
              <AlertDialogAction onClick={() => void markAll()}>
                {t("list.get.markAllRead")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
      {error && (
        <Span role="alert" className="w-full text-sm text-destructive">
          {error}
        </Span>
      )}
    </Div>
  );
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
          facts: [item.body, formatDate(item.createdAt, locale, "PPp")],
          meta: item.read ? undefined : t("list.get.unread"),
        }))}
      />
    );
  }

  return (
    <WidgetShell className="gap-4">
      <InboxReadControls unreadCount={unreadCount} />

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
                    {formatDate(item.createdAt, locale, "PPp")}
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
  const items = new Map(value?.notifications.map((item) => [item.id, item]));

  return (
    <CollectionSlots
      wrapPresetTabs
      compactRowDetail
      rowDetail={({ id }) => {
        const item = typeof id === "string" ? items.get(id) : undefined;
        return item && formatDate(item.createdAt, locale, "PPp");
      }}
      header={value && <InboxReadControls unreadCount={value.unreadCount} />}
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
        if (!item) {
          return undefined;
        }
        if (column === "createdAt") {
          return formatDate(item.createdAt, locale, "PPp");
        }
        if (column === "read") {
          return t(
            item.read
              ? "list.get.response.notifications.readState"
              : "list.get.unread",
          );
        }
        if (column === "type") {
          const type = NotificationTypeOptions.find(
            (option) => option.value === item.type,
          );
          return type && t(type.label);
        }
        return undefined;
      }}
    >
      {children}
    </CollectionSlots>
  );
}
