/**
 * Task tags and links: how typed values are cleaned and shown. Shared by the
 * repositories and the widgets (no server code here).
 */

import type { ProjectTaskLink } from "../../db";

/** Tags trimmed, without empties and duplicates (case-insensitive), in input order. */
export function cleanTags(tags: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of tags) {
    const tag = raw.trim().replace(/^#/u, "").slice(0, 60);
    const key = tag.toLowerCase();
    if (tag && !seen.has(key)) {
      seen.add(key);
      result.push(tag);
    }
  }
  return result;
}

/**
 * Links as typed: "https://...", a reference such as a commit hash, or
 * "Label | target". Empty lines and duplicates drop out.
 */
export function parseTaskLinks(lines: readonly string[]): ProjectTaskLink[] {
  const seen = new Set<string>();
  const result: ProjectTaskLink[] = [];
  for (const line of lines) {
    const text = line.trim();
    if (!text) {
      continue;
    }
    const split = text.lastIndexOf(" | ");
    const label = split > 0 ? text.slice(0, split).trim() : "";
    const target = (split > 0 ? text.slice(split + 3) : text).trim();
    if (!target || seen.has(target)) {
      continue;
    }
    seen.add(target);
    result.push({
      target: target.slice(0, 2000),
      label: label ? label.slice(0, 200) : null,
    });
  }
  return result;
}

/** A stored link in the one-line form the link field takes. */
export function formatTaskLink(link: ProjectTaskLink): string {
  return link.label ? `${link.label} | ${link.target}` : link.target;
}
