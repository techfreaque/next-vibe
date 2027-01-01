"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { FormElement } from "next-vibe/ui/components/form-element";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import { Textarea } from "next-vibe/ui/components/textarea";
import { P } from "next-vibe/ui/components/typography";
import { getElementById } from "next-vibe/ui/lib/dom";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { JSX } from "react";
import { useState } from "react";

import { scopedTranslation } from "../i18n";
import { scopedTranslation as industriesTranslation } from "../industries/i18n";
import { useEnquiryDraft } from "./enquiry-draft";
import { ENQUIRY_FORM_ID } from "./enquiry-form";
import type { Field } from "./fields";
import { sampleToolOf } from "./sample-tool";

const WISH_ID = "wish";
const HINT_ID = "wish-hint";

/** Whose sentences stand below the field. */
const EXAMPLES: readonly Field[] = ["trade", "townHall", "office"];

/**
 * The free place in the wall of apps, yellow like everything that comes from
 * the visitor. Their sentence goes in here and the tile becomes their app.
 */
export function YoursPlace({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  const { deliver } = useEnquiryDraft();
  const [wish, setWish] = useState("");
  const [missing, setMissing] = useState(false);
  const examples = EXAMPLES.map((field) => ({
    sentence: industriesT(`items.${field}.sentence`),
    ...sampleToolOf(locale, field),
  }));
  const example = examples.find(({ sentence }) => sentence === wish);
  const written = wish.trim() !== "";
  return (
    <FormElement
      onSubmit={() => {
        if (!written) {
          setMissing(true);
          getElementById(WISH_ID)?.focus({ preventScroll: true });
          return;
        }
        deliver(wish.trim());
        // The form itself: on a phone it stands below the steps of its section.
        getElementById(ENQUIRY_FORM_ID)?.scrollIntoView({
          behavior: "instant",
        });
      }}
      className="flex h-full flex-col gap-4 rounded-3xl bg-[var(--site-yours)] p-5 text-[#191b1c] sm:p-6"
    >
      <Label
        htmlFor={WISH_ID}
        className="flex items-center gap-4 text-2xl leading-tight font-bold sm:text-3xl"
      >
        <Span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#191b1c] text-[var(--site-yours)]">
          <Icon
            icon={example?.icon ?? (written ? "wrench" : "plus")}
            className="size-7"
          />
        </Span>
        <Span aria-live="polite">{example?.name ?? t("place.name")}</Span>
      </Label>
      <Textarea
        id={WISH_ID}
        value={wish}
        onChangeText={(text) => {
          setWish(text);
          setMissing(false);
        }}
        aria-describedby={missing ? HINT_ID : undefined}
        placeholder={t("place.example")}
        rows={2}
        className="min-h-20 flex-1 resize-none border-transparent bg-white px-4 py-3 text-lg leading-snug text-[#191b1c] placeholder:text-[#5b6062] sm:text-lg dark:bg-white"
      />
      {missing && (
        <P id={HINT_ID} role="alert" className="text-base font-semibold">
          {t("place.empty")}
        </P>
      )}
      <Div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Div className="flex flex-wrap items-center gap-x-4 text-base">
          <Span className="xl:hidden 2xl:inline">{t("place.examples")}</Span>
          {examples.map(({ sentence, name }) => (
            <Button
              key={name}
              variant="ghost"
              onClick={() => {
                setWish(sentence);
                setMissing(false);
              }}
              className="h-11 px-0 lg:h-8 text-base font-medium text-[#191b1c] underline decoration-[#191b1c]/40 underline-offset-4 hover:bg-transparent hover:text-[#191b1c] hover:decoration-[#191b1c] dark:hover:bg-transparent"
            >
              {name}
            </Button>
          ))}
        </Div>
        <Button
          type="submit"
          className="h-12 shrink-0 bg-[#191b1c] px-7 text-lg font-semibold text-white hover:bg-[#191b1c]/90"
        >
          {t("nav.contact")}
        </Button>
      </Div>
    </FormElement>
  );
}
