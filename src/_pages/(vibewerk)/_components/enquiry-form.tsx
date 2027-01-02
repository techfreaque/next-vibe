"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Br } from "next-vibe/ui/components/br";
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
import { ENQUIRY_MESSAGE_ID, useEnquiryDraft, useTyped } from "./enquiry-draft";
import { OperatorMail } from "./operator";
import { BUTTON } from "./section";

const contactSchema = contactDefinitions.POST.requestSchema;

/** In the order of the form. */
const FIELDS = ["name", "email", "message"] as const;
type EnquiryField = (typeof FIELDS)[number];

/** Below this the endpoint takes a message for a slip. */
const ENOUGH_WORDS = 10;

/** Lines on paper instead of boxes. */
const LINE =
  "mt-1 rounded-none border-0 border-b-2 border-[#191b1c] bg-transparent px-0 text-[#191b1c] shadow-none focus-visible:border-b-4 focus-visible:ring-0 focus-visible:ring-offset-0 dark:bg-transparent";
const LABEL = "text-base font-medium text-[#191b1c]";
const WRONG = "font-semibold text-[#a11212]";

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
  const { message, write } = useEnquiryDraft();
  const [checked, setChecked] = useState(false);
  /** Fields the visitor filled in and went on from. An empty one can wait. */
  const [filled, setFilled] = useState<readonly EnquiryField[]>([]);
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
      <Div aria-live="polite" className="border-t-2 border-[#191b1c] py-6">
        <P className="text-3xl font-bold tracking-tight">
          {t("contact.sent.title")}
        </P>
        <P className="mt-2 text-xl">{t("contact.sent.text")}</P>
      </Div>
    );
  }

  const wrong = (field: EnquiryField): boolean =>
    (checked || filled.includes(field)) && invalid.has(field);

  const leave = (field: EnquiryField, value: string): void =>
    setFilled((before) => [
      ...before.filter((other) => other !== field),
      ...(value.trim() === "" ? [] : [field]),
    ]);

  const problem = (field: EnquiryField): JSX.Element | null =>
    wrong(field) ? (
      <P
        id={`enquiry-${field}-problem`}
        role="alert"
        className={`${WRONG} mt-1.5 text-base`}
      >
        {t(`contact.problems.${field}`)}
      </P>
    ) : null;

  const line = (field: EnquiryField): string =>
    cn(LINE, wrong(field) && "border-[#a11212]");

  const hint = (
    field: EnquiryField,
  ): { "aria-invalid"?: boolean; "aria-describedby"?: string } =>
    wrong(field)
      ? {
          "aria-invalid": true,
          "aria-describedby": `enquiry-${field}-problem`,
        }
      : {};

  return (
    <FormElement
      onSubmit={send}
      noValidate
      className="flex flex-col gap-4 sm:gap-6"
    >
      <Div>
        <Label htmlFor={ENQUIRY_MESSAGE_ID} className={LABEL}>
          {t("contact.fields.message")}
        </Label>
        <Textarea
          id={ENQUIRY_MESSAGE_ID}
          value={message}
          onChangeText={write}
          onBlur={({ target }) => leave("message", target.value ?? "")}
          {...hint("message")}
          rows={1}
          minRows={1}
          className={cn(
            line("message"),
            "min-h-12 sm:min-h-20 pb-3 text-2xl leading-snug font-bold sm:text-3xl [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]",
          )}
        />
        {problem("message")}
      </Div>
      <Div className="grid gap-4 sm:gap-6 sm:grid-cols-2 sm:gap-10">
        <Div>
          <Label htmlFor="enquiry-name" className={LABEL}>
            {t("contact.fields.name")}
          </Label>
          <Input
            id="enquiry-name"
            value={name}
            onChangeText={setName}
            onBlur={({ target }) => leave("name", target.value ?? "")}
            {...hint("name")}
            autoComplete="name"
            className={cn(line("name"), "h-12 text-xl")}
          />
          {problem("name")}
        </Div>
        <Div>
          <Label htmlFor="enquiry-email" className={LABEL}>
            {t("contact.fields.email")}
          </Label>
          <Input
            id="enquiry-email"
            type="email"
            value={email}
            onChangeText={setEmail}
            onBlur={({ target }) => leave("email", target.value ?? "")}
            {...hint("email")}
            autoComplete="email"
            className={cn(line("email"), "h-12 text-xl")}
          />
          {problem("email")}
        </Div>
      </Div>
      {failed && (
        <P role="alert" className={`${WRONG} text-base`}>
          {t("contact.failed")}
        </P>
      )}
      <Div className="flex flex-col gap-x-8 gap-y-4 sm:flex-row sm:items-center">
        <Button
          type="submit"
          disabled={!ready || create?.isSubmitting}
          className={cn(
            BUTTON,
            "shrink-0 bg-[#191b1c] text-white hover:bg-[#191b1c]/90",
          )}
        >
          {t("contact.send")}
        </Button>
        <P className="text-base leading-snug">
          {t("contact.reads")}{" "}
          <Link
            href={`/${locale}/privacy`}
            className="underline underline-offset-4"
          >
            {t("footer.privacy")}
          </Link>
          <Br />
          {t("contact.direct")}{" "}
          <OperatorMail className="min-h-0 text-current" />
        </P>
      </Div>
    </FormElement>
  );
}
