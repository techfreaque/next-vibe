"use client";

/**
 * Who does the coding work, on one row: the choice as the chat shows it and
 * what pays for it. The whole row opens the picker.
 */
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Folder } from "next-vibe/ui/components/icons/Folder";
import { Terminal } from "next-vibe/ui/components/icons/Terminal";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "next-vibe/ui/components/popover";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import { type JSX, useState } from "react";

import { getChatModelById } from "../../ai-stream/models";
import { codingOptionsOf } from "../../ai-stream/run/coding-options";
import { isUncensoredContent } from "../../models/uncensored-consent/constants";
import { useUncensoredConsent } from "../../models/uncensored-consent/hooks";
import { UncensoredConsentGate } from "../../models/uncensored-consent/widget/consent-gate";
import { CodingAgentPays } from "./coding-agent-pays";
import { CodingAgentPicker } from "./coding-agent-picker";
import { readCodingAgentPreference } from "./coding-agent-preference";
import { scopedTranslation, type SettingsT } from "./i18n";
import { type CodingAgentData, useCodingAgent } from "./use-coding-agent";

/** What pays for the choice, or what is wrong with it. */
function PaysLine({
  data,
  consentMissing,
  t,
}: {
  data: CodingAgentData;
  consentMissing: boolean;
  t: SettingsT;
}): JSX.Element {
  const { view } = data;
  if (view?.problem) {
    return (
      <Span className="text-warning">
        {t(`post.codingAgent.${view.problem}`)}
      </Span>
    );
  }
  if (!view?.modelId) {
    return <Skeleton className="my-0.5 h-3 w-40" />;
  }
  if (consentMissing) {
    return (
      <Span className="text-warning">
        {t("post.codingAgent.consentMissing")}
      </Span>
    );
  }
  return <CodingAgentPays modelId={view.modelId} data={data} />;
}

export function CodingAgentRow(): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const [open, setOpen] = useState(false);
  const data = useCodingAgent();
  const { view, preference } = data;
  const user = useWidgetUser();
  const consent = useUncensoredConsent(user, useWidgetLogger());
  const [picked, setPicked] = useState(false);
  if (picked && consent.consented) {
    setPicked(false);
  }
  const { cwd } = readCodingAgentPreference(preference);
  const folder =
    view?.modelId && codingOptionsOf(view.modelId).hasFolder
      ? cwd?.split("/").findLast(Boolean)
      : undefined;

  return (
    <Div className="relative">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            disabled={!view}
            data-testid="coding-agent-row"
            className="group flex h-auto min-h-14 w-full flex-wrap items-center justify-start gap-x-3.5 gap-y-2 whitespace-normal rounded-none px-4 py-3 text-left font-normal leading-normal transition-colors hover:bg-muted/50 disabled:opacity-100"
          >
            <Span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted/70 text-muted-foreground transition-colors group-hover:bg-muted group-hover:text-foreground">
              <Terminal className="h-4 w-4" />
            </Span>
            <Span className="block min-w-[10rem] flex-1">
              <Span className="block text-sm font-medium text-foreground">
                {t("post.codingAgent.label")}
              </Span>
              <Span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                {t("post.codingAgent.description")}
              </Span>
            </Span>
            <Span className="relative flex min-w-0 max-w-full items-center gap-2.5 rounded-md border border-input bg-background px-3 py-2 transition-colors group-hover:border-primary/40 max-sm:ml-[3.1rem] max-sm:w-[calc(100%-3.1rem)] sm:min-w-56 sm:max-w-[60%]">
              {/* The list opens beside the choice, with the full height of the screen. */}
              <PopoverAnchor asChild>
                <Span className="pointer-events-none absolute inset-y-0 left-0 max-sm:fixed max-sm:left-auto max-sm:right-0 max-sm:top-auto" />
              </PopoverAnchor>
              <Span className="block min-w-0 flex-1">
                <Span className="flex min-w-0 items-center gap-1.5">
                  {view?.icon && (
                    <Icon
                      icon={view.icon}
                      className="h-4 w-4 shrink-0 text-muted-foreground"
                    />
                  )}
                  {view ? (
                    <Span className="min-w-0 break-words text-sm font-medium text-foreground">
                      {view.title ?? t("post.codingAgent.choose")}
                      {view.detail && (
                        <Span className="font-normal text-muted-foreground">
                          {` ${view.detail}`}
                        </Span>
                      )}
                    </Span>
                  ) : (
                    <Skeleton className="h-4 w-28" />
                  )}
                </Span>
                <Span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                  <PaysLine
                    data={data}
                    consentMissing={
                      consent.consented === false &&
                      Boolean(view?.modelId) &&
                      isUncensoredContent(
                        getChatModelById(view?.modelId)?.content,
                      )
                    }
                    t={t}
                  />
                </Span>
                {folder && (
                  <Span className="mt-0.5 flex min-w-0 items-center gap-1 text-xs leading-snug text-muted-foreground">
                    <Folder className="h-3 w-3 shrink-0" />
                    <Span className="min-w-0 break-words">{folder}</Span>
                  </Span>
                )}
              </Span>
              <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground opacity-50" />
            </Span>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="max-h-[min(85dvh,var(--radix-popper-available-height))] w-[480px] max-w-[calc(100vw-16px)] overflow-y-auto p-0"
          side="left"
          align="end"
          sideOffset={8}
          avoidCollisions
          collisionPadding={8}
        >
          {open && (
            <CodingAgentPicker
              data={data}
              onDone={() => {
                setOpen(false);
                setPicked(true);
              }}
            />
          )}
        </PopoverContent>
        {picked && (
          <UncensoredConsentGate
            modelId={view?.modelId}
            locale={locale}
            onResend={() => undefined}
            onPickAnother={() => {
              setPicked(false);
              setOpen(true);
            }}
          />
        )}
      </Popover>
    </Div>
  );
}
