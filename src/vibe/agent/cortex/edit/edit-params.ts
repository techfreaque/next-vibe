/**
 * Edit parameter aliasing. Models regularly send the replacement text of a
 * find-and-replace edit as `newContent` (the line-range field name) and omit
 * `replace`. With no line range present the intent is unambiguous: the text
 * replaces `find`. Any other combination is left untouched so the strategy
 * check still rejects it with the field list.
 */
export function resolveEditReplacement({
  find,
  replace,
  startLine,
  endLine,
  newContent,
}: {
  find?: string;
  replace?: string;
  startLine?: number;
  endLine?: number;
  newContent?: string;
}): { replace: string | undefined; newContent: string | undefined } {
  const findWithNewContentOnly =
    find !== undefined &&
    replace === undefined &&
    startLine === undefined &&
    endLine === undefined &&
    newContent !== undefined;
  return findWithNewContentOnly
    ? { replace: newContent, newContent: undefined }
    : { replace, newContent };
}
