"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";
import { createContext, useContext, useMemo, useState } from "react";

import { scopedTranslation } from "../i18n";
import { Headline, Lead } from "./section";

interface Evening {
  /** Every note on the desk is done. */
  over: boolean;
  setOver: (over: boolean) => void;
}

const EveningContext = createContext<Evening>({
  over: false,
  setOver: () => undefined,
});

/** The head of a page knows when the desk below it is clear. */
export function EveningProvider({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const [over, setOver] = useState(false);
  const value = useMemo(() => ({ over, setOver }), [over]);
  return (
    <EveningContext.Provider value={value}>{children}</EveningContext.Provider>
  );
}

export function useEvening(): Evening {
  return useContext(EveningContext);
}

/**
 * The headline of the page. On a wide screen the clear desk takes its place,
 * so that only one of them speaks. A phone shows the clear desk with the notes.
 */
export function HeadWords({
  locale,
  children,
}: {
  locale: CountryLanguage;
  children: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { over } = useEvening();
  return (
    <Div className="grid w-full [&>*]:col-start-1 [&>*]:row-start-1">
      <Div className={cn("flex flex-col items-center", over && "lg:invisible")}>
        {children}
      </Div>
      {over && (
        <Div className="hidden flex-col items-center justify-center lg:flex">
          <Headline size="desk">{t("desk.clear")}</Headline>
          <Lead className="mt-4 text-white/90 xl:mt-6 xl:text-3xl">
            {t("desk.evening")}
          </Lead>
        </Div>
      )}
    </Div>
  );
}
