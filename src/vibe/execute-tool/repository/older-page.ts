/**
 * A Confirm from a page that is older than the whole request a card hands over
 * today. When it goes: see `olderPageValuesSchema`.
 */

import "server-only";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { Methods } from "../../core/definition/enums";
import {
  readResourceRecord,
  type ResourceRecord,
} from "../../unified-ui/templates/collection/projection";
import { changedNames, isEmptyValue, isSameValue } from "../call-input";
import type { OlderPageValues } from "../tool-confirmation";

/**
 * Whether the card was confirmed as it was drawn. Such a page left an edited
 * list or object out, and every edit of a tool that reads data: there it
 * cannot be told, and the answer is no.
 */
export async function isOlderPageUnedited({
  values,
  fixed,
  asked,
  endpoint,
  read,
}: {
  /** What the page sent. */
  values: OlderPageValues;
  /** The parts of the call its card could not change. */
  fixed: ResourceRecord;
  /** What the model asked for. */
  asked: ResourceRecord;
  endpoint: CreateApiEndpointAny | undefined;
  read: (input: ResourceRecord) => Promise<ResourceRecord>;
}): Promise<boolean> {
  if (
    endpoint?.method === Methods.GET ||
    Object.values(asked).some(
      (value) => Array.isArray(value) || readResourceRecord(value),
    )
  ) {
    return false;
  }
  const before = await read(asked);
  const shown = Object.fromEntries(
    Object.entries(values).filter(
      ([name, value]) =>
        Object.hasOwn(asked, name) ||
        // A field nobody filled, or the wrapper around the tool.
        !(
          (isEmptyValue(value) && isEmptyValue(before[name])) ||
          (Object.hasOwn(fixed, name) && isSameValue(fixed[name], value))
        ),
    ),
  );
  return changedNames(before, await read(shown)).length === 0;
}
