"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import type { JSX, ReactNode } from "react";
import { useForm } from "react-hook-form";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import {
  NavigationStackProvider,
  useNavigationStack,
} from "../hooks/use-navigation-stack";
import type { EndpointFormValues, ReactWidgetContext } from "./react-types";
import { WidgetContextProvider } from "./WidgetContextProvider";

interface WidgetIslandProps {
  /** Whose fields and texts the parts inside see. */
  endpoint: CreateApiEndpointAny;
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
  children: ReactNode;
}

/** A widget context for parts of widgets used outside an endpoint's own page. */
export function WidgetIsland(props: WidgetIslandProps): JSX.Element {
  return (
    <NavigationStackProvider>
      <IslandContext {...props} />
    </NavigationStackProvider>
  );
}

function IslandContext({
  endpoint,
  locale,
  user,
  platform,
  children,
}: WidgetIslandProps): JSX.Element {
  const logger = useLogger();
  const navigation = useNavigationStack();
  const form = useForm<EndpointFormValues<CreateApiEndpointAny>>();
  const endpointTranslator = endpoint.scopedTranslation.scopedT(locale);
  const context: ReactWidgetContext<CreateApiEndpointAny> = {
    locale,
    isInteractive: true,
    user,
    logger,
    platform,
    endpointFields: endpoint.fields,
    disabled: false,
    response: undefined,
    navigation,
    endpoint,
    t: (key, params): TranslatedKeyType => endpointTranslator.t(key, params),
    form,
  };
  return (
    <WidgetContextProvider context={context}>{children}</WidgetContextProvider>
  );
}
