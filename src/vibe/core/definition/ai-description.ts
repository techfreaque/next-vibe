/**
 * The text a model reads to choose and call a tool. Every AI surface asks here;
 * screens, the command list and pages for people read `description`. Works on a
 * definition (translation keys) and on a serialized catalog entry (texts).
 */
export function aiDescriptionOf<TText extends string>(source: {
  readonly description: TText;
  readonly aiDescription?: TText;
}): TText {
  return source.aiDescription ?? source.description;
}
