"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { NavigationStackProvider } from "next-vibe/unified-ui/hooks/use-navigation-stack";
import { EndpointRenderer } from "next-vibe/unified-ui/renderers/web/EndpointRenderer";
import type { JSX } from "react";

import contactDefinitions from "@/contact/definition";
import { scopedTranslation } from "@/contact/i18n";
import { ContactFormWidget } from "@/contact/widget";

export function ContactWidgetPreview({
  locale,
  platform,
  user,
}: {
  locale: CountryLanguage;
  platform: Platform;
  user: JwtPayloadType;
}): JSX.Element {
  const logger = useLogger();
  const { t } = scopedTranslation.scopedT(locale);

  return (
    <NavigationStackProvider>
      <EndpointRenderer
        endpoint={contactDefinitions.POST}
        widget={
          <ContactFormWidget field={contactDefinitions.POST.fields} embedded />
        }
        response={success({ success: t("response.success") })}
        locale={locale}
        user={user}
        platform={platform}
        logger={logger}
        disabled
        responseOnly
      />
    </NavigationStackProvider>
  );
}
