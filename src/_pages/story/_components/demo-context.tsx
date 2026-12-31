"use client";

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { Platform } from "next-vibe/platforms/platforms";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import type { ReactWidgetContext } from "next-vibe/unified-ui/_shared/react-types";
import { WidgetContextStoreContext } from "next-vibe/unified-ui/_shared/use-widget-context";
import { createWidgetContextStore } from "next-vibe/unified-ui/_shared/widget-context-store";
import type { UseNavigationStackReturn } from "next-vibe/unified-ui/hooks/use-navigation-stack";
import type { JSX, ReactNode } from "react";
import { useMemo } from "react";
import { useForm } from "react-hook-form";

import { STORY_DEMO_VISITOR } from "./demo-visitor";

const sampleNavigation: UseNavigationStackReturn = {
  push: () => undefined,
  pop: () => undefined,
  replace: () => undefined,
  stack: [],
  canGoBack: false,
  current: null,
  isPushPending: false,
};

/** Shows the real widget of an endpoint, filled with sample data. */
export function DemoContext<TEndpoint extends CreateApiEndpointAny>({
  endpoint,
  data,
  locale,
  responseOnly = true,
  children,
}: {
  endpoint: TEndpoint;
  data: NoInfer<TEndpoint["types"]["ResponseOutput"]>;
  locale: CountryLanguage;
  /** Off for widgets whose response-only view is the plain text for agents. */
  responseOnly?: boolean;
  children: ReactNode;
}): JSX.Element {
  const logger = useLogger();
  const form = useForm();
  const store = useMemo(() => {
    const translation = endpoint.scopedTranslation.scopedT(locale);
    return createWidgetContextStore<
      CreateApiEndpointAny,
      ReactWidgetContext<CreateApiEndpointAny>
    >({
      locale,
      platform: Platform.NEXT_PAGE,
      user: STORY_DEMO_VISITOR,
      logger,
      endpoint,
      endpointFields: endpoint.fields,
      t: (key, params) => translation.t(key, params),
      form,
      response: success(data),
      isInteractive: false,
      disabled: true,
      responseOnly,
      navigation: sampleNavigation,
    });
  }, [data, endpoint, form, locale, logger, responseOnly]);

  return (
    <WidgetContextStoreContext.Provider value={store}>
      {children}
    </WidgetContextStoreContext.Provider>
  );
}
