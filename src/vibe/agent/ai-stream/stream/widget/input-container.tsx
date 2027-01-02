"use client";

import { platform } from "next-vibe/core/env-client";
import type { DivRefObject } from "next-vibe/ui/components/div";
import { Div } from "next-vibe/ui/components/div";
import { useSafeAreaInsets } from "next-vibe/ui/hooks/use-safe-area-insets";
import type { JSX } from "react";

import { useReadsByShareLink } from "../../../chat/hooks/context";
import { useChatNavigationStore } from "../../../chat/hooks/use-chat-navigation-store";
import { ModelChoiceContext } from "../../../chat/settings/hooks";
import { ThreadSelectionProvider } from "../../../chat/settings/thread-selection-provider";
import { ChatCompactionNotice } from "../../compaction/widget";
import { useModelChoice } from "../hooks/use-model-choice";
import { ChatInput } from "./input";

function ChatInputWithModelChoice(): JSX.Element {
  return (
    <ModelChoiceContext.Provider value={useModelChoice()}>
      <ChatInput />
    </ModelChoiceContext.Provider>
  );
}

interface ChatInputContainerProps {
  inputContainerRef: React.RefObject<DivRefObject | null>;
}

/**
 * Container wrapper for the chat input component.
 * Handles positioning, safe area insets, and pointer events for web/native.
 *
 * On web: Absolutely positioned at bottom with pointer-events management
 * On native: Regular flex layout with safe area bottom padding
 */
export function ChatInputContainer({
  inputContainerRef,
}: ChatInputContainerProps): JSX.Element {
  const insets = useSafeAreaInsets();
  const onlyReads = useReadsByShareLink(
    useChatNavigationStore((s) => s.activeThreadId),
  );

  return (
    <Div
      ref={inputContainerRef}
      className={
        platform.isReactNative
          ? "w-full z-20"
          : "absolute bottom-0 left-0 right-0 z-20 pointer-events-none"
      }
    >
      {!onlyReads && (
        <Div
          style={
            platform.isReactNative
              ? { paddingBottom: insets.bottom || 16 }
              : undefined
          }
        >
          <Div
            className={
              platform.isReactNative
                ? "max-w-3xl mx-auto px-3 sm:px-4 md:px-8 lg:px-10"
                : "max-w-3xl mx-auto px-3 sm:px-4 md:px-8 lg:px-10 pointer-events-auto"
            }
          >
            <ChatCompactionNotice />
            <ThreadSelectionProvider>
              <ChatInputWithModelChoice />
            </ThreadSelectionProvider>
          </Div>
        </Div>
      )}
    </Div>
  );
}
