import { addWindowListener, getPageScope } from "next-vibe/ui/lib/dom";
import { waitForRequestRetry } from "next-vibe/unified-ui/hooks/request-retry";

const CANCEL_COPY_PAUSE_MS = 2_000;

/**
 * A Stop lost on a dead line goes out again while the thread still shows it as
 * stopping: stream-finished ends that, and so does the server's answer. The
 * server answers a second cancel without doing anything twice.
 */
export async function cancelUntilAnswered<
  R extends { success: boolean; noHttpResponse?: boolean },
>(
  send: () => Promise<R>,
  isStillStopping: () => boolean,
  pageCanSend = async (): Promise<boolean> =>
    (await waitForRequestRetry(Date.now())).outcome === "retry",
): Promise<R> {
  // The page may close between two copies. This one goes out with keepalive:
  // the browser goes on with it after the page is gone.
  const stopLastCopy = getPageScope()
    ? addWindowListener("pagehide", () => {
        if (isStillStopping()) {
          void send();
        }
      })
    : undefined;
  try {
    let result = await send();
    while (!result.success && result.noHttpResponse && isStillStopping()) {
      await new Promise((resolve) => {
        setTimeout(resolve, CANCEL_COPY_PAUSE_MS);
      });
      if (!isStillStopping() || !(await pageCanSend()) || !isStillStopping()) {
        return result;
      }
      result = await send();
    }
    return result;
  } finally {
    stopLastCopy?.();
  }
}
