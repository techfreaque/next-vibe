// CLI/MCP: render markdown content as plain text - no syntax highlighting,
// no copy buttons, no modals. Strip formatting and pass content through.

import { Text } from "ink";
import type { JSX, ReactNode } from "react";

import type {
  ChatAnswerFilesProps,
  MarkdownProps,
} from "../../web/components/markdown";
import { splitFencedCode } from "../../web/lib/markdown-blocks";

export function ChatAnswerFiles({ children }: ChatAnswerFilesProps): ReactNode {
  return children;
}

export type { MarkdownProps } from "../../web/components/markdown";

/** Code keeps every character; only the text around it loses its marks. */
function plainText(content: string): string {
  const answer = content
    // Remove think blocks (tags + content), an unclosed trailing block
    // (still streaming / interrupted) and orphaned closing tags
    .replaceAll(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<think>[\s\S]*$/i, "")
    .replaceAll(/<\/think>/gi, "");
  return splitFencedCode(answer)
    .map(({ text, language }) =>
      language === undefined ? stripMarkdown(text) : text,
    )
    .join("\n\n");
}

function stripMarkdown(content: string): string {
  return (
    content
      // Remove Chat tags but keep content
      .replaceAll(/<Chat>([\s\S]*?)<\/Chat>/gi, "$1")
      // Remove headings markers
      .replaceAll(/^#{1,6}\s+/gm, "")
      // Remove bold/italic
      .replaceAll(/\*{1,3}([^*]+)\*{1,3}/g, "$1")
      // Underscore emphasis only at word edges: snake_case names and file
      // names (run_code, country_list.csv) keep their underscores.
      .replaceAll(/(?<!\w)_{1,3}([^_\n]+)_{1,3}(?!\w)/g, "$1")
      // Remove inline code backticks
      .replaceAll(/`([^`]+)`/g, "$1")
      // Remove blockquote markers
      .replaceAll(/^>\s+/gm, "")
      // Remove horizontal rules
      .replaceAll(/^[-*_]{3,}\s*$/gm, "")
      // Remove image syntax
      .replaceAll(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      // Remove link syntax but keep text
      .replaceAll(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .trim()
  );
}

export function Markdown({ content }: MarkdownProps): JSX.Element {
  const plain = plainText(content);
  return <Text>{plain}</Text>;
}

// Re-export CodeBlock and CodeSnippet as text-only versions
export function CodeBlock({
  code,
}: {
  code: string;
  language: string;
  minimal?: boolean;
}): JSX.Element {
  return <Text>{code}</Text>;
}

export function CodeSnippet({
  code,
}: {
  code: string;
  language: string;
  filename?: string;
  variant?: "bare" | "card" | "file";
  size?: "sm" | "md";
  noCopy?: boolean;
}): JSX.Element {
  return <Text>{code}</Text>;
}

/** No server render on this platform: nothing to budget. */
export function ServerRenderBudget({
  children,
}: {
  messages: readonly { id: string; content: string | null }[];
  children: ReactNode;
}): JSX.Element {
  return <>{children}</>;
}
