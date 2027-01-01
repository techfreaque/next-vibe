import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

import {
  GREETING_MARK,
  GREETING_NAMED_MARK,
  type GreetingTone,
  mailGreeting,
} from "./greeting";
import { firstName } from "./person-name";

/**
 * The greeting inside a mail's own paragraph. `name` is what the sender
 * already knows. The recipient's account name, filled in on sending, wins.
 */
export function MailGreeting({
  locale,
  tone,
  name,
}: {
  locale: CountryLanguage;
  tone: GreetingTone;
  name?: string | null;
}): JSX.Element {
  const line = mailGreeting(locale, tone, name);
  return tone === "formal" ? (
    <>{line}</>
  ) : (
    <span
      {...{
        [GREETING_MARK]: `${locale}:${tone}`,
        [GREETING_NAMED_MARK]: firstName(name) ? "1" : undefined,
      }}
    >
      {line}
    </span>
  );
}
