import { parseError } from "../../core/utils/parse-error";
import type { EndpointLogger } from "../../logger/types";

/**
 * Runs one step of the watcher. It lives in the process of the dev server, so
 * an error in it must not end that process: it is logged, the last good output
 * stays, and the next change tries again.
 */
export async function keepWatching(
  logger: EndpointLogger,
  step: string,
  work: () => void | Promise<void>,
): Promise<boolean> {
  try {
    await work();
    return true;
  } catch (error) {
    logger.error(
      `The dev watcher failed while ${step}. The last generated files stay in use.`,
      parseError(error),
    );
    return false;
  }
}
