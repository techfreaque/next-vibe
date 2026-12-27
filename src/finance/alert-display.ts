import { FinanceSourceDB } from "./enum";
import type { FinanceT } from "./i18n";

/** Some stored alerts include the source key in the original message. */
export function formatFinanceAlertSource(message: string, t: FinanceT): string {
  return FinanceSourceDB.reduce(
    (text, source) =>
      text.includes(source) ? text.replaceAll(source, t(source)) : text,
    message,
  );
}
