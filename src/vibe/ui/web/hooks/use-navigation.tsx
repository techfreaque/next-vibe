// Re-export Next.js navigation hooks for web
export {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

import { HISTORY_NAV_STATE_KEY, silentReplaceState } from "../lib/location";

/**
 * Update browser history without fetching a route. Next.js synchronizes its
 * router with these writes, so skip URL-only replacements of the current URL.
 */
export function useSilentHistory(): {
  pushState: (url: string, navState?: string) => void;
  replaceState: (url: string, navState?: string) => void;
} {
  return {
    // Next.js copies its own router state into the object we pass.
    pushState: (url: string, navState?: string): void => {
      window.history.pushState(
        navState === undefined ? null : { [HISTORY_NAV_STATE_KEY]: navState },
        "",
        url,
      );
    },
    replaceState: (url: string, navState?: string): void => {
      if (navState === undefined) {
        silentReplaceState(url);
      } else {
        window.history.replaceState(
          { [HISTORY_NAV_STATE_KEY]: navState },
          "",
          url,
        );
      }
    },
  };
}
