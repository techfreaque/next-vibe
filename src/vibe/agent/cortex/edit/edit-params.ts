/**
 * Edit parameter aliasing. Models regularly mix the replacement field names
 * between the two edit strategies:
 * - Find-and-replace with `newContent` instead of `replace` (no `endLine`):
 *   unambiguously replaces `find`. A `startLine` without `endLine` is treated
 *   as a locator, not a range (glm-5.3, prod 2026-12-19 MLbTaGiC).
 * - Line-range (`startLine` + `endLine`, no `find`) with `replace` instead of
 *   `newContent` (glm-5.3, prod 2026-12-23 i_0nudgSivTclrJj): unambiguously
 *   replaces lines `startLine..endLine`.
 * Any other combination is left untouched so the strategy check still rejects
 * it with the field list.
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
    endLine === undefined &&
    newContent !== undefined;
  if (findWithNewContentOnly) {
    return { replace: newContent, newContent: undefined };
  }

  const lineRangeWithReplaceOnly =
    find === undefined &&
    startLine !== undefined &&
    endLine !== undefined &&
    newContent === undefined &&
    replace !== undefined;
  if (lineRangeWithReplaceOnly) {
    return { replace: undefined, newContent: replace };
  }

  return { replace, newContent };
}
