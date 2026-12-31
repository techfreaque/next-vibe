/**
 * View state of a page in its own address (`?ui.tab=credits`): a tab, a
 * search, an opened card. The prefix keeps it apart from the arguments of an
 * endpoint and from the state of the page around it.
 */

const PREFIX = "ui.";

export function isAddressStateKey(key: string): boolean {
  return key.startsWith(PREFIX);
}

export function readAddressState(
  search: URLSearchParams,
  name: string,
): string | undefined {
  return search.get(`${PREFIX}${name}`) ?? undefined;
}

export type AddressStatePatch = Readonly<Record<string, string | undefined>>;

/** `undefined` takes a value out of the address. */
export function withAddressState(
  search: URLSearchParams,
  patch: AddressStatePatch,
): URLSearchParams {
  const next = new URLSearchParams(search);
  for (const [name, value] of Object.entries(patch)) {
    if (value === undefined) {
      next.delete(`${PREFIX}${name}`);
    } else {
      next.set(`${PREFIX}${name}`, value);
    }
  }
  return next;
}

function withoutAddressState(search: URLSearchParams): string {
  return new URLSearchParams(
    [...search].filter(([key]) => !isAddressStateKey(key)),
  ).toString();
}

/** Whether two addresses of one page differ in nothing but its view state. */
export function isSamePageAddress(
  left: URLSearchParams,
  right: URLSearchParams,
): boolean {
  return withoutAddressState(left) === withoutAddressState(right);
}
