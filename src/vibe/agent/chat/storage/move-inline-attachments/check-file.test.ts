import { describe, expect, it } from "bun:test";

import { TINY_PNG } from "../../testing/e2e-seed";
import { fileTypeFromStart } from "../inline-media";
import { checkInlineFile } from "./check-file";

const PNG = TINY_PNG.toString("base64");
const encode = (text: string): string => Buffer.from(text).toString("base64");
const kind = (data: string, type: string | undefined): string =>
  checkInlineFile(data, type).kind;

describe("file inside a message row", () => {
  it("keeps bytes and type as they are", () => {
    const file = checkInlineFile(PNG, "image/png");
    if (file.kind !== "file") {
      expect.unreachable("a valid picture");
    }
    expect(file.bytes.equals(TINY_PNG)).toBe(true);
    expect(file.mimeType).toBe("image/png");
    expect(kind(PNG.replace(/=+$/, ""), "image/png")).toBe("file");
  });

  it("leaves what cannot be read", () => {
    expect(kind(`${PNG.slice(0, 20)}*${PNG.slice(21)}`, "image/png")).toBe(
      "undecodable",
    );
    expect(kind("AAAAA", "text/plain")).toBe("undecodable");
    // Bits that decoding would drop.
    expect(kind("AB==", "text/plain")).toBe("undecodable");
  });

  it("leaves a file whose content is something else than its type", () => {
    expect(kind(PNG, "image/jpeg")).toBe("wrongType");
    expect(kind(PNG, "application/pdf")).toBe("wrongType");
    expect(kind(PNG, "text/plain")).toBe("wrongType");
    expect(kind(encode("just text"), "image/png")).toBe("wrongType");
    expect(kind(encode("just text"), "application/pdf")).toBe("wrongType");
    expect(kind(PNG, undefined)).toBe("wrongType");
    expect(kind(PNG, "picture")).toBe("wrongType");
  });

  it("tells a WebP picture from a WAV sound", () => {
    const riff = (format: string): string =>
      Buffer.concat([
        Buffer.from("RIFF"),
        Buffer.from([0x24, 0xf8, 0x01, 0x00]),
        Buffer.from(`${format}rest`),
      ]).toString("base64");
    expect(fileTypeFromStart(riff("WEBP"))).toBe("image/webp");
    expect(fileTypeFromStart(riff("WAVE"))).toBe("audio/wav");
    expect(kind(riff("WEBP"), "image/webp")).toBe("file");
    expect(kind(riff("WAVE"), "audio/x-wav")).toBe("file");
  });

  it("knows the names one format goes by", () => {
    const mp4 = Buffer.concat([
      Buffer.from([0, 0, 0, 24]),
      Buffer.from("ftypisom0000"),
    ]).toString("base64");
    for (const type of ["video/mp4", "video/quicktime", "audio/mp4"]) {
      expect(kind(mp4, type)).toBe("file");
    }
    const zip = encode("PK\u0003\u0004 rest of the file");
    expect(
      kind(
        zip,
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ),
    ).toBe("file");
    expect(kind(zip, "image/webp")).toBe("wrongType");
    expect(kind(encode("%PDF-1.7 rest"), "application/pdf")).toBe("file");
    expect(kind(encode("a,b\n1,2"), "text/csv; charset=utf-8")).toBe("file");
    expect(kind(encode("<svg/>"), "image/svg+xml")).toBe("file");
    expect(kind(PNG, "application/octet-stream")).toBe("file");
  });
});
