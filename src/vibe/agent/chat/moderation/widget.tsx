/**
 * Custom Widget for Chat Moderation
 * GET: queue of reported / hidden public-feed + shared threads with
 * dismiss / remove / ban-author actions (same shape as skills moderation).
 */

"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "next-vibe/ui/components/alert-dialog";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { EyeOff } from "next-vibe/ui/components/icons/EyeOff";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import { UserX } from "next-vibe/ui/components/icons/UserX";
import { Link } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetContext,
  useWidgetEndpointMutations,
  useWidgetLogger,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import BadgeWidget from "next-vibe/unified-ui/widgets/display-only/badge/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { type JSX, useState } from "react";

import {
  ThreadModerationAction,
  type ThreadModerationActionValue,
  ThreadModerationStatus,
  ThreadReportReason,
} from "../enum";
import definition from "./definition";
import { PublicBanReason } from "./public-ban/enum";

const REASON_KEYS = {
  [ThreadReportReason.SPAM]: "get.reasons.spam",
  [ThreadReportReason.ILLEGAL]: "get.reasons.illegal",
  [ThreadReportReason.ABUSE]: "get.reasons.abuse",
  [ThreadReportReason.CSAM_FLAG]: "get.reasons.csamFlag",
  [ThreadReportReason.OTHER]: "get.reasons.other",
  [PublicBanReason.CSAM]: "get.reasons.csamFlag",
  [PublicBanReason.ILLEGAL_CONTENT]: "get.reasons.illegal",
  [PublicBanReason.HARASSMENT]: "get.reasons.harassment",
  [PublicBanReason.SPAM]: "get.reasons.spam",
  [PublicBanReason.OTHER]: "get.reasons.other",
} as const;

/** What takes a chat away asks first. Dismiss only restores. */
const CONFIRM_LABELS = {
  [ThreadModerationAction.REMOVE]: "patch.actions.remove",
  [ThreadModerationAction.BAN_AUTHOR]: "patch.actions.banAuthor",
} as const;

const CONFIRM_DETAILS = {
  [ThreadModerationAction.REMOVE]: "get.confirm.remove",
  [ThreadModerationAction.BAN_AUTHOR]: "get.confirm.banAuthor",
} as const;

const PUBLIC_FOLDER: string = DefaultFolderId.PUBLIC;

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

