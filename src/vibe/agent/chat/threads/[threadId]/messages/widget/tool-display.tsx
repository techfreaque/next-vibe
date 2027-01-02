"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type {
  ApprovedRequest,
  ToolDecision,
} from "next-vibe/execute-tool/tool-confirmation";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { ErrorBoundary } from "next-vibe/ui/components/error-boundary";
import { Span } from "next-vibe/ui/components/span";
import { scopedTranslation as hooksTranslation } from "next-vibe/unified-ui/hooks/i18n";
import type { JSX } from "react";
import { memo } from "react";

import type { ToolCall } from "../../../../db";
import { ToolCallRenderer, type ToolCardPart } from "./tool-call-renderer";
import type { ToolDefinitions } from "./tool-definitions";

/**
 * Tool Display Props
 */
interface ToolDisplayProps {
  logger: EndpointLogger;
  /** Single tool call to display (each TOOL message has exactly one tool call) */
  toolCall: ToolCall;
  /** Current locale for translations */
  locale: CountryLanguage;
  /** Thread ID */
  threadId: string;
  /** Message ID for collapse state tracking */
  messageId: string;
  /** Collapse state management callbacks */
  collapseState?: {
    isCollapsed: (
      key: {
        messageId: string;
        sectionType: "thinking" | "tool";
        sectionIndex: number;
      },
      autoCollapsed: boolean,
    ) => boolean;
    toggleCollapse: (
      key: {
        messageId: string;
        sectionType: "thinking" | "tool";
        sectionIndex: number;
      },
      currentState: boolean,
    ) => void;
  };
  user: JwtPayloadType;
  /** Override the platform used for definition loading */
  platformOverride?: Platform;
  /** Optional batch mode handlers */
  onConfirm?: (approved: ApprovedRequest | undefined) => void;
  onCancel?: () => void;
  defaultOpen?: boolean;
  /** Decision state for batch mode */
  decision?: ToolDecision;
  /** Set for a call that stands open in the answer: which half this is. */
  part?: ToolCardPart;
  definitions?: ToolDefinitions;
}

/**
 * Tool Display Component
 *
 * Renders a single tool call using the unified-interface widget system via ToolCallRenderer.
 * This component is a thin wrapper that creates the widget render context and
 * delegates all rendering logic to ToolCallRenderer.
 *
 * **Architecture**:
 * - Uses definition-driven UI from unified-interface system
 * - Each TOOL message has exactly one tool call (singular, not array)
 * - Request fields (args) and response fields (result) are rendered using WidgetRenderer
 * - All widget types (LINK_LIST, DATA_TABLE, etc.) are supported
 *
 * **UX Behavior**:
 * - Tool calls are COLLAPSED by default when streaming in
 * - Users can toggle open/closed manually
 * - Once toggled, state is preserved in collapseState
 *
 * @param props - Component props
 * @returns Rendered tool call or null if no tool call
 */
export const ToolDisplay = memo(function ToolDisplay({
  toolCall,
  locale,
  user,
  platformOverride,
  threadId,
  messageId,
  collapseState,
  onConfirm,
  onCancel,
  defaultOpen: defaultOpenProp,
  decision,
  part,
  definitions,
  logger,
}: ToolDisplayProps): JSX.Element | null {
  if (!toolCall) {
    return null;
  }

  const brokenRow = (
    <Div className="rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground">
      <Span className="font-medium">{toolCall.toolName}</Span>{" "}
      <Span className="text-destructive">
        {hooksTranslation.scopedT(locale).t("widgets.toolCall.status.error")}
      </Span>
    </Div>
  );

  // defaultExpanded is declared in each endpoint's definition - no hardcoded list here.
  const defaultOpen = defaultOpenProp ?? part === "result";

  return (
    <Div className="flex flex-col gap-3 mb-3">
      {/* One row that cannot be drawn must not take its whole chat box down. */}
      <ErrorBoundary locale={locale} fallback={brokenRow}>
        <ToolCallRenderer
          toolCall={toolCall}
          locale={locale}
          defaultOpen={defaultOpen}
          threadId={threadId}
          messageId={messageId}
          toolIndex={part === "result" ? 1 : 0}
          part={part}
          definitions={definitions}
          collapseState={collapseState}
          user={user}
          platformOverride={platformOverride}
          onConfirm={onConfirm}
          onCancel={onCancel}
          decision={decision}
          logger={logger}
        />
      </ErrorBoundary>
    </Div>
  );
});
