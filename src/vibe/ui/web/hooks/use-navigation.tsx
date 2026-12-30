import { useRouter as useNextRouter } from "next/navigation";
import { useMemo } from "react";

import { switchOnPageChange } from "../../../logger/stale-build";
import { silentPushState, silentReplaceState } from "../lib/location";

// Re-export Next.js navigation hooks for web
export { useParams, usePathname, useSearchParams } from "next/navigation";

/** The Next.js router. A tab on an old build loads the next page in full. */
export function useRouter(): ReturnType<typeof useNextRouter> {
  const router = useNextRouter();
  return useMemo(
    () => ({
      ...router,
      push: (href, options): void => {
        if (!switchOnPageChange(href)) {
          router.push(href, options);
        }
      },
      replace: (href, options): void => {
        if (!switchOnPageChange(href, "replace")) {
          router.replace(href, options);
        }
      },
    }),
    [router],
  );
}

const silentHistory = {
  pushState: (url: string, navState?: string): void => {
    if (!switchOnPageChange(url)) {
      silentPushState(url, navState);
    }
  },
  replaceState: silentReplaceState,
};

/**
 * Update browser history without fetching a route. Next.js synchronizes its
 * router with these writes, so skip URL-only replacements of the current URL.
 */
export function useSilentHistory(): typeof silentHistory {
  return silentHistory;
}
