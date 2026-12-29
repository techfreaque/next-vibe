/**
 * Play/stop button for a voice's preview clip, shown on voice rows of the
 * model pickers. Plays the clip in the requested language (the picker's
 * language filter, else the viewer's language), falling back to the voice's
 * own language. Renders nothing for models without a clip and on surfaces
 * without audio playback (native app, CLI, MCP).
 */

"use client";

import { platform } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Play } from "next-vibe/ui/components/icons/Play";
import { Square } from "next-vibe/ui/components/icons/Square";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { useMemo, useSyncExternalStore } from "react";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import { findVoiceSample } from "../../media/text-to-speech/voice-samples/lookup";
import {
  playingVoiceSample,
  playVoiceSample,
  stopVoiceSample,
  subscribeVoiceSample,
} from "../../media/text-to-speech/voice-samples/player";
import { scopedTranslation } from "../i18n";

export function VoiceSampleButton({
  voiceId,
  language,
  locale,
  className,
}: {
  voiceId: string;
  /** Language to preview; defaults to the viewer's language */
  language?: string;
  locale: CountryLanguage;
  className?: string;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const viewerLanguage = locale.split("-")[0] ?? locale;
  const sample = useMemo(
    () => findVoiceSample(voiceId, language ?? viewerLanguage),
    [voiceId, language, viewerLanguage],
  );
  const playing = useSyncExternalStore(
    subscribeVoiceSample,
    playingVoiceSample,
    () => null,
  );
  if (!sample || platform.isReactNative) {
    return null;
  }
  // Per row: two rows can share a clip (speaker variants), one shows playing.
  const key = `${voiceId}|${sample.voiceId}:${sample.language}`;
  const isPlaying = playing === key;
  const languageLabel = new Intl.DisplayNames([viewerLanguage], {
    type: "language",
  }).of(sample.language);
  const label = isPlaying
    ? t("picker.voice.stopSample")
    : sample.matchesRequestedLanguage || !languageLabel
      ? t("picker.voice.playSample")
      : t("picker.voice.playSampleIn", { language: languageLabel });

  const toggle = (event: { stopPropagation: () => void }): void => {
    // The row around the button selects the voice; previewing must not.
    event.stopPropagation();
    if (isPlaying) {
      stopVoiceSample();
      return;
    }
    void playVoiceSample(key, resolveMediaSrc(sample.url));
  };

  return (
    <Button
      type="button"
      variant={isPlaying ? "secondary" : "ghost"}
      size="icon"
      aria-label={label}
      title={label}
      aria-pressed={isPlaying}
      data-testid={`voice-sample-${voiceId}`}
      onClick={toggle}
      className={cn("h-8 w-8 shrink-0 rounded-full", className)}
    >
      {isPlaying ? (
        <Square className="h-3.5 w-3.5 fill-current" />
      ) : (
        <Play className="h-3.5 w-3.5 fill-current" />
      )}
    </Button>
  );
}
