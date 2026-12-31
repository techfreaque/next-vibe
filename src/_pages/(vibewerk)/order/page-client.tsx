"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { Platform } from "next-vibe/platforms/platforms";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import mineDefinition, {
  type CloudMineResponse,
} from "../cloud/mine/definition";
import orderDefinition, {
  type CloudOrderRequest,
} from "../cloud/order/definition";

export function OrderPageClient({
  locale,
  user,
  mine,
  prefill,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  mine?: CloudMineResponse;
  prefill?: Partial<CloudOrderRequest>;
}): JSX.Element {
  const logger = useLogger();
  return mine ? (
    <EndpointsPage
      endpoint={{ GET: mineDefinition.GET }}
      locale={locale}
      user={user}
      logger={logger}
      platform={Platform.NEXT_PAGE}
      endpointOptions={{ read: { initialData: mine } }}
    />
  ) : (
    <EndpointsPage
      endpoint={orderDefinition}
      locale={locale}
      user={user}
      logger={logger}
      platform={Platform.NEXT_PAGE}
      endpointOptions={{
        create: {
          initialState: prefill,
          formOptions: { persistForm: false },
        },
      }}
    />
  );
}
