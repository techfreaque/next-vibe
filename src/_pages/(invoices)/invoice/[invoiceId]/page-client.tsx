"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import { SITE_CONTAINER } from "@/_pages/(unbottled)/story/constants";
import invoicePublicViewEndpoints from "@/payment/invoice/[invoiceId]/public-view/definition";

export interface InvoicePageData {
  locale: CountryLanguage;
  invoiceId: string;
  token: string;
  viewer: JwtPayloadType;
  platform: Platform;
}

export function InvoicePublicPage({
  locale,
  invoiceId,
  token,
  viewer,
  platform,
}: InvoicePageData): JSX.Element {
  const logger = useLogger();
  return (
    <Div className={cn(SITE_CONTAINER, "flex justify-center py-10")}>
      <Div className="w-full max-w-2xl">
        <EndpointsPage
          logger={logger}
          endpoint={invoicePublicViewEndpoints}
          locale={locale}
          user={viewer}
          platform={platform}
          endpointOptions={{
            read: {
              urlPathParams: { invoiceId },
              initialState: { token },
            },
          }}
        />
      </Div>
    </Div>
  );
}
