"use client";

/**
 * A subscription run as the owner sees it: the real user bubble, the real
 * assistant message and its real owner usage footer (source, $0 cash cost,
 * list value, observed share of the weekly quota). Rendered read-only inside
 * the story mock chat provider; nothing here calls an API.
 */

import { GroupedAssistantMessage } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/grouped-assistant-message";
import type { MessageGroup } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/message-grouping";
import { StaticUserMessageBubble } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/user-message-bubble";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type {
  JwtPayloadType,
  JWTPublicPayloadType,
} from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import type { JSX } from "react";
import { useMemo } from "react";

import { mkAssistantMsg, mkUserMsg } from "../_components/demo-messages";
import { MockChatProvider } from "../_components/mock-chat-provider";
import { RECEIPT_MODEL_ID } from "./subscription-models";

const THREAD_ID = "demo-self-host-receipt";
/** The question bubble's author: a guest, so its hooks never call private APIs. */
const DEMO_VISITOR: JWTPublicPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-0000-0000-000000000000",
  roles: [UserPermissionRole.PUBLIC],
};
/** The owner: admins see the usage footer. Read-only, so nothing is fetched as them. */
const DEMO_OWNER: JwtPayloadType = {
  id: "00000000-0000-0000-0000-000000000000",
  isPublic: false,
  leadId: "00000000-0000-0000-0000-000000000000",
  roles: [UserPermissionRole.ADMIN],
};

export function SubscriptionReceipt({
  locale,
  question,
  answer,
  listValueUsd,
}: {
  locale: CountryLanguage;
  question: string;
  answer: string;
  listValueUsd: number;
}): JSX.Element {
  const logger = useLogger();
  const userMsg = useMemo(
    () =>
      mkUserMsg({ id: "receipt-user", threadId: THREAD_ID, content: question }),
    [question],
  );
  const group = useMemo(
    (): MessageGroup => ({
      primary: mkAssistantMsg("receipt-answer", THREAD_ID, "receipt", answer, {
        model: RECEIPT_MODEL_ID,
        usageMeter: {
          "7d6c3c1e-2b0a-4f4e-9a51-3f1f0c6b8a01": {
            id: "7d6c3c1e-2b0a-4f4e-9a51-3f1f0c6b8a01",
            source: { kind: "subscription", provider: "codex" },
            cashCost: { basis: "subscription", usd: 0 },
            listValue: { basis: "listed-tariff", usd: listValueUsd },
            settlement: "completed-turn",
            evidence: {
              provider: "codex",
              providerModel: null,
              upstreamProvider: null,
              requestCount: 1,
              providerRequestIds: [],
              attempts: [],
              nativeReportedUsd: null,
              // Recorded Codex receipts measure the account's weekly window in
              // whole percent (before/after snapshots); a turn this size reads 0.
              quotaShare: {
                kind: "account-window-change",
                weeklyPercent: 0,
                fiveHourPercent: 0,
                before: null,
                after: null,
              },
            },
          },
        },
      }),
      continuations: [],
      sequenceId: "receipt",
    }),
    [answer, listValueUsd],
  );

  return (
    <MockChatProvider>
      <Div className="space-y-1 px-4 pt-4 md:px-5 md:pt-5">
        <StaticUserMessageBubble
          message={userMsg}
          locale={locale}
          logger={logger}
          rootFolderId={DefaultFolderId.PRIVATE}
          user={DEMO_VISITOR}
        />
        <GroupedAssistantMessage
          group={group}
          locale={locale}
          logger={logger}
          readOnly
          showAuthor
          platformOverride={Platform.CLI}
          onAnswerAsModel={null}
          collapseState={null}
          rootFolderId={DefaultFolderId.PRIVATE}
          user={DEMO_OWNER}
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
