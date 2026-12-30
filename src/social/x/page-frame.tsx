"use client";

import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { RefreshCw } from "next-vibe/ui/components/icons/RefreshCw";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX, ReactNode } from "react";

import type { XStatus } from "./fields";
import { scopedTranslation } from "./i18n";
import { formatUsd } from "./text";

/** The frame both lists share: who posts, what it cost, and reading from X. */
export function XPageFrame({
  title,
  status,
  actions,
  reads,
  page,
  pageCount,
  onPage,
  children,
}: {
  title: string;
  status: XStatus | undefined;
  actions: ReactNode;
  /** What "Read from X" fetches when it is opened from this list. */
  reads: { posts: boolean; replies: boolean };
  page: number;
  pageCount: number;
  onPage: (page: number) => void;
  children: ReactNode;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();

  const openConnect = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./connect/definition");
      push(def.default.POST, { renderInModal: true });
    })();
  };
  const openRefresh = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./refresh/definition");
      push(def.default.POST, {
        data: reads,
        renderInModal: true,
        popNavigationOnSuccess: 1,
      });
    })();
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={title}
        actions={
          interactive && (
            <>
              {status?.connected && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                  onClick={openRefresh}
                >
                  <RefreshCw className="h-4 w-4" />
                  {t("refresh.title")}
                </Button>
              )}
              {actions}
            </>
          )
        }
      />
      <FormAlertWidget field={{}} />
      {status && (
        <Div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <StatusPill
            variant={status.connected ? "success" : "warning"}
            status={
              !status.configured || !status.handle
                ? t("connect.notSetUpShort")
                : t(
                    status.connected
                      ? "connect.connectedAs"
                      : "connect.disconnected",
                    { handle: status.handle },
                  )
            }
          />
          <Span>
            {t("connect.monthCost", {
              price: formatUsd(status.monthUsd, locale),
            })}
          </Span>
          <Span>
            {status.readAt
              ? t("refresh.last", {
                  time: formatTimestamp(status.readAt, locale),
                })
              : t("refresh.never")}
          </Span>
          {interactive && !status.connected && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={openConnect}
            >
              {t("connect.titleShort")}
            </Button>
          )}
        </Div>
      )}
      {children}
      {pageCount > 1 && (
        <Div className="flex items-center justify-between gap-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="gap-1"
            disabled={page <= 1}
            onClick={() => onPage(page - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
            {t("posts.newer")}
          </Button>
          <Span className="text-sm tabular-nums text-muted-foreground">
            {page} / {pageCount}
          </Span>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="gap-1"
            disabled={page >= pageCount}
            onClick={() => onPage(page + 1)}
          >
            {t("posts.older")}
            <ChevronRight className="h-4 w-4" />
          </Button>
        </Div>
      )}
    </WidgetShell>
  );
}
