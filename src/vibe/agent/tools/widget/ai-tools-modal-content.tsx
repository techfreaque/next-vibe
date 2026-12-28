"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { ChatToolNavigationContext } from "next-vibe/help-tool/chat-tool-navigation-context";
import type { HelpGetRequestInput } from "next-vibe/help-tool/definition";
import helpDefinitions from "next-vibe/help-tool/definition";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Zap } from "next-vibe/ui/components/icons/Zap";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { useWidgetLogger } from "next-vibe/unified-ui/_shared/use-widget-context";
import { RootWidgetSuspenseContext } from "next-vibe/unified-ui/_shared/widget-suspense";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { type JSX, Suspense } from "react";

import { scopedTranslation } from "next-vibe/help-tool/shell/i18n";

interface AIToolsModalContentProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
  context?: Pick<
    HelpGetRequestInput,
    "chatRootFolderId" | "chatFavoriteId" | "chatSkillId"
  >;
}

/**
 * AI Tools Modal Content
 * Renders the help endpoint widget (HelpToolsWidget) inside a dialog.
 * All tool toggle/search/navigation logic lives in the widget.
 */
export function AIToolsModalContent({
  locale,
  user,
  platform,
  context,
}: AIToolsModalContentProps): JSX.Element {
  const logger = useWidgetLogger();
  const { t: toolsT } = scopedTranslation.scopedT(locale);

  return (
    <DialogContent className="flex h-[min(85dvh,48rem)] w-[min(96vw,56rem)] max-w-4xl flex-col gap-0 overflow-hidden p-0">
      <DialogHeader className="shrink-0 border-b px-4 pb-4 pt-5 sm:px-6">
        <DialogTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          {toolsT("modal.title")}
        </DialogTitle>
        <DialogDescription>{toolsT("modal.description")}</DialogDescription>
      </DialogHeader>

      <ChatToolNavigationContext.Provider value>
        <Suspense
          fallback={
            <LoadingBlock announce message={toolsT("widget.loadingTools")} />
          }
        >
          <RootWidgetSuspenseContext.Provider value>
            <EndpointsPage
              logger={logger}
              endpoint={helpDefinitions}
              locale={locale}
              user={user}
              platform={platform}
              endpointOptions={{
                read: {
                  initialState: { statsFilter: "chatPinned", ...context },
                  formOptions: { persistForm: false, autoSubmit: false },
                  queryOptions: {
                    staleTime: 60 * 1000,
                    refetchOnWindowFocus: false,
                  },
                },
              }}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            />
          </RootWidgetSuspenseContext.Provider>
        </Suspense>
      </ChatToolNavigationContext.Provider>
    </DialogContent>
  );
}
