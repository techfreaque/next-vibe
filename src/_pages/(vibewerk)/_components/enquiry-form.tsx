"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { FormElement } from "next-vibe/ui/components/form-element";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Link } from "next-vibe/ui/components/link";
import { Textarea } from "next-vibe/ui/components/textarea";
import { P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { getElementById } from "next-vibe/ui/lib/dom";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import type { JSX } from "react";
import { useState, useSyncExternalStore } from "react";

import { STORY_DEMO_VISITOR } from "@/_pages/_components/samples/demo-visitor";
import contactDefinitions from "@/contact/definition";
import { ContactSubject } from "@/contact/enum";

import { scopedTranslation } from "../i18n";
import { site } from "../site";
import { useEnquiryDraft, useTyped } from "./enquiry-draft";

const contactSchema = contactDefinitions.POST.requestSchema;

export const ENQUIRY_FORM_ID = "enquiry-form";
export const ENQUIRY_MESSAGE_ID = "enquiry-message";

/** In the order of the form. */
const FIELDS = ["name", "email", "message"] as const;

/** Below this the endpoint takes a message for a slip. */
const ENOUGH_WORDS = 10;

const neverChanges = (): (() => void) => () => undefined;

/**
 * The contact endpoint with the three fields an enquiry needs. It becomes a
 * normal support ticket about a sale.
 */
export function EnquiryForm({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  const { create } = useEndpoint(
    contactDefinitions,
    undefined,
    logger,
    STORY_DEMO_VISITOR,
  );
  const [name, setName] = useTyped("name");
  const [email, setEmail] = useTyped("email");
  const { message, write, delivered } = useEnquiryDraft();
  const arrived = delivered && message.trim() !== "";
  const [checked, setChecked] = useState(false);
  // Sent before the page is ready, the enquiry would leave this form.
  const ready = useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  );

  // The words are a help, not a duty: who only wants the program sends none.
  const own = message.trim();
  const request = contactSchema.safeParse({
    name: name.trim(),
    email: email.trim(),
    message:
      own.length < ENOUGH_WORDS ? `${t("contact.plain", site)} ${own}` : own,
    subject: ContactSubject.SALES_INQUIRY,
  });
  const invalid = new Set(
    request.success ? [] : request.error.issues.map(({ path }) => path[0]),
  );
  // The endpoint allows none. An answer needs one.
  if (email.trim() === "") {
    invalid.add("email");
  }
  const failed = create?.response?.success === false;

  const send = async (): Promise<void> => {
    setChecked(true);
    if (!create || !request.success || invalid.size > 0) {
      const first = FIELDS.find((field) => invalid.has(field));
      if (first) {
        getElementById(`enquiry-${first}`)?.focus();
      }
      return;
    }
    create.form.reset(request.data);
    if (await create.onSubmit()) {
      write("");
      setName("");
      setEmail("");
    }
  };

  if (create?.response?.success) {
    return (
      <Div aria-live="polite" className="border-t border-border py-6">
        <P className="text-xl font-semibold tracking-tight">
          {t("contact.sent.title")}
        </P>
        <P className="mt-2 text-base text-muted-foreground">
          {t("contact.sent.text")}
        </P>
      </Div>
    );
  }

  const problem = (field: "name" | "email" | "message"): JSX.Element | null =>
    checked && invalid.has(field) ? (
      <P role="alert" className="mt-1.5 text-sm text-destructive">
        {t(`contact.problems.${field}`)}
      </P>
    ) : null;

  const mark = (field: "name" | "email" | "message"): string =>
    cn(checked && invalid.has(field) && "border-destructive");

  return (
    <FormElement onSubmit={send} noValidate className="flex flex-col gap-5">
      <Div aria-live="polite" className="empty:hidden">
        {arrived && (
          <P className="rounded-xl bg-[var(--site-yours)] px-4 py-3 text-lg font-semibold text-[#191b1c]">
            {t("contact.arrived")}
          </P>
        )}
      </Div>
      <Div className="grid gap-5 sm:grid-cols-2">
        <Div>
          <Label htmlFor="enquiry-name">{t("contact.fields.name")}</Label>
          <Input
            id="enquiry-name"
            value={name}
            onChangeText={setName}
            autoComplete="name"
            className={cn("mt-1.5 h-12 text-base", mark("name"))}
          />
          {problem("name")}
        </Div>
        <Div>
          <Label htmlFor="enquiry-email">{t("contact.fields.email")}</Label>
          <Input
            id="enquiry-email"
            type="email"
            value={email}
            onChangeText={setEmail}
            autoComplete="email"
            className={cn("mt-1.5 h-12 text-base", mark("email"))}
          />
          {problem("email")}
        </Div>
      </Div>
      <Div>
        <Label htmlFor={ENQUIRY_MESSAGE_ID}>
          {t("contact.fields.message")}
        </Label>
        <Textarea
          id={ENQUIRY_MESSAGE_ID}
          value={message}
          onChangeText={write}
          rows={3}
          className={cn(
            "mt-1.5 text-base",
            arrived && "border-2 border-[var(--site-yours)]",
            mark("message"),
          )}
        />
        {problem("message")}
        <P className="mt-1.5 text-sm text-muted-foreground">
          {t("contact.hint")}
        </P>
      </Div>
      {failed && (
        <P role="alert" className="text-base text-destructive">
          {t("contact.failed")}
        </P>
      )}
      <Button
        type="submit"
        size="lg"
        disabled={!ready || create?.isSubmitting}
        className="h-auto min-h-12 w-full px-6 text-base sm:w-auto sm:self-start"
      >
        {t("contact.send")}
      </Button>
      <P className="text-sm text-muted-foreground">
        {t("contact.reads")}{" "}
        <Link
          href={`/${locale}/privacy`}
          className="underline underline-offset-4"
        >
          {t("footer.privacy")}
        </Link>
      </P>
    </FormElement>
  );
}
