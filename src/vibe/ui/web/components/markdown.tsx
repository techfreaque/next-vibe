"use client";

import {
  mediaDownloadHref,
  namedMediaDownloadLink,
  sanitizeDownloadName,
} from "next-vibe/agent/chat/storage/download-name";
import { withAttachmentLinkVia } from "next-vibe/agent/chat/storage/signed-file-url-params";
import {
  isStorageUrl,
  parseStorageFileRef,
} from "next-vibe/agent/chat/storage/storage-url";
import { SignedChatFileLink } from "next-vibe/agent/chat/storage/use-signed-file-url";
import { displayReasoningText } from "next-vibe/agent/chat/threads/[threadId]/messages/reasoning-content";
import { useImageLoadRetry } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/use-image-load-retry";
import { scopedTranslation as mediaHistoryTranslation } from "next-vibe/agent/media/media-studio/history/i18n";
import { attachmentTargetTag } from "next-vibe/logger/attachment-target";
import {
  recordMarkdownImageFallback,
  recordUnavailableMediaFallback,
} from "next-vibe/logger/client-context";
import { LoggerContext } from "next-vibe/logger/context";
import { resourceTiming } from "next-vibe/logger/resource-diagnostics";
import { Brain } from "next-vibe/ui/components/icons/Brain";
import { Check } from "next-vibe/ui/components/icons/Check";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { Download } from "next-vibe/ui/components/icons/Download";
import { ExternalLink } from "next-vibe/ui/components/icons/ExternalLink";
import { ExternalLink as ExternalLinkComponent } from "next-vibe/ui/components/link";
import { Video } from "next-vibe/ui/components/video";
import { getCurrentOrigin, getCurrentUrl } from "next-vibe/ui/lib/location";
import type {
  ComponentProps,
  Context,
  CSSProperties,
  JSX,
  ReactNode,
} from "react";
import React, {
  createContext,
  memo,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { nightOwl as atomDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import { z } from "zod";

import { useTranslation } from "../../../core/i18n/core/client";
import { cn } from "../../../unified-ui/_shared/cn";
import { useLogger } from "../hooks/use-logger";
import { scopedTranslation } from "../i18n";
import { copyToClipboard } from "../lib/clipboard";
import { inlineCodeLinkUrl } from "../lib/inline-code-url";
import { splitMarkdownBlocks } from "../lib/markdown-blocks";
import { type CodeChunk, splitCodeChunks } from "../lib/markdown-code-chunks";
import { rehypeCortexLinks } from "../lib/markdown-cortex-links";
import {
  isIncompleteMarkdownUploadPath,
  isRenderableMarkdownMediaSrc,
} from "../lib/markdown-media";
import type { StyleType } from "../utils/style-type";
import {
  CortexMarkdownFiles,
  CortexMarkdownLink,
  CortexMessage,
  CortexOthersMessages,
} from "./markdown-cortex-links";

// Constants for non-translatable values
const DECORATIVE_QUOTE = String.fromCodePoint(0x201c); // Left double quotation mark
/** Fence names with signs in them, as the highlighter calls them. */
const HIGHLIGHTER_LANGUAGES: ReadonlyMap<string, string> = new Map([
  ["c++", "cpp"],
  ["c#", "csharp"],
  ["f#", "fsharp"],
  ["objective-c", "objectivec"],
]);
const CODE_BLOCK_BG_COLOR = "rgb(30 41 59)"; // Slate-800 background
/**
 * Prism tokenizes synchronously (~7 ms per 1,000 chars on the server). Larger
 * blocks render plain on the server and in the hydration pass, then highlight
 * in the browser: a threads page holding ~250 KB of code froze the S2 server
 * for 1.9 s per render (prod renderer pauses 12-19 06:42-06:43, hot frames
 * react-syntax-highlighter).
 */
const SERVER_HIGHLIGHT_MAX_CHARS = 8_000;
/**
 * Above this one Prism pass would freeze the tab, so the block highlights in
 * line-aligned chunks of at most SERVER_HIGHLIGHT_MAX_CHARS, one browser task
 * per chunk, with continuous line numbers. Before, such blocks stayed plain
 * gray without line numbers while smaller ones were colored, so a coding
 * thread alternated between the two looks (prod 2026-12-19 T-158: answers of
 * 55k and 93k chars of code).
 */
const HIGHLIGHT_MAX_CHARS = 32_000;
/**
 * The per-block limit alone does not bound a render: a page of many blocks
 * just under it tokenizes them all in one synchronous pass. Message lists
 * pass their contents to `ServerRenderBudget`; past this total of
 * fenced code (~110 ms of Prism) every block on the page waits for the
 * browser. The decision derives from the rendered data, so the server render
 * and the hydration pass agree.
 */
const SERVER_HIGHLIGHT_PAGE_MAX_CHARS = 16_000;
/**
 * Markdown parsing itself is the next bound: remark + react-markdown cost
 * ~4-5 ms per 1k characters on the server (list-heavy text), so a long thread
 * rendered in one pass held the S2 renderer for 707 ms (prod 12-19 17:22,
 * hot frames micromark `write` and unist `node (paragraph|listItem|list)`
 * during a threads render) and missed the edge's 850 ms readiness probe.
 * Message lists parse the newest messages on the server up to this many
 * characters; older ones render as plain text on the server and in the
 * hydration pass, then as markdown after mount. A single markdown outside a
 * list falls back to the same limit on its own.
 */
const SERVER_MARKDOWN_PAGE_MAX_CHARS = 30_000;
const FENCED_CODE = /```[^\n]*\n([\s\S]*?)(?:```|$)/g;

/** Total characters inside fenced code blocks, stopping once over `limit`. */
function fencedCodeChars(
  contents: readonly (string | null)[],
  limit: number,
): number {
  let total = 0;
  for (const content of contents) {
    if (!content?.includes("```")) {
      continue;
    }
    for (const match of content.matchAll(FENCED_CODE)) {
      total += match[1]?.length ?? 0;
      if (total > limit) {
        return total;
      }
    }
  }
  return total;
}

/** No subscription: whether this is the browser never changes after hydration. */
function subscribeNever(): () => void {
  return () => undefined;
}
function isBrowserSnapshot(): boolean {
  return true;
}
function isServerSnapshot(): boolean {
  return false;
}

declare global {
  var __vibeServerCodeHighlightContext: Context<boolean> | undefined;
  var __vibeServerMarkdownDeferredContext:
    | Context<ReadonlySet<string> | null>
    | undefined;
  var __vibeMarkdownFileLinkContext:
    | Context<ReadonlyMap<string, string> | null>
    | undefined;
}

// HMR-stable: anchored on globalThis so a module re-evaluation keeps the
// identity the mounted provider holds (see ui/web/hooks/logger-provider.tsx).
const ServerCodeHighlightContext: Context<boolean> =
  (globalThis.__vibeServerCodeHighlightContext ??= createContext(true));

/** Message ids whose markdown waits for the browser (null: no list budget). */
const ServerMarkdownDeferredContext: Context<ReadonlySet<string> | null> =
  (globalThis.__vibeServerMarkdownDeferredContext ??=
    createContext<ReadonlySet<string> | null>(null));

/**
 * Set inside a chat view, where markdown file links get signed links: the
 * address of each file the chat's tools made, by its name.
 */
const MarkdownFileLinkContext: Context<ReadonlyMap<string, string> | null> =
  (globalThis.__vibeMarkdownFileLinkContext ??= createContext<ReadonlyMap<
    string,
    string
  > | null>(null));
const NO_FILES: ReadonlyMap<string, string> = new Map();

/**
 * Chat views wrap their messages so markdown links and videos that point at
 * private chat files get the same short-lived signed link as the file
 * footers (needs the widget context). Elsewhere such links stay cookie links
 * marked `via=md`, so a refused cookie-less fetch of one names this path
 * (prod j0n461orP0hAqWSU).
 */
export function MarkdownFileLinkProvider({
  files = NO_FILES,
  othersMessageIds,
  children,
}: {
  files?: ReadonlyMap<string, string>;
  /** Messages whose files the viewer cannot open. */
  othersMessageIds?: ReadonlySet<string>;
  children: ReactNode;
}): JSX.Element {
  return (
    <MarkdownFileLinkContext.Provider value={files}>
      <CortexOthersMessages ids={othersMessageIds}>
        {children}
      </CortexOthersMessages>
    </MarkdownFileLinkContext.Provider>
  );
}

/**
 * Render `children` with the link to hand out for a markdown `src`: the
 * link, `undefined` while it is not ready (render no link yet), or `null`.
 */
function MarkdownFileLink({
  src,
  children,
}: {
  src: string | null | undefined;
  children: (link: string | null | undefined) => ReactNode;
}): JSX.Element {
  const signsFileLinks = useContext(MarkdownFileLinkContext);
  if (signsFileLinks) {
    return <SignedChatFileLink src={src}>{children}</SignedChatFileLink>;
  }
  return <>{children(src ? withAttachmentLinkVia(src, "md") : src)}</>;
}

/**
 * A lone URL in backticks (models do this with download links) stays
 * code-styled but is clickable, and so does the name of a file the chat made,
 * also when an earlier answer made it.
 */
const InlineCode = memo(function InlineCode({
  children,
  "data-cortex-linked": cortexLinked,
}: {
  children?: ReactNode;
  "data-cortex-linked"?: string;
}): JSX.Element {
  const files = useContext(MarkdownFileLinkContext);
  const code = typeof children === "string" ? children : "";
  const file = files?.get(code.trim().split("/").pop() ?? "");
  const url = cortexLinked ? null : (inlineCodeLinkUrl(code) ?? file);
  const codeClass =
    "bg-slate-100 dark:bg-slate-800/80 text-primary dark:text-primary px-2 py-0.5 rounded-md text-sm font-mono border border-slate-200 dark:border-slate-700/50 font-medium";
  const inlineCode = <code className={codeClass}>{children}</code>;
  return url ? (
    <MarkdownFileLink src={url}>
      {(href) =>
        href ? (
          <ExternalLinkComponent
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all underline-offset-2 hover:underline"
          >
            {file ? (
              <code className={cn(codeClass, "underline underline-offset-2")}>
                {children}
              </code>
            ) : (
              inlineCode
            )}
          </ExternalLinkComponent>
        ) : (
          inlineCode
        )
      }
    </MarkdownFileLink>
  ) : (
    inlineCode
  );
});

const MARKDOWN_LINK_CLASS =
  "text-primary dark:text-primary hover:text-primary/80 dark:hover:text-primary/80 underline underline-offset-2 decoration-2 hover:decoration-primary dark:hover:decoration-primary transition-all duration-200 font-medium";

function linkLabel(children: ReactNode): string {
  return React.Children.toArray(children)
    .map((child) =>
      typeof child === "string"
        ? child
        : React.isValidElement<{ children?: ReactNode }>(child)
          ? linkLabel(child.props.children)
          : "",
    )
    .join("");
}

/** A markdown link; a chat file link renders as text until its link is ready. */
const MarkdownLink = memo(function MarkdownLink({
  href,
  children,
}: {
  href?: string;
  children?: ReactNode;
}): JSX.Element {
  const { locale } = useTranslation();
  const isChat = useContext(MarkdownFileLinkContext) !== null;
  const download =
    href && isChat ? namedMediaDownloadLink(href, linkLabel(children)) : null;
  const destination = download?.href ?? href;
  return (
    <MarkdownFileLink src={destination}>
      {(fileLink) =>
        fileLink === null ? (
          <span className="text-muted-foreground">
            {children} (
            {mediaHistoryTranslation.scopedT(locale).t("delete.unavailable")})
          </span>
        ) : fileLink === undefined && href !== undefined ? (
          <span className={MARKDOWN_LINK_CLASS}>{children}</span>
        ) : (
          <ExternalLinkComponent
            href={fileLink ?? destination ?? "#"}
            download={download?.name}
            target={download ? undefined : "_blank"}
            rel="noopener noreferrer"
            className={MARKDOWN_LINK_CLASS}
          >
            {children}
            <ExternalLink className="ml-1 inline-block h-3.5 w-3.5 align-[-0.125em] opacity-70" />
          </ExternalLinkComponent>
        )
      }
    </MarkdownFileLink>
  );
});

export interface ServerRenderBudgetMessage {
  id: string;
  content: string | null;
}

/**
 * Walks the list from its newest (last) message back and returns the ids
 * that no longer fit the server markdown budget. The newest message is
 * always parsed (the single-message limit still bounds it).
 */
function serverMarkdownDeferredIds(
  messages: readonly ServerRenderBudgetMessage[],
): ReadonlySet<string> {
  const deferred = new Set<string>();
  let total = 0;
  for (let index = messages.length - 1; index >= 0; index--) {
    const message = messages[index];
    if (!message) {
      continue;
    }
    total += message.content?.length ?? 0;
    if (total > SERVER_MARKDOWN_PAGE_MAX_CHARS) {
      deferred.add(message.id);
    }
  }
  return deferred;
}

/** Whether this is the browser after hydration (false on the server and in the hydration pass). */
function useMounted(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    isBrowserSnapshot,
    isServerSnapshot,
  );
}

