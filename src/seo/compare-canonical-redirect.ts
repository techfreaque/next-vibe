const COMPARE_PATH_RE = /^models\/compare\/([^/]+)\/([^/]+)$/;

/** Locale-less redirect target for a known pair in non-canonical slug or pair order. */
export async function compareCanonicalRedirectPath(
  rest: string,
): Promise<string | null> {
  const [, rawA, rawB] = COMPARE_PATH_RE.exec(rest) ?? [];
  if (rawA === undefined || rawB === undefined) {
    return null;
  }

  // Only compare requests need the public model registry.
  const { canonicalComparisonPath, findPublicModelId } =
    await import("next-vibe/agent/models/public-catalog/model-facts");
  const left = findPublicModelId(rawA);
  const right = findPublicModelId(rawB);
  if (left === null || right === null || left === right) {
    return null;
  }

  const target = canonicalComparisonPath(left, right);
  return target === `/${rest}` ? null : target;
}
