/**
 * Edit parameter aliasing. Models regularly send the replacement text of a
 * find-and-replace edit as `newContent` (the line-range field name) and omit
 * `replace`. With no line range present the intent is unambiguous: the text
 * replaces `find`. A startLine without endLine is no range either (glm-5.3,
 * prod 2026-12-19 MLbTaGiC: { startLine, oldContent, newContent }, the line
 * as a locator): find-and-replace ignores it. Any other combination is left
 * untouched so the strategy check still rejects it with the field list.
 */
export function resolveEditReplacement({
  find,
  replace,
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
    endLine === undefined &&
    newContent !== undefined;
  return findWithNewContentOnly
    ? { replace: newContent, newContent: undefined }
    : { replace, newContent };
}