/**
 * Bounds the server render of a whole message list (oldest first):
 * - code: when the listed contents hold more fenced code than one render can
 *   tokenize without stalling the server, every code block below renders
 *   plain on the server and highlights after mount;
 * - markdown: messages older than the newest SERVER_MARKDOWN_PAGE_MAX_CHARS
 *   render as plain text on the server and parse after mount.
 * Both decisions derive from the data, so the server render and the
 * hydration pass agree.
 */
export function ServerRenderBudget({
  messages,
  children,
}: {
  messages: readonly ServerRenderBudgetMessage[];
  children: ReactNode;
}): JSX.Element {
  const fits = useMemo(
    () =>
      fencedCodeChars(
        messages.map((message) => message.content),
        SERVER_HIGHLIGHT_PAGE_MAX_CHARS,
      ) <= SERVER_HIGHLIGHT_PAGE_MAX_CHARS,
    [messages],
  );
  const deferred = useMemo(
    () => serverMarkdownDeferredIds(messages),
    [messages],
  );
  return (
    <ServerCodeHighlightContext.Provider value={fits}>
      <ServerMarkdownDeferredContext.Provider value={deferred}>
        {children}
      </ServerMarkdownDeferredContext.Provider>
    </ServerCodeHighlightContext.Provider>
  );
}
const attachmentThreadIdSchema = z.uuid();

