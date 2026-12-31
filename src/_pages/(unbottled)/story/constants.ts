/**
 * Shared constants for the story/marketing layout.
 * Kept in a separate file so client components can import without pulling in server-side code.
 */
export const SITE_FOOTER_ID = "site-footer";

/**
 * Canonical public-site content width: the navbar and footer use it, and every
 * content section aligns its inner content to it (full-bleed backgrounds wrap it).
 * 16px gutters on phones, 24px from sm, max-w-6xl on desktop.
 */
export const SITE_CONTAINER = "mx-auto w-full max-w-6xl px-4 sm:px-6";

/**
 * Reading measure for long-form text (blog posts, legal pages). Used INSIDE
 * SITE_CONTAINER, left-aligned, so the text starts at the navbar's left edge.
 */
export const READING_MEASURE = "max-w-3xl";

/**
 * Host for an EndpointsPage widget on a site page (account area, settings,
 * subscription). Widgets bring their own 16px gutter (WidgetShell p-4), so the
 * host adds only the rest: widget content edges land on SITE_CONTAINER edges.
 */
export const SITE_WIDGET_CONTAINER = "mx-auto w-full max-w-6xl px-0 sm:px-2";
