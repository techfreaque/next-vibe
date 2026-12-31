"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { ChoiceCards } from "next-vibe/ui/components/choice-cards";
import { Div } from "next-vibe/ui/components/div";
import { Music } from "next-vibe/ui/components/icons/Music";
import { X } from "next-vibe/ui/components/icons/X";
import { ScrollArea } from "next-vibe/ui/components/scroll-area";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import { formatPriceEstimate } from "../../../../models/pricing/price-label";
import { AudioAttachmentMode } from "../../audio-attachment-mode";
import { scopedTranslation as streamTranslation } from "../../i18n";
import { scopedTranslation } from "./i18n";
import type { AudioAttachments } from "./use-audio-attachments";

interface AudioAttachmentChoiceProps {
  id: string;
  file: File;
  mode: AudioAttachmentMode;
  locale: CountryLanguage;
  prices: Record<AudioAttachmentMode, number | undefined>;
  onChange: (mode: AudioAttachmentMode) => void;
  onRemove: () => void;
  disabled: boolean;
}

function AudioAttachmentChoice({
  id,
  file,
  mode,
  locale,
  prices,
  onChange,
  onRemove,
  disabled,
}: AudioAttachmentChoiceProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tStream } = streamTranslation.scopedT(locale);
  const describe = (option: AudioAttachmentMode, use: string): string => {
    const price = prices[option];
    return `${
      price === undefined
        ? t("priceVaries")
        : t("estimate", { credits: formatPriceEstimate(price, locale) })
    } · ${use}`;
  };

  return (
    <Div className="min-w-0 rounded-xl border border-border bg-muted/35 px-3 pb-3 pt-2">
      <Div className="mb-1 flex flex-row items-center gap-2">
        <Div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10">
          <Music className="h-4 w-4 text-primary" />
        </Div>
        <Span className="min-w-0 flex-1 truncate text-sm font-medium">
          {file.name}
        </Span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0"
          aria-label={t("remove", { filename: file.name })}
          onClick={onRemove}
          disabled={disabled}
        >
          <X className="h-4 w-4" />
        </Button>
      </Div>
      <ChoiceCards
        id={id}
        label={t("question")}
        columns
        value={mode}
        options={[
          {
            value: AudioAttachmentMode.WORDS,
            title: tStream(AudioAttachmentMode.WORDS),
            hint: describe(AudioAttachmentMode.WORDS, t("wordsDescription")),
          },
          {
            value: AudioAttachmentMode.EVERYTHING,
            title: tStream(AudioAttachmentMode.EVERYTHING),
            hint: describe(
              AudioAttachmentMode.EVERYTHING,
              t("everythingDescription"),
            ),
          },
        ]}
        onChange={onChange}
        disabled={disabled}
      />
    </Div>
  );
}

/** One question for each audio file in the message. */
export function AudioAttachmentChoices({
  files,
  choice,
  locale,
  disabled,
  onRemove,
}: {
  files: readonly File[];
  choice: NonNullable<AudioAttachments["choice"]>;
  locale: CountryLanguage;
  disabled: boolean;
  onRemove: (index: number) => void;
}): JSX.Element {
  return (
    <ScrollArea className="mb-2 max-h-80">
      <Div className="flex flex-col gap-2">
        {files.map((file, index) =>
          file.type.startsWith("audio/") ? (
            <AudioAttachmentChoice
              key={index}
              id={`audio-${index}`}
              file={file}
              locale={locale}
              mode={choice.modeOf(file)}
              prices={choice.prices}
              disabled={disabled}
              onChange={(mode) => choice.choose(file, mode)}
              onRemove={() => onRemove(index)}
            />
          ) : null,
        )}
      </Div>
    </ScrollArea>
  );
}
