/**
 * Markdown Component for React Native
 * TODO: Implement markdown rendering using react-native-markdown-display or similar
 * Currently renders plain text, with fenced code in its box
 */
import { memo, type ReactNode } from "react";
import { Text as RNText, View } from "react-native";

import { cn } from "../../../unified-ui/_shared/cn";
// Import all public types from web version (web is source of truth)
import type {
  ChatAnswerFilesProps,
  MarkdownProps,
} from "../../web/components/markdown";
import { splitFencedCode } from "../../web/lib/markdown-blocks";
import { applyStyleType } from "../../web/utils/style-type";
import { convertCSSToViewStyle } from "../utils/style-converter";

export function ChatAnswerFiles({
  children,
}: ChatAnswerFilesProps): React.JSX.Element {
  return <>{children}</>;
}

export const CodeBlock = memo(function CodeBlock({
  code,
}: {
  code: string;
  language: string;
}): React.JSX.Element {
  return (
    <View className="rounded-lg bg-slate-900 p-4">
      <RNText className="text-xs font-mono text-slate-300">{code}</RNText>
    </View>
  );
});

export const CodeSnippet = memo(function CodeSnippet({
  code,
  filename,
  variant = "card",
}: {
  code: string;
  language: string;
  filename?: string;
  variant?: "bare" | "card" | "file";
  size?: "sm" | "md";
  noCopy?: boolean;
}): React.JSX.Element {
  if (variant === "bare") {
    return (
      <View className="rounded-md bg-slate-950 px-3 py-2">
        <RNText className="text-xs font-mono text-slate-300">{code}</RNText>
      </View>
    );
  }
  return (
    <View className="overflow-hidden rounded-xl border border-border/40 bg-slate-950">
      {filename && (
        <View className="border-b border-border/30 bg-slate-900/60 px-4 py-1.5">
          <RNText className="text-[11px] font-mono text-slate-400">
            {filename}
          </RNText>
        </View>
      )}
      <View className="px-4 py-3">
        <RNText className="text-xs font-mono text-slate-300 leading-relaxed">
          {code}
        </RNText>
      </View>
    </View>
  );
});

/** Reasoning (<think> blocks, unclosed or orphaned tags) is not answer text. */
function stripThinking(content: string): string {
  return content
    .replaceAll(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<think>[\s\S]*$/i, "")
    .replaceAll(/<\/think>/gi, "")
    .trim();
}

export const Markdown = memo(function Markdown({
  className,
  style,
  content,
}: MarkdownProps): React.JSX.Element {
  const nativeStyle = style ? convertCSSToViewStyle(style) : undefined;

  return (
    <View
      {...applyStyleType({
        nativeStyle,
        className: cn("flex flex-col gap-2", className),
      })}
    >
      {splitFencedCode(stripThinking(content)).map(
        ({ text, language }, index) =>
          language === undefined ? (
            <RNText key={index} className="text-sm text-foreground">
              {text.trim()}
            </RNText>
          ) : (
            <CodeBlock key={index} code={text} language={language || "text"} />
          ),
      )}
    </View>
  );
});

/** No server render on this platform: nothing to budget. */
export function ServerRenderBudget({
  children,
}: {
  messages: readonly { id: string; content: string | null }[];
  children: ReactNode;
}): React.JSX.Element {
  return <>{children}</>;
}

/** Plain-text markdown renders no links or players: nothing to sign. */
export function MarkdownFileLinkProvider({
  children,
}: {
  children: ReactNode;
}): React.JSX.Element {
  return <>{children}</>;
}