export type MarkdownProps = {
  content: string;
  messageId?: string;
  hasContentAfter?: boolean;
  /** When true, this specific message is still streaming. Think tags stay expanded until it becomes false. */
  isMessageStreaming?: boolean;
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
} & StyleType;

/**
 * Extract <think> tags and their content from markdown
 * Returns { thinkingSections: Array<string>, contentWithoutThinking: string, incompleteThinking: string | null }
 */
function extractThinkingSections(content: string): {
  thinkingSections: string[];
  contentWithoutThinking: string;
  incompleteThinking: string | null;
} {
  const thinkingSections: string[] = [];
  let processedContent = content;
  let incompleteThinking: string | null = null;

  // Match complete <think>...</think> tags (case-insensitive, multiline)
  const completeThinkRegex = /<think>([\s\S]*?)<\/think>/gi;
  let match;

  // Extract all complete thinking sections
  while ((match = completeThinkRegex.exec(content)) !== null) {
    // Strip any nested <think> tags that leaked into the captured content
    thinkingSections.push(displayReasoningText(match[1]));
  }

  // Remove all complete <think>...</think> tags from content
  // Replace with double newline to preserve spacing between text segments
  processedContent = content.replace(completeThinkRegex, "\n\n");

  // Check for incomplete <think> tag (streaming case)
  const incompleteThinkMatch = processedContent.match(/<think>([\s\S]*)$/i);
  if (incompleteThinkMatch) {
    // Strip any nested/repeated <think> tags from the captured content
    // (can occur when model emits <think> as literal text inside reasoning)
    incompleteThinking = displayReasoningText(incompleteThinkMatch[1]);
    // Remove the incomplete <think> tag and its content from processedContent
    processedContent = processedContent.replace(/<think>[\s\S]*$/i, "");
  }

  // Strip any orphaned </think> closing tags that leaked through as text-deltas
  // (e.g. when a model emits reasoning content without a proper opening <think> tag)
  processedContent = processedContent.replaceAll("</think>", "");

  processedContent = processedContent.trim();

  return {
    thinkingSections,
    contentWithoutThinking: processedContent,
    incompleteThinking,
  };
}

/**
 * Process <Chat> tags - remove the tags but keep the content
 * Chat tags mark content that should only appear in chat (hidden in TTS, exports, etc.)
 * Returns the content with <Chat> tags replaced by their inner content
 */
function processChatTags(content: string): string {
  if (typeof content !== "string") {
    return "";
  }
  let processedContent = content;

  // Replace complete <Chat>...</Chat> tags with just their content
  processedContent = processedContent.replaceAll(
    /<Chat>([\s\S]*?)<\/Chat>/gi,
    "$1",
  );

  // Handle incomplete <Chat> tag (streaming case) - keep the content
  processedContent = processedContent.replace(/<Chat>([\s\S]*)$/i, "$1");

  return processedContent;
}

const REMARK_PLUGINS = [remarkGfm, remarkBreaks];
const MarkdownBlock = memo(ReactMarkdown);

/** Renders Markdown so that text added at its end parses only the last part. */
function MarkdownBlocks({
  children,
  components,
  rehypePlugins,
}: Pick<
  ComponentProps<typeof ReactMarkdown>,
  "components" | "rehypePlugins"
> & {
  children: string;
}): JSX.Element {
  return (
    <>
      {splitMarkdownBlocks(children).map((block, index) => (
        <MarkdownBlock
          key={index}
          remarkPlugins={REMARK_PLUGINS}
          components={components}
          rehypePlugins={rehypePlugins}
        >
          {block}
        </MarkdownBlock>
      ))}
    </>
  );
}