export function ChatModerationContainer({
  field,
}: CustomWidgetProps): JSX.Element {
  const children = field.children;
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { locale } = useWidgetContext();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const response = useWidgetResponse();
  const mutations = useWidgetEndpointMutations();
  const formatCount = new Intl.NumberFormat(stableIntlLocale(locale));
  const [confirmation, setConfirmation] = useState<{
    id: string;
    title: string;
    action: keyof typeof CONFIRM_LABELS;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{
    message: string;
    success: boolean;
  } | null>(null);

  const act = (
    id: string,
    action: typeof ThreadModerationActionValue,
  ): void => {
    setConfirmation(null);
    setBusy(true);
    setNotice(null);
    void (async (): Promise<void> => {
      try {
        const res = await apiClient.mutate(
          definition.PATCH,
          logger,
          user,
          { id, action },
          undefined,
          locale,
        );
        if (res?.success) {
          setNotice({ message: t("patch.success.description"), success: true });
          await mutations?.read?.refetch();
        } else {
          setNotice({
            message: res?.message ?? t("patch.errors.server.title"),
            success: false,
          });
        }
      } finally {
        setBusy(false);
      }
    })();
  };

  const threads = data?.threads ?? [];
  const totalCount = data?.totalCount ?? 0;

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("get.title")}
        backButton={<NavigateButtonWidget field={children.backButton} />}
        titleAccessory={
          <BadgeWidget
            field={withValue(children.totalCount, totalCount, data ?? {})}
            fieldName="totalCount"
          />
        }
      />

      {notice && (
        <P
          role={notice.success ? "status" : "alert"}
          className={notice.success ? "text-sm" : "text-sm text-destructive"}
        >
          {notice.message}
        </P>
      )}
      {response?.success === false ? (
        <EmptyBlock
          title={t("get.errors.server.title")}
          message={response.message}
          action={{
            label: t("get.retry"),
            onClick: () => void mutations?.read?.refetch(),
          }}
        />
      ) : !data ? (
        <LoadingBlock message={t("get.loading")} />
      ) : threads.length === 0 ? (
        <EmptyBlock title={t("get.empty")} data-testid="chat-moderation" />
      ) : (
        <Div
          className="divide-y rounded-lg border bg-card"
          data-testid="chat-moderation"
        >
          {threads.map((thread) => {
            const { moderationStatus: status } = thread;
            const publicThread = thread.rootFolderId === PUBLIC_FOLDER;
            const path = `/${locale}/threads/${thread.rootFolderId}/${thread.id}`;
            const title =
              thread.title &&
              !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(
                thread.title,
              )
                ? thread.title
                : t("get.untitled");
            const confirm = (action: keyof typeof CONFIRM_LABELS): void => {
              setConfirmation({ id: thread.id, title, action });
            };
            return (
              <Div
                key={thread.id}
                data-testid={`moderation-row-${thread.id}`}
                className="flex flex-col gap-3 p-4 @lg:flex-row @lg:items-start @lg:justify-between"
              >
                <Div className="flex min-w-0 flex-col gap-2">
                  <Link
                    href={path}
                    className="break-words text-base font-semibold text-primary underline"
                  >
                    {title}
                  </Link>
                  <Div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <Span className="flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3 text-warning" />
                      {`${t("get.response.threads.reportCount.content")} · ${formatCount.format(thread.reportCount)}`}
                    </Span>
                    <Span className="capitalize">
                      {status === ThreadModerationStatus.UNDER_REVIEW
                        ? t("get.status.underReview")
                        : status === ThreadModerationStatus.REMOVED
                          ? t("get.status.removed")
                          : t("get.status.visible")}
                    </Span>
                    <Span>
                      {publicThread ? t("get.publicFeed") : t("get.sharedChat")}
                    </Span>
                    {thread.authorName && <Span>{thread.authorName}</Span>}
                    {thread.authorBanned && (
                      <Span className="text-destructive">
                        {t("get.status.authorBanned")}
                      </Span>
                    )}
                  </Div>
                  {thread.reasons.length > 0 && (
                    <Span className="text-xs text-muted-foreground">
                      {thread.reasons.map((r) => t(REASON_KEYS[r])).join(" · ")}
                    </Span>
                  )}
                  {thread.reportedMessageIds?.map((messageId, index) => (
                    <Link
                      key={messageId}
                      href={`${path}?message=${messageId}`}
                      className="text-sm text-primary underline"
                    >
                      {`${t("get.reportedMessage")} · ${formatCount.format(index + 1)}`}
                    </Link>
                  ))}
                  {thread.latestNote && (
                    <Span className="break-words text-sm text-muted-foreground">
                      {t("get.note", { note: thread.latestNote })}
                    </Span>
                  )}
                </Div>

                <Div className="flex shrink-0 flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    data-testid="moderation-dismiss"
                    className="gap-1.5 text-xs"
                    onClick={() =>
                      act(thread.id, ThreadModerationAction.DISMISS)
                    }
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <Span>{t("get.action.dismiss")}</Span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    data-testid="moderation-remove"
                    className="gap-1.5 text-xs"
                    onClick={() => confirm(ThreadModerationAction.REMOVE)}
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    <Span>{t("get.action.remove")}</Span>
                  </Button>
                  {thread.authorId && !thread.authorBanned && (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={busy}
                      data-testid="moderation-ban"
                      className="gap-1.5 text-xs"
                      onClick={() => confirm(ThreadModerationAction.BAN_AUTHOR)}
                    >
                      <UserX className="h-3.5 w-3.5" />
                      <Span>{t("get.action.banAuthor")}</Span>
                    </Button>
                  )}
                </Div>
              </Div>
            );
          })}
        </Div>
      )}
      {confirmation && (
        <AlertDialog
          open
          onOpenChange={(open) => {
            if (!open) {
              setConfirmation(null);
            }
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {t(CONFIRM_LABELS[confirmation.action])}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {t(CONFIRM_DETAILS[confirmation.action], {
                  title: confirmation.title,
                })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("get.cancel")}</AlertDialogCancel>
              <AlertDialogAction
                data-testid="moderation-confirm"
                onClick={() => act(confirmation.id, confirmation.action)}
              >
                {t(CONFIRM_LABELS[confirmation.action])}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </WidgetShell>
  );
}
