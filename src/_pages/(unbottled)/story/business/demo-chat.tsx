"use client";

import type { CollapseStateStore } from "next-vibe/agent/chat/threads/[threadId]/messages/hooks/use-collapse-state";
import { GroupedAssistantMessage } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/grouped-assistant-message";
import { StaticUserMessageBubble } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/user-message-bubble";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import type { JSX } from "react";
import { useMemo } from "react";

import {
  mkAssistantMsg,
  mkDemoToolMsg,
  mkUserMsg,
} from "@/_pages/_components/samples/demo-messages";
import { STORY_DEMO_VISITOR } from "@/_pages/_components/samples/demo-visitor";
import { MockChatProvider } from "@/_pages/_components/samples/mock-chat-provider";
import type invoices from "@/payment/invoice/list/definition";

import { businessChatRequest, invoiceDemo } from "./demo-data";
import { scopedTranslation } from "./i18n";

/** Steps and tool calls stay open: the sample is there to show the result. */
const expanded: CollapseStateStore = {
  userOverrides: new Map(),
  isCollapsed: () => false,
  toggleCollapse: () => undefined,
  hasUserOverride: () => false,
  clearOverride: () => undefined,
  clearMessageOverrides: () => undefined,
};

/** The studio owner viewing their own chat: a signed-in customer. */
const STUDIO_OWNER: JwtPayloadType = {
  id: "00000000-0000-0000-0000-000000000000",
  leadId: "00000000-0000-0000-0000-000000000000",
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};

const threadId = "demo-business-chat";
const sequenceId = "business-chat-seq";

/**
 * The real chat thread renderer: a question about open invoices and the
 * invoice tool call it triggers, filled with the sample invoices. No model
 * prose is shown, so nothing is attributed to a model that it did not say.
 */
export function BusinessDemoChat({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  const question = t("sample.chatQuestion");
  const { userMessage, group } = useMemo(() => {
    const tool = mkDemoToolMsg<typeof invoices.GET>({
      id: "business-chat-invoices",
      threadId,
      sequenceId,
      toolCallId: "toolu_business_invoices",
      toolName: "payment-invoice-list",
      args: businessChatRequest,
      result: invoiceDemo,
      executionTime: 140,
    });
    return {
      userMessage: mkUserMsg({
        id: "business-chat-user",
        threadId,
        content: question,
      }),
      group: {
        primary: mkAssistantMsg(
          "business-chat-start",
          threadId,
          sequenceId,
          "",
        ),
        continuations: [tool],
        sequenceId,
      },
    };
  }, [question]);

  return (
    <MockChatProvider>
      <Div className="space-y-1 p-4">
        <StaticUserMessageBubble
          message={userMessage}
          locale={locale}
          logger={logger}
          rootFolderId={DefaultFolderId.PRIVATE}
          user={STORY_DEMO_VISITOR}
        />
        <GroupedAssistantMessage
          group={group}
          locale={locale}
          logger={logger}
          readOnly
          hideActions
          showAuthor
          platformOverride={Platform.CLI}
          onAnswerAsModel={null}
          collapseState={expanded}
          rootFolderId={DefaultFolderId.PRIVATE}
          user={STUDIO_OWNER}
          sendMessage={null}
          ttsAutoplay={false}
          voiceId={undefined}
          onVote={null}
          userVote={null}
          voteScore={0}
        />
      </Div>
    </MockChatProvider>
  );
}