export const Markdown = memo(function Markdown({
  content,
  className,
  style,
  messageId,
  hasContentAfter = false,
  isMessageStreaming = false,
  collapseState,
}: MarkdownProps): JSX.Element {
  const { locale } = useTranslation();
  const { t } = scopedTranslation.scopedT(locale);

  // First process Chat tags (just strip the tags, keep content)
  const contentWithChatProcessed = useMemo(
    () => processChatTags(content),
    [content],
  );

  // Then extract thinking sections
  const { thinkingSections, contentWithoutThinking, incompleteThinking } =
    useMemo(
      () => extractThinkingSections(contentWithChatProcessed),
      [contentWithChatProcessed],
    );

  // Combine complete and incomplete thinking sections
  const allThinkingSections = useMemo(
    () => [
      ...thinkingSections,
      ...(incompleteThinking ? [incompleteThinking] : []),
    ],
    [thinkingSections, incompleteThinking],
  );

  // Check if there's content in this message
  const hasContent = contentWithoutThinking.length > 0;

  // Server render budget (ServerRenderBudget): plain text until mounted.
  const mounted = useMounted();
  const files = useContext(MarkdownFileLinkContext);
  const chatFileLinks = files !== null;
  const origin = mounted && chatFileLinks ? getCurrentOrigin() : undefined;
  const cortexPlugins = useMemo<
    ComponentProps<typeof ReactMarkdown>["rehypePlugins"]
  >(
    () =>
      chatFileLinks
        ? [[rehypeCortexLinks, locale, origin, isMessageStreaming, files]]
        : undefined,
    [chatFileLinks, locale, origin, isMessageStreaming, files],
  );
  const deferredIds = useContext(ServerMarkdownDeferredContext);
  const parseNow =
    mounted ||
    (contentWithChatProcessed.length <= SERVER_MARKDOWN_PAGE_MAX_CHARS &&
      !(messageId !== undefined && deferredIds?.has(messageId)));

  // Determine if thinking is still streaming (incomplete tag present)
  const isStreaming = Boolean(incompleteThinking);

  // Legacy state management for when collapseState is not provided
  const [expandedThinking, setExpandedThinking] = useState<Set<number>>(() => {
    if (!hasContent && allThinkingSections.length > 0) {
      // If no content yet, expand all thinking sections by default
      // Create a set of indices from 0 to allThinkingSections.length - 1
      return new Set(Array.from({ length: allThinkingSections.length }).keys());
    }
    return new Set();
  });

  // Track if user has manually toggled any thinking section (legacy)
  const [userToggledThinking, setUserToggledThinking] = useState(false);

  // Auto-collapse thinking sections when content arrives (only if user hasn't
  // manually toggled). Adjusted during render, not in an effect, so the
  // collapsed state paints in the same pass the content first appears.
  if (
    hasContent &&
    !userToggledThinking &&
    allThinkingSections.length > 0 &&
    expandedThinking.size > 0
  ) {
    setExpandedThinking(new Set());
  }

  const toggleThinking = (index: number): void => {
    if (collapseState && messageId) {
      // Use centralized collapse state management
      const key = {
        messageId,
        sectionType: "thinking" as const,
        sectionIndex: index,
      };
      // Determine current state - must match the formula in isThinkingExpanded exactly
      const activelyStreaming = isStreaming || isMessageStreaming;
      const autoCollapsed =
        !activelyStreaming &&
        (hasContent || hasContentAfter || !isMessageStreaming);
      const currentState = collapseState.isCollapsed(key, autoCollapsed);
      collapseState.toggleCollapse(key, currentState);
    } else {
      // Legacy: use local state
      setUserToggledThinking(true);
      setExpandedThinking((prev) => {
        const newSet = new Set(prev);
        if (newSet.has(index)) {
          newSet.delete(index);
        } else {
          newSet.add(index);
        }
        return newSet;
      });
    }
  };

  const isThinkingExpanded = (index: number): boolean => {
    if (collapseState && messageId) {
      // Use centralized collapse state management
      const key = {
        messageId,
        sectionType: "thinking" as const,
        sectionIndex: index,
      };
      // Auto-collapse if: not actively streaming AND (has content, content after, or thread stream ended)
      const activelyStreaming = isStreaming || isMessageStreaming;
      const autoCollapsed =
        !activelyStreaming &&
        (hasContent || hasContentAfter || !isMessageStreaming);
      return !collapseState.isCollapsed(key, autoCollapsed);
    }
    // Legacy: use local state
    return expandedThinking.has(index);
  };

  // Memoize the thinking ReactMarkdown components
  const thinkingComponents = useMemo(
    (): Partial<Components> => ({
      p: memo(({ children }: { children?: React.ReactNode }) => (
        <div className="mb-2 last:mb-0">{children}</div>
      )),
      // Route thinking-block images through MarkdownImage too so model-written
      // placeholders like `![alt](url)` or `![alt](/uploads/...)` never mount
      // raw `<img>` tags that fire 404s (prod h2AhPNfn0Q3epg72, OyegpwNUFEzZN_QL).
      img: memo(({ src, alt }: { src?: string | Blob; alt?: string }) => (
        <MarkdownImage
          src={typeof src === "string" ? src : undefined}
          alt={alt}
        />
      )),
    }),
    [],
  );

  // Memoize the main ReactMarkdown components
  const mainComponents = useMemo(
    (): Partial<Components> => ({
      h1: memo(({ children }: { children?: React.ReactNode }) => (
        <h1 className="text-3xl font-bold mb-4 mt-8 first:mt-0 leading-tight text-slate-900 dark:text-slate-50 tracking-tight">
          {children}
        </h1>
      )),
      h2: memo(({ children }: { children?: React.ReactNode }) => (
        <h2 className="text-2xl font-bold mb-3 mt-6 first:mt-0 leading-tight text-slate-900 dark:text-slate-50 tracking-tight border-b border-slate-200 dark:border-slate-800 pb-2">
          {children}
        </h2>
      )),
      h3: memo(({ children }: { children?: React.ReactNode }) => (
        <h3 className="text-xl font-semibold mb-3 mt-5 first:mt-0 leading-tight text-slate-900 dark:text-slate-100">
          {children}
        </h3>
      )),
      h4: memo(({ children }: { children?: React.ReactNode }) => (
        <h4 className="text-lg font-semibold mb-2 mt-4 first:mt-0 text-slate-900 dark:text-slate-100">
          {children}
        </h4>
      )),
      h5: memo(({ children }: { children?: React.ReactNode }) => (
        <h5 className="text-base font-semibold mb-2 mt-3 first:mt-0 tracking-wide text-slate-800 dark:text-slate-200">
          {children}
        </h5>
      )),
      h6: memo(({ children }: { children?: React.ReactNode }) => (
        <h6 className="text-sm font-semibold mb-1 mt-2 first:mt-0 tracking-wide text-slate-700 dark:text-slate-300 uppercase">
          {children}
        </h6>
      )),

      p: memo(({ children }: { children?: React.ReactNode }) => (
        <div className="text-base leading-7 mb-4 last:mb-0 text-slate-700 dark:text-slate-300">
          {children}
        </div>
      )),

      ul: memo(({ children }: { children?: React.ReactNode }) => (
        <ul className="list-disc list-outside ml-0 pl-6 mb-4 mt-2 space-y-2 text-base marker:text-primary dark:marker:text-primary">
          {children}
        </ul>
      )),
      ol: memo(({ children }: { children?: React.ReactNode }) => (
        <ol className="list-decimal list-outside ml-0 pl-6 mb-4 mt-2 space-y-2 text-base marker:text-primary dark:marker:text-primary marker:font-semibold">
          {children}
        </ol>
      )),
      li: memo(({ children }: { children?: React.ReactNode }) => {
        // Check if this is a task list item (contains a checkbox)
        const isTaskListItem = React.Children.toArray(children).some(
          (child) => {
            if (
              React.isValidElement<{ type?: string }>(child) &&
              child.type === "input"
            ) {
              return child.props.type === "checkbox";
            }
            return false;
          },
        );

        if (isTaskListItem) {
          return (
            <li className="my-1.5 list-none -ml-6">
              {/* The label names the box after its task. */}
              <label className="flex items-start gap-2.5">
                {React.Children.map(children, (child, index) => {
                  if (
                    React.isValidElement<{
                      type?: string;
                      checked?: boolean;
                      disabled?: boolean;
                    }>(child) &&
                    child.type === "input"
                  ) {
                    const props = child.props;
                    if (props.type === "checkbox") {
                      return (
                        <input
                          key={index}
                          type="checkbox"
                          checked={props.checked}
                          disabled={props.disabled}
                          className="mt-1 h-4 w-4 rounded border-2 border-slate-300 dark:border-slate-600 text-primary dark:text-primary focus:ring-primary focus:ring-2 cursor-pointer disabled:cursor-not-allowed accent-primary dark:accent-primary transition-colors"
                          readOnly
                        />
                      );
                    }
                  }
                  return <span key={index}>{child}</span>;
                })}
              </label>
            </li>
          );
        }

        return (
          <li className="text-base text-slate-700 dark:text-slate-300 leading-7 my-0.5">
            {children}
          </li>
        );
      }),

      strong: memo(({ children }: { children?: React.ReactNode }) => (
        <strong className="font-bold text-slate-900 dark:text-slate-50">
          {children}
        </strong>
      )),
      em: memo(({ children }: { children?: React.ReactNode }) => (
        <em className="italic text-slate-600 dark:text-slate-400 font-medium">
          {children}
        </em>
      )),

      // Inline code only: `pre` draws the blocks.
      code: InlineCode,

      // The `pre` makes it a block: one line without a language is one too.
      pre: memo(({ children }: { children?: React.ReactNode }) => {
        const block = React.Children.toArray(children).find((child) =>
          React.isValidElement<{ children?: ReactNode; className?: string }>(
            child,
          ),
        );
        const code =
          typeof block?.props.children === "string"
            ? block.props.children.replace(/\n$/, "")
            : "";
        if (!code.trim()) {
          return null;
        }
        const language = /language-(\S+)/.exec(block?.props.className ?? "");
        return <CodeBlock code={code} language={language?.[1] ?? "text"} />;
      }),

      blockquote: memo(({ children }: { children?: React.ReactNode }) => (
        <blockquote className="relative border-l-4 border-primary dark:border-primary pl-6 pr-4 py-4 my-4 bg-linear-to-r from-blue-50 via-indigo-50/50 to-transparent dark:from-blue-950/30 dark:via-indigo-950/20 dark:to-transparent rounded-r-xl text-base text-slate-700 dark:text-slate-300 shadow-sm">
          <div
            className="absolute left-2 top-4 text-primary/20 dark:text-primary/20 text-6xl leading-none font-serif"
            aria-hidden="true"
          >
            {DECORATIVE_QUOTE}
          </div>
          {children}
        </blockquote>
      )),

      a: memo(
        ({
          href,
          children,
          "data-cortex-path": path,
          "data-cortex-download": download,
        }: {
          href?: string;
          children?: React.ReactNode;
          "data-cortex-path"?: string;
          "data-cortex-download"?: string;
        }) =>
          path ? (
            <CortexMarkdownLink path={path} isDownload={download === "true"}>
              {children}
            </CortexMarkdownLink>
          ) : (
            <MarkdownLink href={href}>{children}</MarkdownLink>
          ),
      ),

      div: memo(
        ({
          children,
          "data-cortex-paths": batch,
          "data-cortex-streaming": streaming,
        }: {
          children?: React.ReactNode;
          "data-cortex-paths"?: string;
          "data-cortex-streaming"?: string;
        }) =>
          batch ? (
            <CortexMarkdownFiles batch={batch} streaming={streaming === "true"}>
              {children}
            </CortexMarkdownFiles>
          ) : (
            <div>{children}</div>
          ),
      ),

      img: memo(({ src, alt }: { src?: string | Blob; alt?: string }) => (
        <MarkdownImage
          src={typeof src === "string" ? src : undefined}
          alt={alt}
        />
      )),

      table: memo(({ children }: { children?: React.ReactNode }) => (
        <div className="overflow-x-auto mb-6 mt-4 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
          <table className="min-w-full border-collapse text-sm">
            {children}
          </table>
        </div>
      )),
      thead: memo(({ children }: { children?: React.ReactNode }) => (
        <thead className="bg-slate-50 dark:bg-slate-800/50">{children}</thead>
      )),
      th: memo(({ children }: { children?: React.ReactNode }) => (
        <th className="border-b-2 border-slate-200 dark:border-slate-700 px-4 py-3 text-left font-semibold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">
          {children}
        </th>
      )),
      td: memo(({ children }: { children?: React.ReactNode }) => (
        <td className="border-b border-slate-200 dark:border-slate-800 px-4 py-3 text-slate-700 dark:text-slate-300">
          {children}
        </td>
      )),

      hr: memo(() => (
        <hr className="border-0 border-t-2 border-slate-200 dark:border-slate-800 my-8" />
      )),
    }),
    [],
  );

  return (
    <CortexMessage id={messageId}>
      <div
        className={cn("leading-relaxed max-w-none wrap-break-word", className)}
        style={style}
      >
        {/* Render thinking sections if any - NEW ARCHITECTURE: ReasoningDisplay design */}
        {allThinkingSections.length > 0 && (
          <div className="mb-3 space-y-3">
            {allThinkingSections.map((thinking, thinkIndex) => {
              const isExpanded = isThinkingExpanded(thinkIndex);
              const isIncomplete =
                thinkIndex === allThinkingSections.length - 1 &&
                incompleteThinking;
              return (
                <div
                  key={thinkIndex}
                  className={cn(
                    "rounded-lg border transition-all",
                    isExpanded
                      ? "bg-primary/5 border-primary/30"
                      : "bg-primary/10 border-primary/20 hover:border-primary/40",
                  )}
                >
                  {/* Header - Always visible */}
                  <button
                    onClick={() => toggleThinking(thinkIndex)}
                    className={cn(
                      "w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-primary cursor-pointer",
                      "hover:bg-primary/5 transition-colors rounded-lg",
                    )}
                  >
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 transition-transform duration-200",
                        isExpanded ? "" : "-rotate-90",
                      )}
                    />
                    <Brain className="h-4 w-4 shrink-0" />
                    <span className="flex-1 text-left">
                      {t("ui.markdown.thinking")}
                    </span>
                    {isIncomplete && (
                      <div className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    )}
                  </button>

                  {/* Content - Collapsible */}
                  {isExpanded && (
                    <div className="px-3 pb-2">
                      <div className="px-3 py-2 rounded-md bg-card border border-border text-sm">
                        <div className="text-foreground prose prose-sm dark:prose-invert max-w-none">
                          {parseNow ? (
                            <MarkdownBlocks components={thinkingComponents}>
                              {thinking}
                            </MarkdownBlocks>
                          ) : (
                            <div className="whitespace-pre-wrap wrap-break-word">
                              {thinking}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Render main content */}
        {parseNow ? (
          <div>
            <MarkdownBlocks
              components={mainComponents}
              rehypePlugins={cortexPlugins}
            >
              {contentWithoutThinking}
            </MarkdownBlocks>
          </div>
        ) : (
          <div className="whitespace-pre-wrap wrap-break-word">
            {contentWithoutThinking}
          </div>
        )}
      </div>
    </CortexMessage>
  );
});

/** Gutter width that fits the block's last line number, same in every chunk. */
function lineNumberStyle(totalLines: number): CSSProperties {
  return {
    minWidth: `${String(totalLines).length}.25em`,
    paddingRight: "1em",
    textAlign: "right",
    userSelect: "none",
    color: "rgb(100 116 139)",
  };
}

/**
 * Plain lines with the same gutter the highlighter draws: the server render,
 * the hydration pass and a chunk still waiting for its turn keep the block's
 * line numbers and layout.
 */
function PlainCodeLines({
  text,
  startLine,
  showLineNumbers,
  gutterStyle,
}: {
  text: string;
  startLine: number;
  showLineNumbers: boolean;
  gutterStyle: CSSProperties;
}): JSX.Element {
  if (!showLineNumbers) {
    return <code>{text}</code>;
  }
  return (
    <code>
      {text.split("\n").map((line, index) => (
        <span key={startLine + index} className="block">
          <span className="inline-block" style={gutterStyle}>
            {startLine + index}
          </span>
          {line}
        </span>
      ))}
    </code>
  );
}

/**
 * Highlights chunk `index` in its own browser task after mount, so a large
 * block never tokenizes in one synchronous pass.
 */
function useChunkReady(index: number, mounted: boolean): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!mounted || ready) {
      return undefined;
    }
    const timer = setTimeout(() => setReady(true), index);
    return (): void => clearTimeout(timer);
  }, [index, mounted, ready]);
  return ready;
}

const CodeChunkView = memo(function CodeChunkView({
  chunk,
  index,
  language,
  mounted,
  showLineNumbers,
  gutterStyle,
  style,
}: {
  chunk: CodeChunk;
  index: number;
  language: string;
  mounted: boolean;
  showLineNumbers: boolean;
  gutterStyle: CSSProperties;
  style: CSSProperties;
}): JSX.Element {
  const ready = useChunkReady(index, mounted);
  return ready ? (
    <SyntaxHighlighter
      language={language}
      style={atomDark}
      customStyle={style}
      showLineNumbers={showLineNumbers}
      startingLineNumber={chunk.startLine}
      lineNumberStyle={gutterStyle}
      wrapLongLines={false}
    >
      {chunk.text}
    </SyntaxHighlighter>
  ) : (
    <pre className="overflow-x-auto font-mono text-slate-200" style={style}>
      <PlainCodeLines
        text={chunk.text}
        startLine={chunk.startLine}
        showLineNumbers={showLineNumbers}
        gutterStyle={gutterStyle}
      />
    </pre>
  );
});

function useCodeCopy(
  code: string,
  source: "CodeBlock" | "CodeSnippet",
): {
  copied: boolean;
  manualCode: string | null;
  handleCopy: () => Promise<void>;
} {
  const logger = useLogger();
  const [copied, setCopied] = useState(false);
  const [manualCode, setManualCode] = useState<string | null>(null);
  const handleCopy = async (): Promise<void> => {
    const success = await copyToClipboard(code, logger, source);
    setCopied(success);
    setManualCode(success ? null : code);
    if (success) {
      setTimeout(() => setCopied(false), 2000);
    }
  };
  return { copied, manualCode, handleCopy };
}

function ManualCodeCopy({ code }: { code: string }): JSX.Element {
  const { locale } = useTranslation();
  const { t } = scopedTranslation.scopedT(locale);
  const textarea = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    textarea.current?.focus();
    textarea.current?.select();
  }, []);
  return (
    <label className="flex flex-col gap-2 p-3 text-xs text-slate-200">
      <span>{t("ui.markdown.copyManually")}</span>
      <textarea
        ref={textarea}
        readOnly
        rows={4}
        value={code}
        className="w-full resize-y rounded border border-slate-600 bg-slate-900 p-2 font-mono text-sm"
      />
    </label>
  );
}

// Code block component with copy button
export const CodeBlock = memo(function CodeBlock({
  code,
  language,
  minimal = false,
}: {
  code: string;
  language: string;
  /** Hide the language/copy header and outer card chrome. Use when the parent already provides a titlebar. */
  minimal?: boolean;
}): JSX.Element {
  const { locale } = useTranslation();
  const { t } = scopedTranslation.scopedT(locale);
  const { copied, manualCode, handleCopy } = useCodeCopy(code, "CodeBlock");
  // Server and hydration pass agree (both false); highlighting large blocks
  // waits for the browser.
  const mounted = useMounted();
  const serverHighlightFits = useContext(ServerCodeHighlightContext);
  const chunked = code.length > HIGHLIGHT_MAX_CHARS;
  const highlight =
    !chunked &&
    ((serverHighlightFits && code.length <= SERVER_HIGHLIGHT_MAX_CHARS) ||
      mounted);
  const showLineNumbers = !minimal;
  const highlighterLanguage = HIGHLIGHTER_LANGUAGES.get(language) ?? language;
  const chunks = useMemo(
    () => (chunked ? splitCodeChunks(code, SERVER_HIGHLIGHT_MAX_CHARS) : []),
    [chunked, code],
  );
  const gutterStyle = useMemo(
    () => lineNumberStyle(code.split("\n").length),
    [code],
  );
  const codeStyle: CSSProperties = {
    margin: 0,
    padding: "1.25rem",
    fontSize: "0.875rem",
    background: CODE_BLOCK_BG_COLOR,
    lineHeight: "1.6",
    border: "unset",
    borderRadius: "",
  };

  return (
    <div
      className={
        minimal
          ? "overflow-hidden"
          : "relative my-4 group rounded-xl overflow-hidden shadow-lg border border-slate-800 dark:border-slate-700"
      }
    >
      {!minimal && (
        <div className="flex items-center justify-between bg-slate-900 px-4 py-2 border-b border-slate-700">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {language}
          </span>
          <button
            onClick={(): void => {
              void handleCopy();
            }}
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium",
              "transition-all duration-200",
              copied
                ? "bg-success/20 text-success border border-success/30"
                : "bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600",
            )}
            title={copied ? t("ui.markdown.copied") : t("ui.markdown.copyCode")}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                {t("ui.markdown.copied")}
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                {t("ui.markdown.copy")}
              </>
            )}
          </button>
        </div>
      )}
      {manualCode !== null ? (
        <ManualCodeCopy code={manualCode} />
      ) : chunked ? (
        <div
          className="overflow-x-auto"
          style={{ background: CODE_BLOCK_BG_COLOR }}
        >
          {chunks.map((chunk, index) => (
            <CodeChunkView
              key={chunk.startLine}
              chunk={chunk}
              index={index}
              language={highlighterLanguage}
              mounted={mounted}
              showLineNumbers={showLineNumbers}
              gutterStyle={gutterStyle}
              style={{
                ...codeStyle,
                overflow: "visible",
                paddingTop: index === 0 ? "1.25rem" : 0,
                paddingBottom: index === chunks.length - 1 ? "1.25rem" : 0,
              }}
            />
          ))}
        </div>
      ) : highlight ? (
        <SyntaxHighlighter
          language={highlighterLanguage}
          style={atomDark}
          customStyle={codeStyle}
          showLineNumbers={showLineNumbers}
          lineNumberStyle={gutterStyle}
          wrapLongLines={false}
        >
          {code}
        </SyntaxHighlighter>
      ) : (
        <pre
          className="overflow-x-auto font-mono text-slate-200"
          style={codeStyle}
        >
          <PlainCodeLines
            text={code}
            startLine={1}
            showLineNumbers={showLineNumbers}
            gutterStyle={gutterStyle}
          />
        </pre>
      )}
    </div>
  );
});

