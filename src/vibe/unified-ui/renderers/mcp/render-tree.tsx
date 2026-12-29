import { QueryClientProvider } from "@tanstack/react-query";
import type { JSX } from "react";

import type { AgentEnvAvailability } from "../../../agent/availability/env-availability";
import { AgentAvailabilityProvider } from "../../../agent/availability/env-availability-store";
import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { WidgetData } from "../../../core/utils/json";
import type { JwtPayloadType } from "../../../identity/auth/types";
import { LoggerContext } from "../../../logger/context";
import type { EndpointLogger } from "../../../logger/types";
import { Platform } from "../../../platforms/platforms";
import { queryClient } from "../../hooks/store";
import { NavigationStackProvider } from "../../hooks/use-navigation-stack";
import { EndpointRenderer } from "../web/EndpointRenderer";

export function McpRenderTree({
  endpoint,
  locale,
  data,
  logger,
  user,
  availability,
}: {
  endpoint: CreateApiEndpointAny;
  locale: CountryLanguage;
  data: WidgetData;
  logger: EndpointLogger;
  user: JwtPayloadType;
  /** Computed by the async caller — this tree renders synchronously. */
  availability: AgentEnvAvailability;
}): JSX.Element {
  return (
    <QueryClientProvider client={queryClient}>
      <LoggerContext.Provider value={logger}>
        <AgentAvailabilityProvider availability={availability}>
          <NavigationStackProvider>
            <EndpointRenderer
              endpoint={endpoint}
              locale={locale}
              data={data}
              logger={logger}
              user={user}
              response={{ success: true, data }}
              responseOnly={true}
              platform={Platform.MCP}
            />
          </NavigationStackProvider>
        </AgentAvailabilityProvider>
      </LoggerContext.Provider>
    </QueryClientProvider>
  );
}
