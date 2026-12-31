"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { Platform } from "next-vibe/platforms/platforms";
import { Main } from "next-vibe/ui/components/main";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import attachmentDownload from "@/documents/attachment/[attachmentId]/download/definition";

export interface AttachmentPageData {
  locale: CountryLanguage;
  attachmentId: string;
  user: JwtPrivatePayloadType;
}

export function AttachmentPageClient({
  locale,
  attachmentId,
  user,
}: AttachmentPageData): JSX.Element {
  const logger = useLogger();
  return (
    <Main className="mx-auto w-full max-w-3xl px-4 py-8">
      <EndpointsPage
        logger={logger}
        endpoint={attachmentDownload}
        locale={locale}
        user={user}
        platform={Platform.NEXT_PAGE}
        endpointOptions={{ read: { urlPathParams: { attachmentId } } }}
      />
    </Main>
  );
}
