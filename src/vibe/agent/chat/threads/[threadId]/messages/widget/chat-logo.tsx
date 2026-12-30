import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";

import { Logo } from "@/vibe/ui/branding/logo";

/** The logo that opens a chat, also in a picture of it. */
export function ChatLogo({ locale }: { locale: CountryLanguage }): JSX.Element {
  return (
    <Div className="pointer-events-auto flex bg-background/20 backdrop-blur rounded-lg p-2 shadow-sm border border-border/20 w-fit">
      <Logo locale={locale} disabled size="h-10" />
    </Div>
  );
}
