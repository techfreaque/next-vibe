/**
 * What `src/_pages/(<site>)/llms.ts` exports as `llmsDocument`: the Markdown of
 * /llms.txt ("short") and /llms-full.txt ("full"), llmstxt.org. A site without
 * the file has neither.
 */
export type LlmsVariant = "short" | "full";

export type SiteLlms = (
  requestedLocale: string,
  variant: LlmsVariant,
) => Promise<string>;
