/**
 * Building blocks the model selector and the skill/favorite editors share,
 * adapted per model kind (see model-kind.ts): the slot label with what the
 * slot does, the header of an open slot, model facts and the voice filters.
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div, type DivRefObject } from "next-vibe/ui/components/div";
import { ArrowLeft } from "next-vibe/ui/components/icons/ArrowLeft";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { JSX, ReactNode } from "react";
import { useEffect, useRef } from "react";

import { scopedTranslation } from "../i18n";
import { formatContextWindow } from "../limits/context-window";
import {
  MODEL_KIND_PROFILES,
  type ModelFact,
  type ModelKind,
} from "./model-kind";

type ModelsT = ReturnType<typeof scopedTranslation.scopedT>["t"];

export const VOICE_GENDERS = ["female", "male", "neutral"] as const;
export type VoiceGender = (typeof VOICE_GENDERS)[number];
export const ALL_VOICES = "all" as const;

/** Localized language name for a speech language code ("de-DE" -> "German"). */
export function speechLanguageName(
  code: string,
  locale: CountryLanguage,
): string {
  try {
    const names = new Intl.DisplayNames([stableIntlLocale(locale)], {
      type: "language",
    });
    return names.of(code) ?? code;
  } catch {
    return code;
  }
}

/** One fact as text in the viewer's language. */
export function modelFactLabel(
  fact: ModelFact,
  t: ModelsT,
  locale: CountryLanguage,
): string {
  switch (fact.key) {
    case "context":
      return t("kind.facts.context", {
        tokens: formatContextWindow(fact.tokens, locale),
      });
    case "weakerAt": {
      const tasks = new Intl.ListFormat(stableIntlLocale(locale), {
        style: "short",
      }).format(fact.tasks.map((task) => t(task)));
      return t("kind.facts.weakerAt", { tasks });
    }
    case "editsImages":
      return t("kind.facts.editsImages");
    case "needsStartImage":
      return t("kind.facts.needsStartImage");
    case "startsFromImage":
      return t("kind.facts.startsFromImage");
    case "withSound":
      return t("kind.facts.withSound");
    case "upToSeconds":
      return t("kind.facts.upToSeconds", { seconds: fact.seconds });
    case "songSeconds":
      return t("kind.facts.songSeconds", { seconds: fact.seconds });
    case "voiceGender":
      return t(`kind.facts.${fact.gender}`);
  }
  return speechLanguageName(fact.language, locale);
}

/** "Maker · fact · fact" line under a model name. */
export function ModelSubtitle({
  maker,
  facts,
  locale,
}: {
  maker: string;
  facts: readonly ModelFact[];
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Span>
      {[maker, ...facts.map((fact) => modelFactLabel(fact, t, locale))].join(
        " · ",
      )}
    </Span>
  );
}

/** Slot label with a one-line "what this model does here" under it. */
export function ModelSlotField({
  kind,
  locale,
  children,
  className,
}: {
  kind: ModelKind;
  locale: CountryLanguage;
  children: ReactNode;
  className?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <Div className="flex min-w-0 flex-col">
        <Span className="text-sm font-medium text-foreground">
          {t(`kind.slots.${kind}.label`)}
        </Span>
        <Span className="text-xs leading-snug text-muted-foreground">
          {t(`kind.slots.${kind}.hint`)}
        </Span>
      </Div>
      {children}
    </Div>
  );
}

/**
 * Header of an open model slot: back, what the slot is, what it does.
 * Scrolls itself into view on open so the list starts at its top, not at the
 * scroll offset of the overview the user came from.
 */
export function ModelSlotHeader({
  kind,
  locale,
  onBack,
}: {
  kind: ModelKind;
  locale: CountryLanguage;
  /** Omit when the surrounding screen already has a back button */
  onBack?: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const ref = useRef<DivRefObject>(null);
  // Mount only: each open slot mounts its own header (callers key it by slot)
  useEffect(() => {
    ref.current?.scrollIntoView({ block: "start" });
  }, []);
  return (
    <Div ref={ref} className="flex items-center gap-3 pt-3 pb-1">
      {onBack ? (
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-9 w-9 shrink-0"
          onClick={onBack}
          aria-label={t("kind.back")}
          title={t("kind.back")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
      ) : (
        <Span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon icon={MODEL_KIND_PROFILES[kind].icon} className="h-4 w-4" />
        </Span>
      )}
      <Div className="flex min-w-0 flex-col">
        <Span className="text-base font-semibold leading-tight">
          {t(`kind.slots.${kind}.label`)}
        </Span>
        <Span className="text-xs text-muted-foreground">
          {t(`kind.slots.${kind}.hint`)}
        </Span>
      </Div>
    </Div>
  );
}

/** Language select + gender chips for voice lists. */
export function VoiceFilterBar({
  languages,
  language,
  onLanguageChange,
  gender,
  onGenderChange,
  locale,
  disabled = false,
}: {
  languages: readonly { code: string; label: string; count: number }[];
  language: string;
  onLanguageChange: (code: string) => void;
  gender: VoiceGender | typeof ALL_VOICES;
  onGenderChange: (gender: VoiceGender | typeof ALL_VOICES) => void;
  locale: CountryLanguage;
  disabled?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="flex flex-wrap items-center gap-1.5">
      {languages.length > 0 && (
        <Select
          value={language}
          onValueChange={onLanguageChange}
          disabled={disabled}
        >
          <SelectTrigger
            className="h-8 w-auto min-w-[9rem] text-xs"
            aria-label={t("picker.voice.language")}
          >
            <SelectValue placeholder={t("picker.voice.language")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VOICES}>
              {t("picker.voice.allLanguages")}
            </SelectItem>
            {languages.map((entry) => (
              <SelectItem key={entry.code} value={entry.code}>
                {`${entry.label} (${entry.count})`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {([ALL_VOICES, ...VOICE_GENDERS] as const).map((option) => (
        <Button
          key={option}
          type="button"
          size="sm"
          variant={gender === option ? "default" : "outline"}
          aria-pressed={gender === option}
          className="h-8 px-2.5 text-xs"
          onClick={() => onGenderChange(option)}
          disabled={disabled}
        >
          {option === ALL_VOICES
            ? t("picker.voice.all")
            : t(`picker.voice.${option}`)}
        </Button>
      ))}
    </Div>
  );
}
