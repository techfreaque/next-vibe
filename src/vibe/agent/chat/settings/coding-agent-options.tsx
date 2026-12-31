"use client";

/** Effort, project folder and access of the chosen coding agent. */
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Settings2 } from "next-vibe/ui/components/icons/Settings2";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useId, useState } from "react";

import type { ChatModelId } from "../../ai-stream/models";
import { codingOptionsOf } from "../../ai-stream/run/coding-options";
import { scopedTranslation as codingAgentTranslation } from "../../skills/favorites/coding-agent/i18n";
import { Facts } from "./coding-agent-pays";
import type { CodingAgentChoice } from "./coding-agent-preference";
import { scopedTranslation } from "./i18n";

const UNSET = "unset" as const;

export function CodingAgentOptions({
  modelId,
  choice,
  fromFavorite,
  disabled,
  onChange,
}: {
  modelId: ChatModelId;
  choice: CodingAgentChoice;
  /** What is not set here comes from the favorite. */
  fromFavorite: boolean;
  disabled: boolean;
  onChange: (choice: CodingAgentChoice) => void;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tAgent } = codingAgentTranslation.scopedT(locale);
  const id = useId();
  const [open, setOpen] = useState(false);
  const [folder, setFolder] = useState(choice.cwd ?? "");
  const { hasFolder, sandboxes, efforts } = codingOptionsOf(modelId);
  if (!hasFolder && efforts.length === 0) {
    return null;
  }
  const { model, favoriteId, cwd, sandbox, effort } = choice;
  const change = (
    next: Pick<CodingAgentChoice, "cwd" | "sandbox" | "effort">,
  ): void => {
    const merged = { cwd, sandbox, effort, ...next };
    onChange({
      ...(favoriteId ? { favoriteId } : { model }),
      ...(merged.cwd && { cwd: merged.cwd }),
      ...(merged.sandbox && { sandbox: merged.sandbox }),
      ...(merged.effort && { effort: merged.effort }),
    });
  };
  const unset = fromFavorite
    ? t("post.codingAgent.options.fromFavorite")
    : tAgent("effort.auto");
  const saveFolder = (): void => {
    if (folder.trim() !== (cwd ?? "")) {
      change({ cwd: folder.trim() || undefined });
    }
  };
  const folderName = hasFolder && cwd?.split("/").findLast(Boolean);
  const summary = [
    `${tAgent("fields.effort.label")}: ${effort ? tAgent(`effort.${effort}`) : unset}`,
    folderName,
    hasFolder && sandbox && tAgent(`access.${sandbox}.label`),
  ];

  return (
    <Div className="flex flex-col gap-3 rounded-lg px-2 py-1">
      <Button
        type="button"
        variant="ghost"
        aria-expanded={open}
        data-testid="coding-agent-options"
        onClick={() => setOpen(!open)}
        className="-mx-2 h-auto min-h-9 justify-start gap-2.5 whitespace-normal px-2 py-1.5 text-left text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <Settings2 className="h-4 w-4 shrink-0" />
        <Span className="flex min-w-0 flex-col">
          <Span className="font-medium text-foreground">{t("get.title")}</Span>
          {!open && (
            <Span className="font-normal">
              <Facts>{summary}</Facts>
            </Span>
          )}
        </Span>
        <ChevronDown
          className={cn(
            "ml-auto h-3.5 w-3.5 shrink-0 transition-transform",
            open && "rotate-180",
          )}
        />
      </Button>
      {open && (
        <Div className="flex flex-col gap-3 pb-2">
          {efforts.length > 0 && (
            <Div className="flex flex-col gap-1.5">
              <Span className="text-xs font-medium">
                {tAgent("fields.effort.label")}
              </Span>
              <Select
                value={effort ?? UNSET}
                disabled={disabled}
                onValueChange={(value) =>
                  change({ effort: efforts.find((item) => item === value) })
                }
              >
                <SelectTrigger
                  className="h-9 w-full text-sm"
                  aria-label={tAgent("fields.effort.label")}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={UNSET}>{unset}</SelectItem>
                  {efforts.map((item) => (
                    <SelectItem key={item} value={item}>
                      {tAgent(`effort.${item}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Div>
          )}
          {hasFolder && (
            <>
              <Div className="flex flex-col gap-1.5">
                <Div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <Label
                    htmlFor={`${id}-folder`}
                    className="text-xs font-medium"
                  >
                    {tAgent("fields.cwd.label")}
                  </Label>
                  {/* A long path is cut in the field, its name is not. */}
                  <Span className="min-w-0 break-words text-xs text-muted-foreground">
                    {folderName}
                  </Span>
                </Div>
                <Input
                  id={`${id}-folder`}
                  value={folder}
                  disabled={disabled}
                  placeholder={
                    fromFavorite
                      ? unset
                      : t("post.codingAgent.options.noFolder")
                  }
                  onChange={(event) => setFolder(event.target.value)}
                  onBlur={saveFolder}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      saveFolder();
                    }
                  }}
                  className="h-9 font-mono text-xs"
                />
              </Div>
              <Div className="flex flex-col gap-1.5">
                <Span className="text-xs font-medium">
                  {tAgent("fields.sandbox.label")}
                </Span>
                <Select
                  value={sandbox ?? UNSET}
                  disabled={disabled}
                  onValueChange={(value) =>
                    change({
                      sandbox: sandboxes.find((item) => item === value),
                    })
                  }
                >
                  <SelectTrigger
                    className="h-9 w-full text-sm"
                    aria-label={tAgent("fields.sandbox.label")}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={UNSET}>{unset}</SelectItem>
                    {sandboxes.map((mode) => (
                      <SelectItem key={mode} value={mode}>
                        {tAgent(`access.${mode}.label`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {sandbox && (
                  <Span className="text-xs leading-snug text-muted-foreground">
                    {tAgent(`access.${sandbox}.description`)}
                  </Span>
                )}
              </Div>
            </>
          )}
        </Div>
      )}
    </Div>
  );
}
