// Re-export Next.js navigation hooks for web
export {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

import { silentPushState, silentReplaceState } from "../lib/location";

const silentHistory = {
  pushState: silentPushState,
  replaceState: silentReplaceState,
};

/**
 * Update browser history without fetching a route. Next.js synchronizes its
 * router with these writes, so skip URL-only replacements of the current URL.
 */
export function useSilentHistory(): typeof silentHistory {
  return silentHistory;
}
