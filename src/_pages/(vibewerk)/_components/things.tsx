import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import type { Screen } from "./app-facts";
import { AppScreen } from "./app-screen";
import type { Field } from "./fields";
import { Headline } from "./section";
import type { SiteApp } from "./site-app";

/** The screen of the page itself shows the whole business. */
const ROWS_FIRST = 4;
/** Enough to see how a list works, short enough to stand beside its text. */
const ROWS = 3;

/** Tables too wide to stand beside a text. As cards they fit. */
const AS_CARDS: readonly Screen[] = [
  "quotes",
  "invoices",
  "bills",
  "tax",
  "salesOrders",
  "contracts",
  "purchasing",
  "inventory",
  "replenishment",
  "timesheets",
  "timeOff",
  "employees",
  "payroll",
];

/**
 * What somebody does with the program, each beside the screen that does it. The
 * first one is the screen of the page itself and gets the whole width.
 */
export function Things({
  locale,
  apps,
  things,
  field,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
  things: ReadonlyArray<{ title: string; text: string; screen: Screen }>;
  field?: Field;
}): JSX.Element {
  return (
    <Div className="flex flex-col gap-y-14 md:gap-y-20 xl:gap-y-28">
      {things.map(({ title, text, screen }, index) => {
        const first = index === 0;
        const turned = index % 2 === 1;
        const cards = !first && AS_CARDS.includes(screen);
        return (
          <Div
            key={screen}
            className={cn(
              "grid items-center gap-x-16 gap-y-7",
              first && "xl:gap-y-10",
              cards && "lg:grid-cols-2",
              !first &&
                !cards &&
                (turned
                  ? "lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]"
                  : "lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]"),
            )}
          >
            <Div
              className={cn(
                turned && "lg:order-last",
                first && "lg:grid lg:grid-cols-2 lg:items-end lg:gap-x-16",
              )}
            >
              <Headline size="item">{title}</Headline>
              <P
                className={cn(
                  "mt-3 text-lg leading-relaxed text-pretty sm:text-xl",
                  first ? "lg:mt-0" : "xl:mt-5",
                )}
              >
                {text}
              </P>
            </Div>
            <Div
              className={cn(
                "min-w-0",
                cards && "w-full max-w-[32rem] lg:justify-self-center",
              )}
            >
              <AppScreen
                locale={locale}
                screen={screen}
                apps={apps}
                field={field}
                rows={first ? ROWS_FIRST : ROWS}
              />
            </Div>
          </Div>
        );
      })}
    </Div>
  );
}
