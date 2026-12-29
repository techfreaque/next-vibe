"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "next-vibe/ui/components/select";
import {
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useEffect, useId } from "react";

import { useChatSettings } from "../../chat/settings/hooks";
import { scopedTranslation as sttTranslation } from "../speech-to-text/i18n";
import { scopedTranslation as ttsTranslation } from "../text-to-speech/i18n";
import {
  SPEECH_LOCALE_LANGUAGE,
  speechLanguageCodes,
  STT_AUTO_LANGUAGE,
} from "./speech-language";

interface LanguageSelectProps {
  kind: "tts" | "stt";
  language: string | undefined;
  onChange: (language: string) => void;
}

export function SpeechLanguageSelect({
  kind,
  locale,
  language,
  onChange,
  disabled,
}: LanguageSelectProps & {
  locale: CountryLanguage;
  disabled?: boolean;
}): JSX.Element {
  const id = useId();
  const { t } =
    kind === "tts"
      ? ttsTranslation.scopedT(locale)
      : sttTranslation.scopedT(locale);
  const { t: tStt } = sttTranslation.scopedT(locale);
  const names = new Intl.DisplayNames([getLanguageFromLocale(locale)], {
    type: "language",
  });
  const selected = language ?? SPEECH_LOCALE_LANGUAGE;
  const languageLabel = (code: string): string => names.of(code) ?? code;
  const selectedLabel =
    selected === SPEECH_LOCALE_LANGUAGE
      ? t("post.language.defaultOption")
      : selected === STT_AUTO_LANGUAGE
        ? tStt("post.language.autoOption")
        : languageLabel(selected);
  const options = speechLanguageCodes
    .map((code) => ({
      code,
      label: languageLabel(code),
    }))
    .toSorted((left, right) =>
      left.label.localeCompare(right.label, getLanguageFromLocale(locale)),
    );

  return (
    <Div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={id}>{t("post.language.label")}</Label>
      <Select value={selected} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger id={id} className="min-h-11 w-full rounded-lg text-left">
          {selectedLabel}
        </SelectTrigger>
        <SelectContent position="popper" className="max-h-72">
          <SelectItem value={SPEECH_LOCALE_LANGUAGE}>
            {t("post.language.defaultOption")}
          </SelectItem>
          {kind === "stt" && (
            <SelectItem value={STT_AUTO_LANGUAGE}>
              {tStt("post.language.autoOption")}
            </SelectItem>
          )}
          {options.map(({ code, label }) => (
            <SelectItem key={code} value={code}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Div>
  );
}

/** Used by endpoint widgets and Studio, which share the same preference. */
export function RememberedSpeechLanguageField({
  kind,
  language,
  onChange,
}: LanguageSelectProps): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const disabled = useWidgetIsSubmitting();
  const { settings, updateSettings } = useChatSettings(user, logger);
  const saved = kind === "tts" ? settings?.ttsLanguage : settings?.sttLanguage;
  useEffect(() => {
    if (language === undefined && saved !== undefined) {
      onChange(saved);
    }
  }, [language, saved, onChange]);

  return (
    <SpeechLanguageSelect
      kind={kind}
      locale={locale}
      language={language ?? saved}
      disabled={disabled}
      onChange={(value) => {
        onChange(value);
        void updateSettings(
          kind === "tts" ? { ttsLanguage: value } : { sttLanguage: value },
        );
      }}
    />
  );
}
