import type { WidgetData } from "../../core/utils/json";
import type { BlockOutcome } from "../engine/blocks";
import type { SenseBlock } from "./schema";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}(?:T|$)/u;

function isDate(value: WidgetData): boolean {
  return typeof value === "string" && ISO_DATE.test(value);
}

/**
 * A link that opens the page it stands on leads nowhere. It stays when it adds
 * a filter, or when the block covers a period of its own.
 */
export function withoutLinkToItself(
  outcome: BlockOutcome | undefined,
  block: SenseBlock,
  dashboard: string,
  shown: Readonly<Record<string, WidgetData>>,
): BlockOutcome | undefined {
  const link = outcome?.result?.link;
  if (
    !outcome?.result ||
    link?.tool !== dashboard ||
    block.period ||
    block.dates
  ) {
    return outcome;
  }
  const repeats = Object.entries(link.data ?? {}).every(
    ([key, value]) =>
      value === null ||
      value === undefined ||
      JSON.stringify(value) === JSON.stringify(shown[key]) ||
      isDate(value) ||
      (typeof value === "object" &&
        !Array.isArray(value) &&
        Object.values(value).every(isDate)),
  );
  return repeats && !link.urlPathParams
    ? { ...outcome, result: { ...outcome.result, link: undefined } }
    : outcome;
}
