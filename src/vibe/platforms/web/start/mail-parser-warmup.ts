import { warmMailParserWorker } from "@/messenger/mail-parser/parse-mail";

import { startStartupPhase } from "./startup-phases";

/**
 * Start the mail parser thread before the node serves traffic. Every mail
 * parse runs there (src/messenger/mail-parser/parse-mail.ts); the main thread
 * never loads mailparser. Its cold load evaluates encoding-japanese's tables
 * and builds iconv-lite's GBK codec synchronously, which stalled the first
 * mail-bill-scan after every deploy by 160-700 ms (prod [EventLoop]
 * CusD5zUc/5UNrcYvC/GLYNoEjW); the parses themselves stalled mail sync by
 * 200-340 ms (y37fecNU, K1gInkXs). Warming waits for the thread to load it.
 */
export async function warmMailParser(
  beginPhase: (label: string) => () => void = startStartupPhase,
): Promise<void> {
  const endPhase = beginPhase("mail-parser-worker");
  try {
    await warmMailParserWorker();
  } finally {
    endPhase();
  }
}
