/**
 * Whether a stored value is a name we may write into a mail. Anybody can type
 * a stranger's address into a form, so only the form is judged: letters, no
 * link, no address, no handle, one short line. Never the meaning.
 */

const MAX_LENGTH = 40;
const MAX_WORDS = 4;
/** Letters with their marks and joiners, apostrophes, hyphens, dots, spaces. */
const NAME_FORM = /^\p{L}(?:[\p{L}\p{M}'’. -]|\u200c|\u200d)*$/u;
/** "example.com" and "john.doe": a dot that joins two words. */
const DOT_IN_WORD = /\.[\p{L}\p{M}]/u;
/** A first word that is no first name, so the whole name stays. */
const LEADING_TITLE =
  /^(?:mr|mrs|ms|miss|dr|prof|sir|herr|frau|pan|pani|the|der|die|das|el|la|le)$/i;

/** The whole name as the person spelled it, or null. */
export function fullName(value: string | null | undefined): string | null {
  const name = value?.trim() ?? "";
  return name.length >= 2 &&
    name.length <= MAX_LENGTH &&
    name.split(/ +/).length <= MAX_WORDS &&
    NAME_FORM.test(name) &&
    !DOT_IN_WORD.test(name)
    ? name
    : null;
}

/** A name from a business's own record: only an address or a link is none. */
export function recordName(value: string | null | undefined): string | null {
  const name = value?.trim() ?? "";
  return name &&
    name.length <= 120 &&
    !/[\p{Cc}\u2028\u2029@]|:\/\//u.test(name)
    ? name
    : null;
}

/** How a person is addressed in a mail that is on first-name terms. */
export function firstName(value: string | null | undefined): string | null {
  const name = fullName(value);
  const first = name?.split(" ")[0] ?? "";
  return first.length >= 2 && !first.endsWith(".") && !LEADING_TITLE.test(first)
    ? first
    : name;
}
