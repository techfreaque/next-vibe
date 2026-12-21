import "server-only";

import { createHash } from "node:crypto";

import type Imap from "imap";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { concatBuffersChunked } from "@/messenger/mail-parser/chunked-buffer";
import { createImap } from "@/messenger/providers/email/imap-client/safe-imap";

import type { SystemMailboxConfig } from "../config";
import { maxMessageBytes } from "./attachments";
import { pickBillMailboxUids, type RecordedBillUids } from "./uid-order";

const processedFlag = "$VibeBillProcessed";
const mailboxKeywordsSchema = z.object({ keywords: z.array(z.string()) });
const messageAttributesSchema = z.object({
  uid: z.number().int().positive(),
  size: z.number().nonnegative().optional(),
});

export interface BillMailboxMessage {
  uid: number;
  raw: Buffer | null;
}

export interface BillMailbox {
  namespace: string;
  uidValidity: string;
  uids: readonly number[];
  read: (uid: number) => Promise<BillMailboxMessage | null>;
  markProcessed: (uid: number, logger: EndpointLogger) => Promise<boolean>;
  close: () => void;
}

function connect(config: SystemMailboxConfig["imap"]): Promise<Imap | null> {
  return new Promise((resolve) => {
    const imap = createImap({
      host: config.host,
      port: config.port,
      user: config.username,
      password: config.password,
      tls: config.secure,
      tlsOptions: { rejectUnauthorized: true, servername: config.host },
      connTimeout: 12000,
      authTimeout: 12000,
    });
    const finish = (connection: Imap | null): void => {
      clearTimeout(deadline);
      imap.off("ready", ready);
      imap.off("error", failed);
      imap.off("close", failed);
      resolve(connection);
      if (!connection) {
        imap.destroy();
      }
    };
    const ready = (): void => finish(imap);
    const failed = (): void => finish(null);
    const deadline = setTimeout(failed, 25000);
    imap.once("ready", ready);
    imap.once("error", failed);
    imap.once("close", failed);
    imap.connect();
  });
}

function selectBox(
  imap: Imap,
  folder: string,
  readOnly: boolean,
): Promise<Imap.Box | null> {
  return new Promise((resolve) => {
    imap.openBox(folder, readOnly, (error, box) => resolve(error ? null : box));
  });
}

function search(
  imap: Imap,
  sender: string,
  skipProcessed: boolean,
  receivedRange?: { since: Date; before: Date },
): Promise<number[] | null> {
  const criteria = skipProcessed
    ? [
        ["FROM", sender],
        ["UNKEYWORD", processedFlag],
      ]
    : [["FROM", sender]];
  if (receivedRange) {
    criteria.push(
      ["SINCE", receivedRange.since.toUTCString()],
      ["BEFORE", receivedRange.before.toUTCString()],
    );
  }
  return new Promise((resolve) => {
    imap.search(criteria, (error, uids) => resolve(error ? null : uids));
  });
}

function readMail(imap: Imap, uid: number): Promise<BillMailboxMessage | null> {
  return new Promise((resolve) => {
    const fetch = imap.fetch(uid, { bodies: "", markSeen: false, size: true });
    let pending: { uid: number; parts: Buffer[]; oversized: boolean } | null =
      null;
    fetch.on("message", (message) => {
      let total = 0;
      const parts: Buffer[] = [];
      let selectedUid: number | undefined;
      message.once("attributes", (attributes) => {
        const parsed = messageAttributesSchema.safeParse(attributes);
        selectedUid = parsed.data?.uid;
        if ((parsed.data?.size ?? 0) > maxMessageBytes) {
          total = maxMessageBytes + 1;
        }
      });
      message.on("body", (stream) => {
        stream.on("data", (chunk: Buffer) => {
          total += chunk.length;
          if (total <= maxMessageBytes) {
            parts.push(chunk);
          }
        });
        stream.once("error", () => {
          total = maxMessageBytes + 1;
        });
      });
      message.once("end", () => {
        if (selectedUid === uid) {
          pending = {
            uid,
            parts,
            oversized: total > maxMessageBytes,
          };
        }
      });
    });
    fetch.once("error", () => resolve(null));
    fetch.once("end", () => {
      if (!pending) {
        resolve(null);
        return;
      }
      const matched = pending;
      if (matched.oversized) {
        resolve({ uid: matched.uid, raw: null });
        return;
      }
      void concatBuffersChunked(matched.parts).then(
        (raw) => resolve({ uid: matched.uid, raw }),
        () => resolve(null),
      );
    });
  });
}

/** Why the mailbox could not be opened: sign-in, folder or search. */
export interface BillMailboxFailure {
  failure: "login" | "folder" | "search";
}

export async function openBillMailbox(
  config: SystemMailboxConfig["imap"],
  folder: string,
  senders: readonly string[],
  limit: number,
  dryRun: boolean,
  includeProcessed = false,
  recordedUids?: (
    namespace: string,
    uidValidity: string,
  ) => Promise<RecordedBillUids>,
  receivedRange?: { since: Date; before: Date },
): Promise<BillMailbox | BillMailboxFailure> {
  const imap = await connect(config);
  if (!imap) {
    return { failure: "login" };
  }
  const box = await selectBox(imap, folder, dryRun);
  if (
    !box ||
    !box.persistentUIDs ||
    !Number.isSafeInteger(box.uidvalidity) ||
    box.uidvalidity <= 0
  ) {
    imap.end();
    return { failure: "folder" };
  }
  // node-imap reports custom permanent flags as keywords, separate from
  // system flags. An existing keyword is writable without the wildcard.
  const supportsProcessedKeyword =
    box.newKeywords ||
    (mailboxKeywordsSchema
      .safeParse(box)
      .data?.keywords.some(
        (keyword) => keyword.toLowerCase() === processedFlag.toLowerCase(),
      ) ??
      false);
  const matches = await Promise.all(
    [...new Set(senders)].map((sender) =>
      search(
        imap,
        sender,
        supportsProcessedKeyword && !includeProcessed,
        receivedRange,
      ),
    ),
  );
  if (matches.some((set) => set === null)) {
    imap.end();
    return { failure: "search" };
  }
  const namespace = createHash("sha256")
    .update(
      JSON.stringify([
        config.host.toLowerCase(),
        config.port,
        config.username.toLowerCase(),
        box.name,
      ]),
    )
    .digest("hex");
  const uidValidity = String(box.uidvalidity);
  const recorded = await recordedUids?.(namespace, uidValidity).catch(
    () => null,
  );
  if (recorded === null) {
    imap.end();
    return { failure: "search" };
  }
  const uids = pickBillMailboxUids(
    matches.map((set) => set ?? []),
    recorded,
    limit,
  );
  return {
    namespace,
    uidValidity,
    uids,
    read: (uid) => readMail(imap, uid),
    markProcessed: async (uid, logger) => {
      if (dryRun || !supportsProcessedKeyword || box.readOnly) {
        return false;
      }
      try {
        await new Promise<void>((resolve, reject) => {
          imap.addKeywords(uid, processedFlag, (error) => {
            if (error) {
              reject(error);
            } else {
              resolve();
            }
          });
        });
        return true;
      } catch (error) {
        const reply =
          error instanceof Error && "type" in error ? error.type : undefined;
        logger.error("Bill mailbox processed flag write failed", {
          protocol: "imap",
          reply: reply === "no" || reply === "bad" ? reply : undefined,
        });
        return false;
      }
    },
    close: () => imap.end(),
  };
}
