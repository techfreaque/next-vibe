export interface ParsedAcceptLanguage {
  /** Primary language subtag of the most preferred entry (e.g. "hi"). */
  primary: string | null;
  /**
   * Normalized q-ordered top 3 BCP-47 language tags, comma-separated
   * (e.g. "hi-IN,hi,en-US").
   */
  top: string | null;
}

const MAX_HEADER_LENGTH = 512;
const MAX_TOP_TAGS = 3;
const SUBTAG_RE = /^[a-z0-9]{1,8}$/i;
const PRIMARY_LANG_RE = /^[a-z]{2,3}$/i;
const SCRIPT_RE = /^[a-z]{4}$/i;
const REGION_RE = /^([a-z]{2}|\d{3})$/i;
const Q_PARAM_RE = /^q\s*=\s*(.*)$/i;

/**
 * Normalize one BCP-47 language tag to canonical casing (`lang[-Script][-REGION]`)
 * with `_` normalized to `-`. Returns null for `*` or malformed tags.
 */
export function normalizeAcceptLanguageTag(
  rawTag: string | null | undefined,
): string | null {
  if (!rawTag) {
    return null;
  }
  const parts = rawTag.trim().replaceAll("_", "-").split("-");
  if (parts.length === 0 || parts.some((part) => !SUBTAG_RE.test(part))) {
    return null;
  }
  const primary = parts[0];
  if (!primary || !PRIMARY_LANG_RE.test(primary)) {
    return null;
  }
  const out = [primary.toLowerCase()];
  let index = 1;
  const maybeScript = parts[index];
  if (maybeScript && SCRIPT_RE.test(maybeScript)) {
    out.push(maybeScript[0].toUpperCase() + maybeScript.slice(1).toLowerCase());
    index += 1;
  }
  const maybeRegion = parts[index];
  if (maybeRegion && REGION_RE.test(maybeRegion)) {
    out.push(maybeRegion.toUpperCase());
  }
  return out.join("-");
}

/**
 * Parse a browser `Accept-Language` header into:
 * - `primary`: primary language subtag of the highest-priority entry ("hi")
 * - `top`: normalized q-ordered top 3 distinct tags ("hi-IN,hi,en-US")
 *
 * Ties preserve header order. Ignores `*`, zero/invalid/out-of-range weights,
 * and malformed tags. Reads no other headers.
 */
export function parseAcceptLanguage(
  header: string | null | undefined,
): ParsedAcceptLanguage {
  if (!header) {
    return { primary: null, top: null };
  }
  const entries: Array<{
    primary: string;
    tag: string;
    q: number;
    index: number;
  }> = [];
  const rawParts = header.slice(0, MAX_HEADER_LENGTH).split(",");
  for (let index = 0; index < rawParts.length; index += 1) {
    const part = rawParts[index];
    if (!part) {
      continue;
    }
    const [rawTag, ...params] = part.trim().split(";");
    const tag = normalizeAcceptLanguageTag(rawTag);
    if (!tag) {
      continue;
    }
    let q = 1;
    let invalidQ = false;
    for (const rawParam of params) {
      const match = Q_PARAM_RE.exec(rawParam.trim());
      if (!match) {
        continue;
      }
      const rawValue = match[1]?.trim() ?? "";
      const parsed = rawValue === "" ? Number.NaN : Number(rawValue);
      if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 1) {
        invalidQ = true;
      } else {
        q = parsed;
      }
      break;
    }
    if (invalidQ) {
      continue;
    }
    const primary = tag.split("-")[0];
    if (!primary) {
      continue;
    }
    entries.push({ primary, tag, q, index });
  }
  if (entries.length === 0) {
    return { primary: null, top: null };
  }
  const ordered = entries.toSorted((a, b) => b.q - a.q || a.index - b.index);
  const topTags: string[] = [];
  const seen = new Set<string>();
  for (const entry of ordered) {
    if (seen.has(entry.tag)) {
      continue;
    }
    seen.add(entry.tag);
    topTags.push(entry.tag);
    if (topTags.length === MAX_TOP_TAGS) {
      break;
    }
  }
  return {
    primary: ordered[0]?.primary ?? null,
    top: topTags.length > 0 ? topTags.join(",") : null,
  };
}

/**
 * Primary language subtag of the browser's most preferred Accept-Language
 * entry ("hi-IN,hi;q=0.9,en;q=0.8" -> "hi"). Stored on leads at creation so
 * demand for a language is measurable before we serve it (the chosen locale
 * only shows what we already offer). Null when absent, "*" or malformed.
 */
export function primaryAcceptLanguage(
  header: string | null | undefined,
): string | null {
  return parseAcceptLanguage(header).primary;
}

/**
 * Normalized q-ordered top 3 Accept-Language tags ("hi-IN,hi;q=0.9,en-US;q=0.8"
 * -> "hi-IN,hi,en-US"). Null when absent, "*" or malformed.
 */
export function topAcceptLanguages(
  header: string | null | undefined,
): string | null {
  return parseAcceptLanguage(header).top;
}
