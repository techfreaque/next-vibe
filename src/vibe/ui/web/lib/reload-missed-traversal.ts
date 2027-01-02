/**
 * A Back before hydration moves the address while the document stays the old
 * one. The router then hydrates this HTML as the other address (React #418,
 * prod apIpYQncQzJ_Obd5) and changes the page only afterwards, so the page of
 * the address is loaded instead.
 */

interface HistoryEntry {
  readonly key: string;
  readonly url: string | null;
}

/** What is read of a window. A browser without the Navigation API has none. */
export interface TraversalWindow {
  readonly navigation?: {
    readonly activation?: { readonly entry: HistoryEntry } | null;
    readonly currentEntry: HistoryEntry | null;
  };
  readonly history: Pick<History, "pushState">;
  readonly location: Pick<Location, "href" | "reload">;
  addEventListener(type: "popstate", listener: () => void): void;
  removeEventListener(type: "popstate", listener: () => void): void;
}

/** A hash is the same document, drawn the same way. */
function pageOf(url: string): string {
  return url.split("#", 1)[0] ?? url;
}

function showsAnotherPage({ navigation, location }: TraversalWindow): boolean {
  const loaded = navigation?.activation?.entry;
  const current = navigation?.currentEntry;
  return Boolean(
    loaded?.url &&
    current &&
    loaded.key !== current.key &&
    pageOf(loaded.url) !== pageOf(location.href),
  );
}

/** Call before hydration. */
export function reloadWhenTraversedBeforeHydration(
  target: TraversalWindow = window,
): void {
  const { history } = target;
  const unpatchedPushState = history.pushState;
  const check = (): void => {
    // The Next.js router patches pushState in the effect that starts its own
    // popstate listener. From then on a traversal is its job.
    if (history.pushState !== unpatchedPushState) {
      target.removeEventListener("popstate", check);
    } else if (showsAnotherPage(target)) {
      target.location.reload();
    }
  };
  target.addEventListener("popstate", check);
  check();
}
