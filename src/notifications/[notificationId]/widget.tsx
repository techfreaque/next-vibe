"use client";

import { formatDate } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useState } from "react";

import { NotificationTypeOptions } from "../enum";
import { useMarkNotificationRead } from "../list/use-mark-read";
import type definition from "./definition";

export default function NotificationRecord(): JSX.Element | null {
  const item = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const navigation = useWidgetNavigation();
  const { markRead, pending, error } = useMarkNotificationRead();
  const [markedId, setMarkedId] = useState<string>();

  if (!item) {
    return null;
  }

  const read = item.read || markedId === item.id;
  const type = NotificationTypeOptions.find(({ value }) => value === item.type);
  const contractId = item.contractId;
  const mark = async (): Promise<void> => {
    if (await markRead({ id: item.id })) {
      setMarkedId(item.id);
    }
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader size="page" title={item.title} />
      <Div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground">
        {type && <Span>{t(type.label)}</Span>}
        <Span>{formatDate(item.createdAt, locale, "PPp")}</Span>
        <Div aria-live="polite" className="font-semibold text-foreground">
          {t(
            read
              ? "list.get.response.notifications.readState"
              : "list.get.unread",
          )}
        </Div>
      </Div>
      {item.body && <Div className="whitespace-pre-wrap">{item.body}</Div>}
      {interactive && (
        <Div className="flex flex-wrap items-center gap-3">
          {contractId ? (
            <Button
              type="button"
              onClick={() => {
                void import("@/contracts/[contractId]/definition").then(
                  ({ default: contract }) =>
                    navigation.push(contract.GET, {
                      urlPathParams: { contractId },
                    }),
                );
              }}
            >
              {t("record.openContract")}
            </Button>
          ) : (
            item.link && (
              <Button asChild>
                <Link href={`/${locale}${item.link}`}>
                  {t("record.openResult")}
                </Link>
              </Button>
            )
          )}
          {!read && (
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => void mark()}
            >
              {t("read.post.submit.label")}
            </Button>
          )}
          {error && (
            <Span role="alert" className="text-sm text-destructive">
              {error}
            </Span>
          )}
        </Div>
      )}
    </WidgetShell>
  );
}