// Clean code snippet - use on landing pages, docs, anywhere outside chat markdown.
// variant="bare"  → syntax-highlighted code only, no wrapper chrome
// variant="card"  → subtle dark card with optional copy button, no fake window
// variant="file"  → filename tab + copy button, clean border - for multi-file viewers
export const CodeSnippet = memo(function CodeSnippet({
  code,
  language,
  filename,
  variant = "card",
  size = "sm",
  noCopy = false,
}: {
  code: string;
  language: string;
  filename?: string;
  variant?: "bare" | "card" | "file";
  size?: "sm" | "md";
  noCopy?: boolean;
}): JSX.Element {
  const { locale } = useTranslation();
  const { t } = scopedTranslation.scopedT(locale);
  const { copied, manualCode, handleCopy } = useCodeCopy(code, "CodeSnippet");

  const fontSize = size === "md" ? "0.9rem" : "0.8rem";
  const padding = variant === "bare" ? "0.75rem 1rem" : "0.9rem 1.25rem";

  const highlighter =
    manualCode !== null ? (
      <ManualCodeCopy code={manualCode} />
    ) : (
      <SyntaxHighlighter
        language={language}
        style={atomDark}
        customStyle={{
          margin: 0,
          padding,
          fontSize,
          background: "transparent",
          lineHeight: "1.65",
          border: "unset",
          borderRadius: "",
          // wrapLines adds span wrappers per line which breaks Enter-key formatting
          // - we never enable it for CodeSnippet
        }}
        wrapLongLines={false}
      >
        {code}
      </SyntaxHighlighter>
    );

  if (variant === "bare") {
    return <div className="overflow-x-auto font-mono">{highlighter}</div>;
  }

  const copyBtn = !noCopy && (
    <button
      onClick={(): void => {
        void handleCopy();
      }}
      className={cn(
        "flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium transition-all duration-150 shrink-0",
        copied ? "text-emerald-400" : "text-slate-500 hover:text-slate-300",
      )}
      title={copied ? t("ui.markdown.copied") : t("ui.markdown.copyCode")}
    >
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
    </button>
  );

  const showHeader = Boolean(filename) || !noCopy;

  if (variant === "file") {
    return (
      <div className="overflow-hidden rounded-xl border border-border/60 bg-slate-950">
        <div className="flex items-center justify-between border-b border-border/40 bg-slate-900/60 px-4 py-1.5">
          <span className="font-mono text-[11px] text-slate-400">
            {filename ?? language}
          </span>
          {copyBtn}
        </div>
        <div className="overflow-x-auto">{highlighter}</div>
      </div>
    );
  }

  // card
  return (
    <div className="overflow-hidden rounded-lg border border-border/40 bg-slate-950">
      {showHeader && (
        <div className="flex items-center justify-between border-b border-border/30 px-4 py-1.5">
          <span className="font-mono text-[11px] text-slate-500">
            {filename ?? ""}
          </span>
          {copyBtn}
        </div>
      )}
      <div className="overflow-x-auto">{highlighter}</div>
    </div>
  );
});

