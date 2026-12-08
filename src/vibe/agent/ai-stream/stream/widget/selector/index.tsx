"use client";
import { Button } from "next-vibe/ui/components/button";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "next-vibe/ui/components/popover";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { useMemo, useSyncExternalStore } from "react";

// Returns false on server (SSR), true on client after hydration.
// Used to prevent skill content from rendering during SSR, avoiding hydration mismatches
// when React Query fetches data server-side but the client starts with no cache.
function useIsClient(): boolean {
  return useSyncExternalStore(
    (cb) => cb,
    () => true,
    () => false,
  );
}

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";

import { useModelSelectorState } from "../../../../chat/model-selector-state";
import { isValidSkillLookupId } from "../../../../chat/slugify";
import type { SkillGetResponseOutput } from "../../../../skills/[id]/definition";
import { useSkill } from "../../../../skills/[id]/hooks";
import { NO_SKILL_ID } from "../../../../skills/constants";
import { type ChatModelId, getChatModelById } from "../../../models";
import { TOUR_DATA_ATTRS } from "../chat-ui/data-attrs";
import { SelectorContent } from "./selector-content";

interface SelectorProps {
  skillId: string;
  modelId: ChatModelId | null | undefined;
  locale: CountryLanguage;
  buttonClassName?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  initialSkillData?: SkillGetResponseOutput | null;
  /** The caller already knows this skill does not exist (e.g. the tool call
   *  that named it was refused as not found): show the stored id, no lookup. */
  skipSkillLookup?: boolean;
}

export function Selector({
  skillId,
  modelId,
  locale,
  buttonClassName,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  initialSkillData,
  skipSkillLookup = false,
}: SelectorProps): JSX.Element {
  const user = useWidgetUser();
  const logger = useWidgetLogger();

  const sharedOpen = useModelSelectorState((s) => s.modelSelectorOpen);
  const setModelSelectorOpen = useModelSelectorState(
    (s) => s.setModelSelectorOpen,
  );

  // Controlled when the parent passes state, else the shared selector store
  const popoverOpen = controlledOnOpenChange ? controlledOpen : sharedOpen;
  const setPopoverOpen = controlledOnOpenChange ?? setModelSelectorOpen;

  const isClient = useIsClient();
  const isModelOnly = skillId === NO_SKILL_ID;
  // Saved tool cards can carry a model-invented skill reference (display name
  // or path). Those can never match GET /skills/[id], so show the stored text
  // instead of issuing a lookup that 404s on every page load.
  const shouldLookupSkill =
    !isModelOnly && !skipSkillLookup && isValidSkillLookupId(skillId);
  const currentCharaterHook = useSkill(
    shouldLookupSkill ? skillId : undefined,
    user,
    logger,
    initialSkillData,
  );
  const currentSkill = currentCharaterHook.read?.data ?? null;
  const currentModel = useMemo(() => getChatModelById(modelId), [modelId]);
  const displaySkillName =
    !isModelOnly && isClient
      ? (currentSkill?.name ??
        (!shouldLookupSkill && skillId.trim() ? skillId : null))
      : null;

  return (
    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size={"sm"}
          className={cn(
            "h-9 min-w-0 max-w-full justify-start gap-2 rounded-lg px-1.5 text-sm font-normal hover:bg-accent touch-manipulation",
            buttonClassName,
          )}
          data-tour={TOUR_DATA_ATTRS.MODEL_SELECTOR}
          suppressHydrationWarning
        >
          {/* Avatar: the character if one is active, otherwise the model.
              Skill data is client-only (see useIsClient) to avoid hydration mismatch. */}
          <Span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
            {!isModelOnly && isClient && currentSkill?.icon ? (
              <Icon icon={currentSkill.icon} className="h-3.5 w-3.5" />
            ) : currentModel?.icon ? (
              <Icon icon={currentModel.icon} className="h-3.5 w-3.5" />
            ) : null}
          </Span>

          {/* Who + which brain - truncates, never disappears */}
          <Span
            className="flex min-w-0 items-center gap-2"
            suppressHydrationWarning
          >
            {displaySkillName ? (
              <>
                <Span className="truncate font-medium leading-5">
                  {displaySkillName}
                </Span>
                {currentModel?.name && (
                  <Span className="flex min-w-0 items-center gap-1.5 text-xs leading-5 text-muted-foreground">
                    {currentModel.icon ? (
                      <Icon
                        icon={currentModel.icon}
                        className="h-3.5 w-3.5 shrink-0 opacity-80"
                      />
                    ) : null}
                    <Span className="truncate">{currentModel.name}</Span>
                  </Span>
                )}
              </>
            ) : (
              <Span className="truncate font-medium leading-5">
                {currentModel?.name}
              </Span>
            )}
          </Span>

          <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="p-0 w-[480px] max-w-[calc(100vw-10px)] max-h-[85dvh] overflow-y-auto"
        align="start"
        side="top"
        sideOffset={8}
        avoidCollisions={true}
        collisionPadding={8}
      >
        {/* Only render content when popover is open - so we don't fetch data until needed */}
        {popoverOpen && <SelectorContent locale={locale} />}
      </PopoverContent>
    </Popover>
  );
}
