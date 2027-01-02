import { hasPage } from "./has-page";

/**
 * Where "home" leads from sign-in, error and not-found pages, without the
 * locale: into the chat, or to the start page of a site that has none.
 */
export function appHomePath(
  onSite: (path: string) => boolean = hasPage,
): string {
  return onSite("/threads") ? "/threads" : "";
}
