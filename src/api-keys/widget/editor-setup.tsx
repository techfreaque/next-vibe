"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { Link } from "next-vibe/ui/components/link";
import { CodeSnippet } from "next-vibe/ui/components/markdown";
import { Span } from "next-vibe/ui/components/span";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "next-vibe/ui/components/tabs";
import { P } from "next-vibe/ui/components/typography";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useState } from "react";

import {
  API_KEY_PLACEHOLDER,
  buildCodingToolSnippets,
  CODING_TOOL_EXAMPLE_MODELS,
  CODING_TOOL_IDS,
  CODING_TOOL_MODEL,
  type SnippetBlock,
} from "../coding-tools";
import { API_CODING_GUIDE_PATH, API_DOCS_PATH } from "../constants";
import type apiKeysEndpoints from "../definition";

const COPIED_RESET_MS = 2000;

/** Monospace block with a copy action. */
function CopyBlock({
  text,
  copyLabel,
  copiedLabel,
}: {
  text: string;
  copyLabel: string;
  copiedLabel: string;
}): JSX.Element {
  const [copied, setCopied] = useState(false);
  const logger = useWidgetLogger();
  return (
    <Div className="flex items-start gap-2 rounded-lg border bg-muted/40 p-3">
      <Span className="min-w-0 flex-1 select-all whitespace-pre-wrap break-all font-mono text-xs">
        {text}
      </Span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-9 shrink-0 gap-1.5"
        onClick={(): void => {
          void (async (): Promise<void> => {
            setCopied(await copyToClipboard(text, logger));
          })();
        }}
      >
        <Copy className="h-4 w-4" />
        {copied ? copiedLabel : copyLabel}
      </Button>
    </Div>
  );
}

/** One setup block: caption, file name, highlighted code, labelled copy button. */
function SnippetCard({
  block,
  caption,
  copyLabel,
  copiedLabel,
}: {
  block: SnippetBlock;
  caption: string;
  copyLabel: string;
  copiedLabel: string;
}): JSX.Element {
  const [copied, setCopied] = useState(false);
  const logger = useWidgetLogger();
  return (
    <Div className="flex min-w-0 flex-col gap-1.5">
      <Span className="text-xs font-semibold text-foreground">{caption}</Span>
      <Div className="min-w-0 overflow-hidden rounded-lg border border-border/60 bg-slate-950">
        <Div className="flex items-center justify-between gap-2 border-b border-white/10 bg-slate-900/70 py-1 pr-1 pl-3">
          <Span className="min-w-0 truncate font-mono text-xs text-slate-400">
            {block.filename}
          </Span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-9 shrink-0 gap-1.5 text-slate-200 hover:bg-white/10 hover:text-white"
            onClick={(): void => {
              void (async (): Promise<void> => {
                const ok = await copyToClipboard(block.code, logger);
                setCopied(ok);
                if (ok) {
                  setTimeout(() => setCopied(false), COPIED_RESET_MS);
                }
              })();
            }}
          >
            {copied ? (
              <Check className="h-4 w-4" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copied ? copiedLabel : copyLabel}
          </Button>
        </Div>
        <CodeSnippet
          code={block.code}
          language={block.language}
          variant="bare"
          noCopy
        />
      </Div>
    </Div>
  );
}

export function ApiKeySetup({
  baseUrl,
  apiKey,
}: {
  baseUrl: string;
  apiKey?: string;
}): JSX.Element {
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof apiKeysEndpoints.GET>();
  const snippets = buildCodingToolSnippets({ baseUrl, apiKey });

  return (
    <Div className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <Div className="grid min-w-0 gap-3 @lg:grid-cols-2">
        <Div className="flex min-w-0 flex-col gap-1.5">
          <Span className="text-sm font-semibold">
            {t("widget.baseUrlTitle")}
          </Span>
          <CopyBlock
            text={snippets.baseUrl}
            copyLabel={t("widget.copy")}
            copiedLabel={t("widget.copied")}
          />
          <P className="m-0 text-xs text-muted-foreground">
            {t("widget.baseUrlHint")}
          </P>
        </Div>
        <Div className="flex min-w-0 flex-col gap-1.5">
          <Span className="text-sm font-semibold">
            {t("widget.anthropicBaseUrlTitle")}
          </Span>
          <CopyBlock
            text={snippets.anthropicBaseUrl}
            copyLabel={t("widget.copy")}
            copiedLabel={t("widget.copied")}
          />
          <P className="m-0 text-xs text-muted-foreground">
            {t("widget.anthropicBaseUrlHint")}
          </P>
        </Div>
      </Div>

      <Div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
        <Span className="text-sm font-semibold">{t("widget.setupTitle")}</Span>
        <Link
          href={`/${locale}/${API_CODING_GUIDE_PATH}`}
          className="text-sm font-medium text-primary hover:underline"
        >
          {t("widget.codingGuideLink")}
        </Link>
      </Div>
      <P
        className={
          snippets.hasRealKey
            ? "m-0 rounded-lg bg-primary/10 px-3 py-2 text-xs font-medium text-foreground"
            : "m-0 text-xs text-muted-foreground"
        }
      >
        {snippets.hasRealKey
          ? t("widget.setupKeyFilled")
          : t("widget.setupKeyMissing", {
              placeholder: API_KEY_PLACEHOLDER,
            })}
      </P>
      <Tabs defaultValue={snippets.tools.codex.name} className="min-w-0">
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
          {CODING_TOOL_IDS.map((id) => (
            <TabsTrigger
              key={id}
              value={snippets.tools[id].name}
              className="h-9 px-3"
            >
              {snippets.tools[id].name}
            </TabsTrigger>
          ))}
        </TabsList>
        {CODING_TOOL_IDS.map((id) => {
          const tool = snippets.tools[id];
          return (
            <TabsContent key={id} value={tool.name} className="mt-3 min-w-0">
              <Div className="flex min-w-0 flex-col gap-3">
                <P className="m-0 text-sm text-muted-foreground">
                  {t(`codingTools.tools.${id}.hint`)}
                </P>
                {tool.blocks.map((block) => (
                  <SnippetCard
                    key={`${id}-${block.kind}`}
                    block={block}
                    caption={t(`codingTools.blocks.${block.kind}`)}
                    copyLabel={t("widget.copy")}
                    copiedLabel={t("widget.copied")}
                  />
                ))}
                <P className="m-0 text-xs text-muted-foreground">
                  {tool.tested
                    ? `${t("codingTools.tested", {
                        name: tool.name,
                        version: tool.tested.version,
                      })}. `
                    : ""}
                  {t("codingTools.anyModel", {
                    model: CODING_TOOL_MODEL,
                    examples: CODING_TOOL_EXAMPLE_MODELS.join(", "),
                  })}
                </P>
              </Div>
            </TabsContent>
          );
        })}
      </Tabs>
      <P className="m-0 text-xs text-muted-foreground">
        {t("widget.billingNote")} {t("widget.capNote")}
      </P>
      <Link
        href={`/${locale}/${API_DOCS_PATH}`}
        className="text-sm font-medium text-primary hover:underline"
      >
        {t("widget.docsLink")}
      </Link>
    </Div>
  );
}
