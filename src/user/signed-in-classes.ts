/**
 * For static pages, which render once for everyone: the head script of the root
 * layout marks <html data-signed-in> before the first paint.
 */

/** Hide while the visitor is (hinted) signed in. */
export const HIDE_WHEN_SIGNED_IN = "[:root[data-signed-in]_&]:hidden";
/** Hide unless the visitor is (hinted) signed in. */
export const SHOW_WHEN_SIGNED_IN = "[:root:not([data-signed-in])_&]:hidden";
