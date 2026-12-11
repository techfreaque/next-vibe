"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import supportTicketDefinition from "@/contact/tickets/[ticketId]/definition";
import supportTicketAdminDefinition from "@/contact/tickets/admin/[ticketId]/definition";

import { SupportPageFrame } from "../page-client";

export interface SupportTicketPageData {
  locale: CountryLanguage;
  ticketId: string;
  /** Access token from the ticket mail link, "" without one. */
  token: string;
  user: JwtPayloadType;
  isAdmin: boolean;
  platform: Platform;
}

export function SupportTicketPageClient({
  locale,
  ticketId,
  token,
  user,
  isAdmin,
  platform,
}: SupportTicketPageData): JSX.Element {
  const logger = useLogger();
  return (
    <SupportPageFrame locale={locale} user={user}>
      {isAdmin ? (
        <EndpointsPage
          logger={logger}
          endpoint={{ GET: supportTicketAdminDefinition.GET }}
          user={user}
          locale={locale}
          platform={platform}
          endpointOptions={{ read: { urlPathParams: { ticketId } } }}
        />
      ) : (
        <EndpointsPage
          logger={logger}
          endpoint={supportTicketDefinition}
          user={user}
          locale={locale}
          platform={platform}
          endpointOptions={{
            read: {
              urlPathParams: { ticketId },
              ...(token ? { initialState: { token } } : {}),
            },
          }}
        />
      )}
    </SupportPageFrame>
  );
}
