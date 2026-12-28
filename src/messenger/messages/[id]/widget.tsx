/**
 * Custom Widget for Email Message Detail
 */

"use client";
import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Span } from "next-vibe/ui/components/span";
import { canRetryRecordRead } from "next-vibe/unified-ui/_shared/admin-record-context";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetEndpointMutations,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import React from "react";

import { MessageStatus } from "../enum";
import { scopedTranslation as mailListTranslation } from "../list/i18n";
import type definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

const STATUS_COLORS: Record<string, string> = {
  [MessageStatus.SENT]: "bg-success/10 text-success",
  [MessageStatus.DELIVERED]:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
  [MessageStatus.FAILED]: "bg-destructive/10 text-destructive",
  [MessageStatus.PENDING]: "bg-warning/10 text-warning",
  [MessageStatus.BOUNCED]:
    "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  [MessageStatus.OPENED]: "bg-info/10 text-info",
  [MessageStatus.CLICKED]:
    "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
};

function MetaRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}): React.JSX.Element {
  return (
    <Div className="flex items-start gap-2 py-2 border-b last:border-b-0">
      <Span className="text-xs text-muted-foreground min-w-[120px] flex-shrink-0 pt-0.5">
        {label}
      </Span>
      <Span className="text-sm font-medium break-all">{value}</Span>
    </Div>
  );
}

export function EmailDetailContainer({
  field,
}: CustomWidgetProps): React.JSX.Element {
  const children = field.children;
  const value = useWidgetValue<typeof definition.GET>();
  const email = value?.email;
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { t: tList } = mailListTranslation.scopedT(locale);
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  const interactive = useWidgetIsInteractive();
  const { push: navigate } = useWidgetNavigation();
  const isLoading = !value && read?.isLoading;
  const recipient = email?.recipientName || email?.recipientEmail;

  const handleViewLead = (): void => {
    const leadId = email?.leadId;
    if (!leadId) {
      return;
    }
    void (async (): Promise<void> => {
      const leadDef = await import("@/leads/[id]/definition");
      navigate(leadDef.default.GET, { urlPathParams: { id: leadId } });
    })();
  };

  const openUser = (): void => {
    const id = email?.userId;
    if (id) {
      void import("@/users/user/[id]/definition").then(({ default: user }) =>
        navigate(user.GET, { urlPathParams: { id } }),
      );
    }
  };

  return (
    <Div className="flex flex-col gap-0">
      {/* Header */}
      <Div className="flex items-center gap-2 p-4 border-b flex-wrap">
        <NavigateButtonWidget field={children.backButton} />
        <Span className="font-semibold text-base">{t("title")}</Span>
      </Div>

      {response?.success === false ? (
        <EmptyBlock
          title={response.message}
          action={
            interactive &&
            read &&
            canRetryRecordRead(response.errorType.errorCode)
              ? {
                  label: tList("widget.refresh"),
                  onClick: () => void read.refetch(),
                }
              : undefined
          }
        />
      ) : isLoading ? (
        <Div className="h-[300px] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </Div>
      ) : email === null || email === undefined ? (
        <Div className="p-8 text-center text-muted-foreground">
          {t("widget.notFound")}
        </Div>
      ) : (
        <Div className="p-4 flex flex-col gap-4">
          {/* Subject + Status */}
          <Div className="flex items-start gap-3 flex-wrap">
            <Div className="flex-1 min-w-0">
              <Span className="font-bold text-lg block">{email.subject}</Span>
              <Div className="flex items-center gap-2 mt-1 flex-wrap">
                <Span
                  className={cn(
                    "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                    STATUS_COLORS[email.status] ??
                      "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
                  )}
                >
                  {t(email.status)}
                </Span>
                {email.type && (
                  <Span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
                    {t(email.type)}
                  </Span>
                )}
              </Div>
            </Div>
          </Div>

          {/* Parties */}
          <Div className="rounded-lg border p-3">
            <Span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">
              {t("widget.parties")}
            </Span>
            <MetaRow
              label={t("widget.to")}
              value={
                <>
                  {email.recipientEmail}
                  {email.recipientName !== null &&
                    email.recipientName !== undefined && (
                      <Span className="text-muted-foreground ml-1">
                        ({email.recipientName})
                      </Span>
                    )}
                </>
              }
            />
            <MetaRow
              label={t("widget.from")}
              value={
                <>
                  {email.senderEmail}
                  {email.senderName !== null &&
                    email.senderName !== undefined && (
                      <Span className="text-muted-foreground ml-1">
                        ({email.senderName})
                      </Span>
                    )}
                </>
              }
            />
          </Div>

          {/* Timestamps */}
          <Div className="rounded-lg border p-3">
            <Span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">
              {t("widget.timestamps")}
            </Span>
            <MetaRow
              label={t("widget.sentAt")}
              value={
                email.sentAt !== null && email.sentAt !== undefined
                  ? formatTimestamp(email.sentAt, locale)
                  : "—"
              }
            />
            <MetaRow
              label={t("widget.deliveredAt")}
              value={
                email.deliveredAt !== null && email.deliveredAt !== undefined
                  ? formatTimestamp(email.deliveredAt, locale)
                  : "—"
              }
            />
            <MetaRow
              label={t("widget.openedAt")}
              value={
                email.openedAt !== null && email.openedAt !== undefined
                  ? formatTimestamp(email.openedAt, locale)
                  : "—"
              }
            />
            <MetaRow
              label={t("widget.clickedAt")}
              value={
                email.clickedAt !== null && email.clickedAt !== undefined
                  ? formatTimestamp(email.clickedAt, locale)
                  : "—"
              }
            />
          </Div>

          {/* Technical details */}
          <Div className="rounded-lg border p-3">
            <Span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">
              {t("widget.technical")}
            </Span>
            {email.templateName !== null &&
              email.templateName !== undefined && (
                <MetaRow
                  label={t("widget.template")}
                  value={email.templateName}
                />
              )}
            <MetaRow
              label={t("widget.retryCount")}
              value={String(email.retryCount)}
            />
            {email.error !== null && email.error !== undefined && (
              <MetaRow
                label={t("widget.error")}
                value={<Div className="text-destructive">{email.error}</Div>}
              />
            )}
          </Div>

          {/* Associations */}
          {((email.leadId !== null && email.leadId !== undefined) ||
            (email.userId !== null && email.userId !== undefined)) && (
            <Div className="rounded-lg border p-3">
              <Span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">
                {t("widget.associations")}
              </Span>
              {email.leadId !== null && email.leadId !== undefined && (
                <Div className="flex items-center gap-2">
                  <Span className="text-xs text-muted-foreground min-w-[120px]">
                    {t("widget.lead")}
                  </Span>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="p-0 h-auto text-sm"
                    onClick={handleViewLead}
                  >
                    {recipient}
                  </Button>
                </Div>
              )}
              {email.userId !== null && email.userId !== undefined && (
                <MetaRow
                  label={t("widget.user")}
                  value={
                    interactive ? (
                      <Button
                        type="button"
                        variant="link"
                        size="sm"
                        className="h-auto p-0 text-sm"
                        onClick={openUser}
                      >
                        {recipient}
                      </Button>
                    ) : (
                      recipient
                    )
                  }
                />
              )}
            </Div>
          )}
        </Div>
      )}
    </Div>
  );
}
