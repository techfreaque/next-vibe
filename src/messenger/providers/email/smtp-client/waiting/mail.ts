import type { SmtpAttachment, SmtpSendParams } from "../repository";

/** An app mail that could not be handed over yet, stored on its `emails` row. */
export interface WaitingMail {
  params: Omit<
    SmtpSendParams,
    | "accountOverride"
    | "attachments"
    | "deliveryReportMessageId"
    | "onceKey"
    | "recoverableMail"
    | "validUntil"
    | "waitingId"
  >;
  /** File contents in base64. */
  attachments: (Omit<SmtpAttachment, "content"> & { content: string })[];
  /** The caller already knows the mail by this Message-ID. */
  messageId: string;
  /** ISO times: when it first had to wait, and when its content runs out. */
  since: string;
  validUntil?: string;
  /** Its long wait is in the error log. */
  reported?: true;
}
