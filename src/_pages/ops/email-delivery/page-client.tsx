"use client";

import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import { MailListFolder } from "@/messenger/system-mailbox/enum";
import endpoints, {
  SYSTEM_MAIL_INBOX_DEFAULTS,
} from "@/messenger/system-mailbox/inbox/definition";

import type { OperatorPageData } from "../context";

export function OperatorEmailDeliveryPageClient(
  context: OperatorPageData,
): JSX.Element {
  const logger = useLogger();
  return (
    <Div className="mx-auto w-full max-w-6xl px-4 py-8">
      <EndpointsPage
        {...context}
        logger={logger}
        endpoint={endpoints}
        endpointOptions={{
          read: {
            initialState: {
              ...SYSTEM_MAIL_INBOX_DEFAULTS,
              folder: MailListFolder.INBOX,
              search: "mailer-daemon",
            },
          },
        }}
      />
    </Div>
  );
}
