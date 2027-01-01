/**
 * What `src/_pages/(<site>)/sitemap-pages.ts` exports as `sitemapPages`: the
 * pages search engines shall find, without locale and with a leading slash.
 * They take the place of the shared list. The start page is an empty text.
 */
export type SitemapPages = () => Promise<readonly string[]>;
