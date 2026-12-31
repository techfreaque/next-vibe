import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { H1, P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import { CONTAINER, SiteFrame } from "./frame";

interface AccountContentProps {
  title?: string;
  intro?: string;
  /** One card in the middle, for signing in. */
  narrow?: boolean;
  children: ReactNode;
}

/** The same without header and footer, where a layout brings them. */
export function AccountContent({
  title,
  intro,
  narrow = false,
  children,
}: AccountContentProps): JSX.Element {
  return (
    <Div className={cn(CONTAINER, "py-10 md:py-16", narrow && "max-w-md")}>
      {title !== undefined && (
        <H1 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">
          {title}
        </H1>
      )}
      {intro !== undefined && (
        <P className="mt-3 max-w-2xl text-lg text-muted-foreground">{intro}</P>
      )}
      <Div className={cn(title !== undefined && "mt-10")}>{children}</Div>
    </Div>
  );
}

/** A page a customer works on: heading, one sentence, then the content. */
export function AccountPage({
  locale,
  ...content
}: AccountContentProps & { locale: CountryLanguage }): JSX.Element {
  return (
    <SiteFrame locale={locale}>
      <AccountContent {...content} />
    </SiteFrame>
  );
}
