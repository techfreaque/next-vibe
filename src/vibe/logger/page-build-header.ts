/** Client-reported deployment evidence for HTTP failures. */
export const PAGE_BUILD_HEADER_NAME = "x-vibe-page-build";

export function readPageBuildId(value: string | null): string | null {
  return value !== null && /^[a-z0-9_-]{1,64}$/i.test(value) ? value : null;
}
