"use client";

import { formatBytes } from "next-vibe/agent/cortex/_shared/format-bytes";
import { CortexPinControl } from "next-vibe/agent/cortex/_shared/pin-control";
import {
  PINNED_RULES_FILE_CHARS,
  PINNED_RULES_TOTAL_CHARS,
} from "next-vibe/agent/cortex/_shared/pin-note";
import { CortexProtectionControl } from "next-vibe/agent/cortex/_shared/protection-toggle";
import {
  DOCUMENTS_PREFIX,
  isOwnCortexPath,
} from "next-vibe/agent/cortex/_shared/roots";
import { splitFrontmatter } from "next-vibe/agent/cortex/_shared/text-utils";
import type { CortexReadResponseOutput } from "next-vibe/agent/cortex/read/definition";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { Span } from "next-vibe/ui/components/span";
import { type JSX, type ReactNode, useState } from "react";

import { Origin } from "../entry/entry-origin";
import { useCarriedRules } from "../use-carried-rules";

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children?: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex flex-col gap-1.5 border-b px-4 py-4 last:border-b-0">
      <Span className="text-sm font-medium">{title}</Span>
      {children}
      {hint ? (
        <Span className="text-xs text-muted-foreground">{hint}</Span>
      ) : null}
    </Div>
  );
}

/** Where a file is from, what it does in chats, what may change it and where it is. */
export function FileDetails({
  file,
  content,
  hasDraft,
  locale,
  user,
  logger,
  onCopyPath,
}: {
  file: CortexReadResponseOutput;
  content: string;
  hasDraft: boolean;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  onCopyPath: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [showFields, setShowFields] = useState(false);
  const path = file.responsePath;
  const number = new Intl.NumberFormat(stableIntlLocale(locale));
  // Whether it is pinned stands above, with a way to change it.
  const { meta: fields, body: text } = splitFrontmatter(content.trimEnd());
  const rule = splitFrontmatter(content).body;
  // How much of what every chat carries is used.
  const carried = useCarriedRules(user, logger)?.reduce(
    (sum, { chars }) => sum + chars,
    0,
  );
  const meta = fields.filter(({ key }) => key !== "pinned");
  return (
    <Div className="flex flex-col">
      {file.pinned === undefined ? (
        path.startsWith(`${DOCUMENTS_PREFIX}/`) ? (
          <Section
            title={t("details.chats")}
            hint={t("dialogs.moveToDocuments")}
          />
        ) : null
      ) : (
        <Section
          title={t("details.chats")}
          hint={
            file.pinned
              ? t("details.pinnedHint", {
                  chars: number.format(rule.length),
                  limit: number.format(PINNED_RULES_FILE_CHARS),
                  total: number.format(PINNED_RULES_TOTAL_CHARS),
                })
              : t("details.notPinnedHint")
          }
        >
          <Div className="flex flex-wrap items-center gap-2">
            <CortexPinControl
              path={path}
              pinned={file.pinned}
              fits={file.pinFits !== false}
              // Unsaved text may still hold the old header line.
              disabled={hasDraft}
              locale={locale}
              user={user}
              logger={logger}
            />
          </Div>
          {file.pinned && carried !== undefined ? (
            <Span className="text-xs text-muted-foreground">
              {`${t("start.rules")}: ${t("start.rulesSize", {
                chars: number.format(carried),
                limit: number.format(PINNED_RULES_TOTAL_CHARS),
              })}`}
            </Span>
          ) : null}
        </Section>
      )}
      {isOwnCortexPath(path) ? (
        <Section
          title={t("details.protection")}
          hint={t("details.protectionHint")}
        >
          <Div className="flex">
            <CortexProtectionControl
              key={path}
              path={path}
              initialMode={file.protectionMode}
              locale={locale}
              user={user}
              logger={logger}
            />
          </Div>
        </Section>
      ) : null}
      <Section title={t("details.changed")}>
        <Origin
          lastChange={file.lastChange}
          updatedAt={file.updatedAt}
          locale={locale}
          className="text-sm text-muted-foreground"
        />
      </Section>
      {file.mediaPreview ? null : (
        <Section title={t("details.fields")}>
          <Button
            type="button"
            variant="link"
            size="unset"
            aria-expanded={showFields}
            onClick={() => setShowFields(!showFields)}
            className="self-start text-xs font-normal"
          >
            {t(showFields ? "details.hide" : "details.show")}
          </Button>
          {showFields ? (
            <Div className="flex flex-col gap-1">
              {meta.map(({ key, value }) => (
                <Span
                  key={key}
                  className="text-xs text-muted-foreground [overflow-wrap:anywhere]"
                >
                  {`${key}: ${value}`}
                </Span>
              ))}
              <Span className="text-xs text-muted-foreground">
                {t("details.lines", {
                  lines: number.format(
                    text === "" ? 0 : text.split("\n").length,
                  ),
                  size: formatBytes(file.size),
                })}
              </Span>
            </Div>
          ) : null}
        </Section>
      )}
      {file.mediaPreview ? (
        <Section title={t("sort.size")}>
          <Span className="text-sm text-muted-foreground">
            {formatBytes(file.mediaPreview.size)}
          </Span>
        </Section>
      ) : null}
      <Section title={t("details.path")} hint={t("details.pathHint")}>
        <Div className="flex items-start gap-1">
          <Span className="min-w-0 flex-1 pt-1.5 font-mono text-xs text-muted-foreground [overflow-wrap:anywhere]">
            {path.split(/(?=\/)/).map((part, at) => (
              // It breaks between folders, not inside a name.
              // oxlint-disable-next-line react/no-array-index-key -- the parts of one path
              <Span key={at} className="inline-block max-w-full">
                {part}
              </Span>
            ))}
          </Span>
          <Button
            type="button"
            variant="ghost"
            size="unset"
            onClick={onCopyPath}
            aria-label={t("actions.copyPath")}
            title={t("actions.copyPath")}
            className="h-7 w-7 shrink-0"
          >
            <Copy className="h-3.5 w-3.5" />
          </Button>
        </Div>
      </Section>
    </Div>
  );
}
