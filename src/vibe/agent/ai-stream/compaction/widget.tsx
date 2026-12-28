"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  onChannelResync,
  subscribeToChannel,
} from "next-vibe/realtime/client/client";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useEffect, useState } from "react";
import { z } from "zod";

import { useChatNavigationStore } from "../../chat/hooks/use-chat-navigation-store";
import { NO_SKILL_ID } from "../../skills/constants";
import {
  COMPACTION_NOTICE_EVENT,
  type CompactionNotice,
  compactionNoticeChannel,
  compactionNoticeSchema,
} from "../compaction-notice";
import {
  INCOGNITO_PAGE_CONTACT_EVENT,
  incognitoPageContactChannel,
} from "../incognito-page-contact";
import definitions from "./definition";
import { scopedTranslation } from "./i18n";

const payloadSchema = z.union([
  z.object({ notice: compactionNoticeSchema }),
  z.object({ id: z.uuid() }),
]);

export function ChatCompactionNotice(): JSX.Element | null {
  const threadId = useChatNavigationStore((state) => state.activeThreadId);
  const rootFolderId = useChatNavigationStore(
    (state) => state.currentRootFolderId,
  );
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const incognitoContact =
    rootFolderId === DefaultFolderId.INCOGNITO &&
    threadId &&
    z.uuid().safeParse(threadId).success
      ? incognitoPageContactChannel(
          user.isPublic ? user.leadId : user.id,
          threadId,
        )
      : null;
  useEffect(() => {
    if (!incognitoContact) {
      return undefined;
    }
    return subscribeToChannel(
      incognitoContact,
      INCOGNITO_PAGE_CONTACT_EVENT,
      () => undefined,
      locale,
      logger,
      undefined,
      user.isPublic,
    );
  }, [incognitoContact, locale, logger, user.isPublic]);

  if (
    user.isPublic ||
    rootFolderId === DefaultFolderId.BACKGROUND ||
    rootFolderId === DefaultFolderId.REMOTE ||
    !threadId ||
    !z.uuid().safeParse(threadId).success
  ) {
    return null;
  }
  const channel = compactionNoticeChannel(user.id, threadId);
  return (
    <ConnectedNotice key={channel} channel={channel} threadId={threadId} />
  );
}

function ConnectedNotice({
  channel,
  threadId,
}: {
  channel: string;
  threadId: string;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const [notice, setNotice] = useState<CompactionNotice | null>(null);
  useEffect(() => {
    const offResync = onChannelResync(channel, () => setNotice(null));
    const unsubscribe = subscribeToChannel(
      channel,
      COMPACTION_NOTICE_EVENT,
      (event) => {
        const payload = payloadSchema.safeParse(event.payload);
        if (!payload.success) {
          return;
        }
        const update = payload.data;
        if ("notice" in update) {
          setNotice(update.notice);
        } else {
          setNotice((current) => (current?.id === update.id ? null : current));
        }
      },
      locale,
      logger,
    );
    return (): void => {
      offResync();
      unsubscribe();
    };
  }, [channel, locale, logger]);

  return notice ? (
    <NoticeActions key={notice.id} threadId={threadId} notice={notice} />
  ) : null;
}

function NoticeActions({
  threadId,
  notice,
}: {
  threadId: string;
  notice: CompactionNotice;
}): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { push } = useWidgetNavigation();
  const { t } = scopedTranslation.scopedT(locale);
  const { create } = useEndpoint(definitions, {}, logger, user);
  const [failed, setFailed] = useState(false);

  const choose = (saveState: boolean): void => {
    setFailed(false);
    create.form.reset({ threadId, id: notice.id, saveState });
    void create.submitForm({ onError: () => setFailed(true) });
  };

  const openSettings = async (): Promise<void> => {
    if (notice.favoriteId) {
      const { default: favorite } =
        await import("../../skills/favorites/[id]/definition");
      push(favorite.PATCH, {
        urlPathParams: { id: notice.favoriteId },
        prefillFromGet: true,
        getEndpoint: favorite.GET,
      });
    } else if (notice.skillId && notice.skillId !== NO_SKILL_ID) {
      const { default: skill } = await import("../../skills/[id]/definition");
      push(skill.GET, { urlPathParams: { id: notice.skillId } });
    } else {
      const { default: favorites } =
        await import("../../skills/favorites/definition");
      push(favorites.GET);
    }
  };

  return (
    <Div
      className="mb-2 flex w-full flex-row flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl border border-border bg-background px-3 py-2"
      data-testid="chat-compaction-notice"
    >
      <Div className="min-w-0 flex-1 basis-52">
        <P className="text-sm font-medium">{t("notice.title")}</P>
        <P className="text-xs text-muted-foreground">{t("notice.body")}</P>
        <Div className="flex flex-row flex-wrap items-center gap-x-2">
          <P className="text-xs text-muted-foreground">
            {t("notice.threshold", {
              tokens: new Intl.NumberFormat(toIntlLocale(locale)).format(
                notice.threshold,
              ),
            })}
          </P>
          <Button
            type="button"
            variant="link"
            size="sm"
            className="h-auto p-0"
            onClick={openSettings}
          >
            {t("notice.change")}
          </Button>
        </Div>
        {failed && (
          <P className="text-xs text-destructive">{t("notice.chooseFailed")}</P>
        )}
      </Div>
      <Div className="flex flex-row flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => choose(true)}
          disabled={create.isSubmitting}
        >
          {t("notice.save")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => choose(false)}
          disabled={create.isSubmitting}
        >
          {t("notice.shorten")}
        </Button>
      </Div>
    </Div>
  );
}
