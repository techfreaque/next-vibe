"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { ServerDrawn } from "next-vibe/unified-ui/_shared/server-drawn";
import { type JSX, use } from "react";

import type { ChatMessage } from "../../../../db";
import type { CollapseStateStore } from "../hooks/use-collapse-state";
import type { ToolStep } from "./details-display";
import { getCalledTools, type ToolDefinitions } from "./tool-call-view";
import { ToolDisplay } from "./tool-display";
import { loadTools } from "./tool-loading";

interface ResultBoxProps {
  step: ToolStep<ChatMessage>;
  /** What the browser has loaded so far. */
  definitions: ToolDefinitions;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  platformOverride: Platform | null;
  collapseState: CollapseStateStore | null;
}

/** The result of a call, open in the answer: there with the text around it. */
export function ResultBox(props: ResultBoxProps): JSX.Element {
  const ready = getCalledTools(props.step.toolCall).every((name) =>
    props.definitions.has(name),
  );
  return (
    <ServerDrawn ready={ready}>
      {ready ? <Box {...props} /> : <BoxOnServer {...props} />}
    </ServerDrawn>
  );
}

/** The server has no effect that loads the tools: it waits for them here. */
function BoxOnServer(props: ResultBoxProps): JSX.Element | null {
  const { step, locale, user, logger, platformOverride } = props;
  const names = getCalledTools(step.toolCall);
  const definitions = use(
    loadTools(names, {
      locale,
      user,
      logger,
      platform: platformOverride ?? Platform.NEXT_PAGE,
    }),
  );
  return names.every((name) => definitions.has(name)) ? (
    <Box {...props} definitions={definitions} />
  ) : null;
}

function Box({
  step,
  definitions,
  locale,
  user,
  logger,
  platformOverride,
  collapseState,
}: ResultBoxProps): JSX.Element {
  return (
    <ToolDisplay
      toolCall={step.toolCall}
      locale={locale}
      user={user}
      platformOverride={platformOverride ?? undefined}
      threadId={step.message.threadId}
      messageId={step.message.id}
      collapseState={collapseState ?? undefined}
      part="result"
      definitions={definitions}
      logger={logger}
    />
  );
}
