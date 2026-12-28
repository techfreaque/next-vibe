/**
 * A chat message on its way: until the server has it, the page must not look
 * as if the AI worked on it.
 *
 * A connection that dies unnoticed swallows the request for a minute and more
 * before the browser reports it. So a send without an answer asks our hub a
 * small question over the same HTTP connection. If that stays unanswered too,
 * the thread says that the message has not arrived yet, until this message is
 * confirmed: a line that answers again proves nothing about a request that
 * still hangs on the dead connection.
 */

import { askHubOnPageConnection } from "../../../../realtime/client/line-check";

/** A healthy send is confirmed well within this. */
const FIRST_QUESTION_AFTER_MS = 5_000;
const QUESTION_GAP_MS = 3_000;
const QUESTION_TIMEOUT_MS = 4_000;

/** Reports a dead line once, unless the returned function was called before. */
export function watchUnconfirmedSend(
  onLineDead: () => void,
  ask: (timeoutMs: number) => Promise<boolean> = async (timeoutMs) =>
    (await askHubOnPageConnection(timeoutMs)).answered,
): () => void {
  let ended = false;
  let timer: ReturnType<typeof setTimeout>;
  const askLater = (ms: number): void => {
    timer = setTimeout(() => {
      void ask(QUESTION_TIMEOUT_MS).then((answered) => {
        if (ended) {
          return undefined;
        }
        if (answered) {
          askLater(QUESTION_GAP_MS);
        } else {
          onLineDead();
        }
        return undefined;
      });
    }, ms);
  };
  askLater(FIRST_QUESTION_AFTER_MS);
  return () => {
    ended = true;
    clearTimeout(timer);
  };
}
