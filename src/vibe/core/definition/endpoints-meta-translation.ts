/**
 * A translated catalog differs from the English one only in its texts. Storing
 * just those keeps the rest once in memory: ten full catalogs were 450,000 of
 * the 1.5 million objects each garbage collection of the server walks.
 */

import type { EndpointMeta } from "./endpoints-meta";

export type EndpointMetaText = Partial<
  Pick<
    EndpointMeta,
    "title" | "titleShort" | "description" | "aiDescription" | "tags"
  >
>;

/** The texts of `entry` that are not the English ones. */
export function endpointMetaText(
  entry: EndpointMeta,
  english: EndpointMeta,
): EndpointMetaText {
  const { title, titleShort, description, aiDescription, tags } = entry;
  return {
    ...(title === english.title ? {} : { title }),
    ...(titleShort === english.titleShort ? {} : { titleShort }),
    ...(description === english.description ? {} : { description }),
    ...(aiDescription === english.aiDescription ? {} : { aiDescription }),
    ...(tags.length === english.tags.length &&
    tags.every((tag, index) => tag === english.tags[index])
      ? {}
      : { tags }),
  };
}

/** The English catalog with the texts of one language, keyed by tool name. */
export function translateEndpointsMeta(
  english: readonly EndpointMeta[],
  texts: Readonly<Record<string, EndpointMetaText>>,
): EndpointMeta[] {
  return english.map((entry) => ({ ...entry, ...texts[entry.toolName] }));
}
