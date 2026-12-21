import { afterAll, describe, expect, it } from "bun:test";

import { concatBuffersChunked, ownBufferChunked } from "./chunked-buffer";
import {
  closeMailParserWorker,
  MailParseError,
  parseMail,
  warmMailParserWorker,
} from "./parse-mail";

const raw = Buffer.from(
  [
    "From: Ada Example <ada@example.com>",
    "To: help@example.com",
    "Subject: =?utf-8?q?Gr=C3=BC=C3=9Fe?=",
    "Date: Thu, 17 Dec 2026 04:19:03 +0000",
    "Message-ID: <fixture-1@example.com>",
    "MIME-Version: 1.0",
    'Content-Type: multipart/mixed; boundary="b1"',
    "",
    "--b1",
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: quoted-printable",
    "",
    "Sch=C3=B6ne Gr=C3=BC=C3=9Fe",
    "--b1",
    "Content-Type: application/pdf; name=bill.pdf",
    "Content-Disposition: attachment; filename=bill.pdf",
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from("%PDF-1.4 fixture").toString("base64"),
    "--b1--",
    "",
  ].join("\r\n"),
);

afterAll(async () => {
  await closeMailParserWorker();
});

describe("parseMail", () => {
  it("parses in the worker and returns Buffers, Maps and Dates", async () => {
    await warmMailParserWorker();
    const mail = await parseMail(raw, { skipTextToHtml: true });
    expect(mail.subject).toBe("Grüße");
    expect(mail.text?.trim()).toBe("Schöne Grüße");
    expect(mail.from?.value[0]?.address).toBe("ada@example.com");
    expect(mail.date).toBeInstanceOf(Date);
    expect(mail.date?.toISOString()).toBe("2026-12-17T04:19:03.000Z");
    expect(mail.headers).toBeInstanceOf(Map);
    expect(mail.headers.get("message-id")).toBe("<fixture-1@example.com>");
    const [attachment] = mail.attachments;
    expect(attachment?.filename).toBe("bill.pdf");
    expect(Buffer.isBuffer(attachment?.content)).toBe(true);
    expect(attachment?.content.toString("utf8")).toBe("%PDF-1.4 fixture");
  });

  it("transfers a copy and leaves the caller's pooled Buffer intact", async () => {
    // A pooled slice: other Buffers share its ArrayBuffer.
    const pool = Buffer.alloc(raw.length + 32, 0x2a);
    raw.copy(pool, 16);
    const slice = pool.subarray(16, 16 + raw.length);
    const mail = await parseMail(slice);
    expect(mail.subject).toBe("Grüße");
    expect(slice.byteLength).toBe(raw.length);
    expect(slice.equals(raw)).toBe(true);
    expect(pool[0]).toBe(0x2a);
    expect(pool[pool.length - 1]).toBe(0x2a);
    expect(mail.attachments[0]?.content.toString("utf8")).toBe(
      "%PDF-1.4 fixture",
    );
  });

  it("serves concurrent parses by id and accepts strings", async () => {
    const results = await Promise.all(
      ["one", "two", "three"].map((subject) =>
        parseMail(`Subject: ${subject}\r\n\r\nbody ${subject}`),
      ),
    );
    expect(results.map((mail) => mail.subject)).toEqual([
      "one",
      "two",
      "three",
    ]);
  });

  it("rejects pending parses when the worker stops and restarts on the next", async () => {
    const outcome = parseMail(raw).then(
      () => null,
      (error: Error) => error,
    );
    await closeMailParserWorker();
    expect(await outcome).toBeInstanceOf(MailParseError);
    const mail = await parseMail(raw);
    expect(mail.subject).toBe("Grüße");
  });

  it("yields to the event loop when copying and concatenating multi-slice mail buffers", async () => {
    const parts = Array.from({ length: 5 }, (_, index) =>
      Buffer.alloc(300 * 1024, 0x41 + index),
    );
    let ticksDuringConcat = 0;
    const concatPromise = concatBuffersChunked(parts);
    const bumpConcat = (): void => {
      ticksDuringConcat += 1;
    };
    setImmediate(bumpConcat);
    const combined = await concatPromise;
    expect(combined.byteLength).toBe(5 * 300 * 1024);
    expect(combined[0]).toBe(0x41);
    expect(combined[300 * 1024]).toBe(0x42);
    expect(combined[combined.byteLength - 1]).toBe(0x45);
    expect(ticksDuringConcat).toBeGreaterThanOrEqual(1);

    let ticksDuringOwn = 0;
    const ownPromise = ownBufferChunked(combined);
    setImmediate(() => {
      ticksDuringOwn += 1;
    });
    const owned = await ownPromise;
    expect(owned.byteLength).toBe(combined.byteLength);
    expect(Buffer.from(owned).equals(combined)).toBe(true);
    expect(ticksDuringOwn).toBeGreaterThanOrEqual(1);
  });
});