// Helper functions for image modal
function handleImageInModalClick(e: React.MouseEvent<HTMLImageElement>): void {
  e.stopPropagation();
}

function handleImageInModalKeyDown(
  e: React.KeyboardEvent<HTMLImageElement>,
): void {
  e.stopPropagation();
}

/**
 * An image in the server HTML can fail before React attaches onError: the
 * error is lost and the page keeps a broken image instead of "unavailable".
 * Loading it again repeats the error for the handler (next/image does the same).
 */
function reloadImageFailedBeforeHydration(
  image: HTMLImageElement | null,
): void {
  if (image?.complete && image.naturalWidth === 0) {
    const { src } = image;
    image.src = src;
  }
}

// Image component with modal
const MarkdownImage = memo(function MarkdownImage({
  src,
  alt,
}: {
  src?: string;
  alt?: string;
}): JSX.Element {
  const { locale } = useTranslation();
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useContext(LoggerContext);
  const [isOpen, setIsOpen] = useState(false);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const pendingFallback = useRef<{ src: string; failures: Event[] } | null>(
    null,
  );
  const reportedInvalidSrc = useRef<string | null>(null);
  const chatFileLinks = useContext(MarkdownFileLinkContext) !== null;

  const trimmedSrc = src?.trim() ?? "";
  // A video player can fetch outside the page's session (iOS/WebKit): it
  // gets the resolved file link; images load in the page and keep theirs.
  const [srcPathname] = trimmedSrc.split(/[?#]/, 1);
  const isVideoSrc = !!srcPathname && /\.(?:mp4|webm)$/i.test(srcPathname);
  const isLocalStorageUrl =
    trimmedSrc.startsWith("/") && isStorageUrl(trimmedSrc);
  const storageRef = isLocalStorageUrl ? parseStorageFileRef(trimmedSrc) : null;
  const downloadName =
    chatFileLinks && storageRef
      ? sanitizeDownloadName(alt?.trim() || "image", storageRef.filename)
      : null;
  const invalidStorageThreadLength =
    storageRef &&
    !attachmentThreadIdSchema.safeParse(storageRef.threadId).success
      ? storageRef.threadId.length
      : null;
  const incompleteUploadPath = isIncompleteMarkdownUploadPath(trimmedSrc);
  const invalidAttachment =
    invalidStorageThreadLength !== null || incompleteUploadPath;
  // Retry same-origin storage images and videos once when the tab is visible
  // and online (prod q-kQTvQms1zSwVHO, 8M0Ot9FqoVLfyKXl: media that fails
  // while the tab is hidden or right after it returns otherwise stays stuck
  // on "media unavailable").
  const storageRetry = useImageLoadRetry(
    isLocalStorageUrl && !invalidAttachment ? trimmedSrc : null,
  );
  const hasFailed = failedSrc === trimmedSrc || storageRetry.failed;
  useEffect(() => {
    if (!invalidAttachment) {
      reportedInvalidSrc.current = null;
      return;
    }
    if (!logger || reportedInvalidSrc.current === trimmedSrc) {
      return;
    }
    reportedInvalidSrc.current = trimmedSrc;
    void attachmentTargetTag(trimmedSrc, getCurrentUrl()).then((tag) =>
      logger.warn(
        incompleteUploadPath
          ? "Markdown attachment link has an incomplete upload path"
          : "Markdown attachment link has an invalid thread identifier",
        {
          attachmentTargetTag: tag,
          ...(invalidStorageThreadLength !== null && {
            threadIdLength: invalidStorageThreadLength,
          }),
        },
      ),
    );
  }, [
    incompleteUploadPath,
    invalidAttachment,
    invalidStorageThreadLength,
    logger,
    trimmedSrc,
  ]);

  const showFallbackFor = (failure: Event): void => {
    if (pendingFallback.current?.src !== trimmedSrc) {
      pendingFallback.current = { src: trimmedSrc, failures: [] };
    }
    pendingFallback.current.failures.push(failure);
    setFailedSrc(trimmedSrc);
  };

  const handleStorageMediaError = (
    element: HTMLImageElement | HTMLVideoElement,
    initiator: "img" | "video",
    failure: Event,
  ): void => {
    const timing = resourceTiming(
      element.currentSrc || element.src,
      undefined,
      {
        settledAt: performance.now(),
        initiators: [initiator],
      },
    );
    // A definite missing-file response can show the fallback immediately.
    // Browser errors with no matching HTTP response still get a retry.
    if (
      timing.resourceOrigin === "same-origin" &&
      timing.workerStartObserved !== true &&
      (timing.responseStatus === 404 || timing.responseStatus === 410)
    ) {
      showFallbackFor(failure);
    } else {
      storageRetry.onError();
    }
  };

  if (!trimmedSrc) {
    return <></>;
  }

  if (
    invalidAttachment ||
    !isRenderableMarkdownMediaSrc(trimmedSrc) ||
    hasFailed
  ) {
    const confirmFallback = (placeholder: HTMLSpanElement | null): void => {
      if (
        !placeholder ||
        failedSrc !== trimmedSrc ||
        pendingFallback.current?.src !== trimmedSrc
      ) {
        return;
      }
      for (const failure of pendingFallback.current.failures) {
        if (isLocalStorageUrl) {
          // Our file route reported why the file is missing (prod
          // oal6Kub_D8BflfOX: one 404, a server row and a broken-image row).
          recordUnavailableMediaFallback(failure, placeholder);
        } else {
          recordMarkdownImageFallback(failure, placeholder);
        }
      }
      pendingFallback.current = null;
    };
    const label =
      invalidAttachment || (hasFailed && isStorageUrl(trimmedSrc))
        ? mediaHistoryTranslation.scopedT(locale).t("delete.unavailable")
        : alt?.trim() || trimmedSrc;
    return label ? (
      <span
        ref={confirmFallback}
        className="my-2 inline-block max-w-full rounded-lg border border-border bg-muted/50 px-3 py-1.5 text-sm text-muted-foreground"
      >
        {label}
      </span>
    ) : (
      <></>
    );
  }

  if (isVideoSrc) {
    return (
      <span className="my-6 block w-fit max-w-full">
        <MarkdownFileLink src={trimmedSrc}>
          {(videoSrc) =>
            videoSrc === null ? (
              <span className="text-sm text-muted-foreground">
                {mediaHistoryTranslation
                  .scopedT(locale)
                  .t("delete.unavailable")}
              </span>
            ) : (
              <Video
                key={isLocalStorageUrl ? storageRetry.key : undefined}
                src={videoSrc ?? undefined}
                controls
                playsInline
                preload="metadata"
                onLoadedMetadata={
                  isLocalStorageUrl ? storageRetry.onLoad : undefined
                }
                onError={(event) => {
                  if (isLocalStorageUrl) {
                    handleStorageMediaError(
                      event.currentTarget,
                      "video",
                      event.nativeEvent,
                    );
                  } else {
                    setFailedSrc(trimmedSrc);
                  }
                }}
                aria-label={alt}
                className="max-w-full rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg"
              />
            )
          }
        </MarkdownFileLink>
        {alt && (
          <span className="mt-2 block text-center text-sm italic text-slate-500 dark:text-slate-400">
            {alt}
          </span>
        )}
      </span>
    );
  }

  const handleImageClick = (): void => {
    setIsOpen(true);
  };

  const handleImageError = (
    event: React.SyntheticEvent<HTMLImageElement>,
  ): void => {
    // Only same-origin storage URLs are our own files; cross-origin URLs that
    // mimic our storage path (e.g. a model writing https://example.com/api/.../files/...,
    // prod L2oIwuaIcj__qxJj) are external failures handled by the fallback placeholder.
    if (isLocalStorageUrl) {
      handleStorageMediaError(event.currentTarget, "img", event.nativeEvent);
      setIsOpen(false);
      return;
    }
    recordMarkdownImageFallback(event.nativeEvent, null);
    showFallbackFor(event.nativeEvent);
    setIsOpen(false);
  };

  const handleModalClose = (): void => {
    setIsOpen(false);
  };

  const handleModalKeyDown = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <>
      <div className="my-6 group">
        <button
          type="button"
          onClick={handleImageClick}
          className="block w-full text-left"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={isLocalStorageUrl ? storageRetry.key : undefined}
            ref={reloadImageFailedBeforeHydration}
            src={trimmedSrc}
            alt={alt}
            onLoad={isLocalStorageUrl ? storageRetry.onLoad : undefined}
            onError={handleImageError}
            className="max-w-full h-auto rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg cursor-pointer hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
          />
        </button>
        {alt && (
          <div className="text-sm text-slate-500 dark:text-slate-400 italic mt-2 text-center">
            {alt}
          </div>
        )}
      </div>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          tabIndex={-1}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={handleModalClose}
          onKeyDown={handleModalKeyDown}
        >
          <button
            type="button"
            aria-label={t("common.accessibility.srOnly.close")}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            onClick={handleModalClose}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
          {downloadName && (
            <MarkdownFileLink src={trimmedSrc}>
              {(link) =>
                link ? (
                  <a
                    href={mediaDownloadHref(link, downloadName)}
                    download={downloadName}
                    onClick={(event) => event.stopPropagation()}
                    className="absolute top-4 right-16 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white/10 px-3 text-xs text-white hover:bg-white/20"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    {mediaHistoryTranslation
                      .scopedT(locale)
                      .t("widget.download")}
                  </a>
                ) : null
              }
            </MarkdownFileLink>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={trimmedSrc}
            alt={alt}
            onError={handleImageError}
            className="max-w-full max-h-full rounded-xl shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={handleImageInModalClick}
            onKeyDown={handleImageInModalKeyDown}
          />
        </div>
      )}
    </>
  );
});
