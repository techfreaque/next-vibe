"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { FormElement } from "next-vibe/ui/components/form-element";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { getElementById } from "next-vibe/ui/lib/dom";
import type { JSX } from "react";
import { useState } from "react";

import { scopedTranslation } from "../i18n";
import { useEnquiryDraft } from "./enquiry-draft";
import { CONTACT_ID } from "./frame";

const WISH_ID = "wish";

/** The visitor says what is missing and lands at the enquiry with it. */
export function Wish({ locale }: { locale: CountryLanguage }): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { write } = useEnquiryDraft();
  const [wish, setWish] = useState("");
  return (
    <FormElement
      onSubmit={() => {
        if (wish.trim() !== "") {
          write(wish.trim());
        }
        getElementById(CONTACT_ID)?.scrollIntoView();
      }}
      className="mt-16 flex flex-col gap-4 border-t border-[var(--site-ground-line)] pt-10 xl:mt-20 xl:flex-row xl:items-center xl:gap-10"
    >
      <Label
        htmlFor={WISH_ID}
        className="shrink-0 text-2xl leading-tight font-semibold sm:text-3xl"
      >
        {t("yours.wish")}
      </Label>
      <Input
        id={WISH_ID}
        value={wish}
        onChangeText={setWish}
        placeholder={t("yours.example")}
        className="h-14 border-transparent bg-white px-5 text-lg text-[#191b1c] placeholder:text-[#5b6062] sm:text-lg"
      />
      <Button
        type="submit"
        className="h-14 shrink-0 bg-[var(--site-yours)] px-7 text-lg font-semibold text-[#191b1c] hover:bg-[var(--site-yours)]/90"
      >
        {t("yours.send")}
      </Button>
    </FormElement>
  );
}
