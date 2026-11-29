export function matchingBulkReview(
  reviewed: string[] | null,
  displayed: readonly { fingerprint: string }[] | undefined,
): string[] | null {
  if (
    !reviewed ||
    displayed?.length !== reviewed.length ||
    !displayed.every((log, index) => log.fingerprint === reviewed[index])
  ) {
    return null;
  }
  return reviewed;
}
