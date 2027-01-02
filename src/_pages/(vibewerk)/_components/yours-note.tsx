"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Label } from "next-vibe/ui/components/label";
import { Link } from "next-vibe/ui/components/link";
import { Textarea } from "next-vibe/ui/components/textarea";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { openEnquiry, useEnquiryDraft } from "./enquiry-draft";
import { CONTACT_ID } from "./frame";

const FIELD_ID = "note-yours-text";

/** A longer wish is written smaller, and the note grows with it. */
function sizeOf(words: string): string {
  if (words.length > 120) {
    return "text-sm md:text-sm";
  }
  return words.length > 50 ? "text-base md:text-base" : "text-lg md:text-lg";
}

/**
 * The note of the visitor. What they write on it is the sentence of the
 * enquiry at the end of the page: one text, two places to write it.
 */
export function YoursNote({
  locale,
  className,
  wordsClassName,
}: {
  locale: CountryLanguage;
  /** The paper, and how it lies. */
  className: string;
  /** The hand all notes are written in. */
  wordsClassName: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { own, write } = useEnquiryDraft();
  return (
    <Div className={cn(className, "bg-[var(--site-yours)]")}>
      <Div className="flex flex-1 flex-col p-4 sm:min-h-44 sm:p-5 lg:min-h-[16rem] 2xl:min-h-[19rem] 2xl:p-6">
        <Label
          htmlFor={FIELD_ID}
          className={cn(
            wordsClassName,
            "text-xl leading-tight text-[#191b1c] sm:text-2xl lg:text-[1.7rem] lg:leading-[1.08] 2xl:text-[2rem]",
          )}
        >
          {t("desk.yours")}
        </Label>
        <Textarea
          id={FIELD_ID}
          value={own}
          onChangeText={write}
          rows={1}
          minRows={1}
          maxRows={Number.POSITIVE_INFINITY}
          placeholder={t("desk.write")}
          className={cn(
            "mt-1 rounded-none border-0 border-b-2 border-[#191b1c]/45 bg-transparent px-0 py-2 leading-snug font-medium text-[#191b1c] shadow-none placeholder:text-[#191b1c]/70 focus-visible:border-[#191b1c] focus-visible:ring-0 sm:mt-auto sm:pt-4 dark:bg-transparent",
            sizeOf(own),
          )}
        />
        <Button
          asChild
          variant="ghost"
          className={cn(
            "mt-2 h-11 w-full justify-between px-0 text-base font-semibold text-[#191b1c] hover:bg-transparent hover:text-[#191b1c] hover:underline hover:underline-offset-4",
            // The page has enough ways to the form on a phone. This one is for the own words.
            !own && "max-sm:hidden",
          )}
        >
          <Link href={`#${CONTACT_ID}`} onNavigate={openEnquiry}>
            {t(own ? "desk.send" : "nav.contact")}
            <ArrowRight className="!size-5 shrink-0" />
          </Link>
        </Button>
      </Div>
    </Div>
  );
}
