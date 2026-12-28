"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import contactDefinitions, {
  type ContactRequestInput,
} from "@/contact/definition";
import { ContactFormWidget } from "@/contact/widget";

export interface ContactFormSectionProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
  /** Under a page heading: hide the widget's own title and intro. */
  embedded?: boolean;
  /** Topic the form opens with; the sender can still change it. */
  subject?: ContactRequestInput["subject"];
}

export function ContactFormSectionInner({
  locale,
  user,
  platform,
  embedded = false,
  subject,
}: ContactFormSectionProps): JSX.Element {
  const logger = useLogger();
  return (
    <EndpointsPage
      logger={logger}
      endpoint={contactDefinitions}
      widget={
        <ContactFormWidget
          field={contactDefinitions.POST.fields}
          embedded={embedded}
        />
      }
      locale={locale}
      user={user}
      platform={platform}
      endpointOptions={
        subject === undefined
          ? undefined
          : { create: { autoPrefillData: { subject } } }
      }
    />
  );
}
