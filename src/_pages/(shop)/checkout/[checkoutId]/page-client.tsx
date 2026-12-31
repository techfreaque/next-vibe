"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { SITE_CONTAINER } from "@/_pages/(unbottled)/story/constants";
import type { CardFormCheckout } from "@/payment/providers/whop/card-form/repository";
import { CardForm } from "@/payment/providers/whop/card-form/widget";

export interface CheckoutPageData {
  locale: CountryLanguage;
  checkout: CardFormCheckout;
  user: JwtPayloadType;
}

export function CheckoutPageClient({
  locale,
  checkout,
  user,
}: CheckoutPageData): JSX.Element {
  const logger = useLogger();
  return (
    <Div className={cn(SITE_CONTAINER, "flex justify-center py-6 sm:py-10")}>
      <Div className="w-full max-w-xl">
        <CardForm
          checkout={checkout}
          locale={locale}
          user={user}
          logger={logger}
        />
      </Div>
    </Div>
  );
}
