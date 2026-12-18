import type { ParsedMail } from "mailparser";

/** The serializable subset of mailparser's options the app uses. */
export interface MailParseOptions {
  skipHtmlToText?: boolean;
  skipTextToHtml?: boolean;
  skipImageLinks?: boolean;
  keepCidLinks?: boolean;
  keepDeliveryStatus?: boolean;
  maxHtmlLengthToParse?: number;
}

export type MailParseRequest =
  | { id: number; kind: "warm" }
  | {
      id: number;
      kind: "parse";
      raw: Uint8Array | string;
      options: MailParseOptions;
    };

export type MailParseReply =
  | { id: number; kind: "warm" }
  | { id: number; kind: "mail"; mail: ParsedMail }
  | { id: number; kind: "error"; errorName: string };
