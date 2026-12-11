import { describe, expect, it } from "bun:test";
import sharp from "sharp";

import { labelAiGeneratedImage } from "./ai-label";

const SOURCE_TYPE = "trainedAlgorithmicMedia";

async function sample(
  format: "png" | "jpeg" | "webp-lossy" | "webp-lossless",
): Promise<Buffer> {
  const image = sharp({
    create: {
      width: 33,
      height: 21,
      channels: 4,
      background: { r: 200, g: 40, b: 90, alpha: 0.5 },
    },
  });
  switch (format) {
    case "png":
      return image.png().toBuffer();
    case "jpeg":
      return image.jpeg().toBuffer();
    case "webp-lossy":
      return image.flatten().webp({ quality: 80 }).toBuffer();
    case "webp-lossless":
      return image.webp({ lossless: true }).toBuffer();
  }
}

describe("labelAiGeneratedImage", () => {
  for (const format of [
    "png",
    "jpeg",
    "webp-lossy",
    "webp-lossless",
  ] as const) {
    it(`labels a ${format} without touching its pixels`, async () => {
      const original = await sample(format);
      const { bytes, outcome } = labelAiGeneratedImage(
        original,
        "Z-Image Turbo",
      );
      expect(outcome).toBe("labelled");

      const meta = await sharp(bytes).metadata();
      expect(meta.xmp?.toString("utf8")).toContain(SOURCE_TYPE);
      expect(meta.xmp?.toString("utf8")).toContain(
        'xmp:CreatorTool="Z-Image Turbo"',
      );
      const before = await sharp(original).raw().toBuffer({
        resolveWithObject: true,
      });
      const after = await sharp(bytes).raw().toBuffer({
        resolveWithObject: true,
      });
      expect(after.info).toEqual(before.info);
      expect(after.data.equals(before.data)).toBe(true);

      // A second pass sees the label and leaves the file alone.
      expect(labelAiGeneratedImage(bytes, "x").outcome).toBe("has-xmp");
    });
  }

  it("never touches an image that carries C2PA", async () => {
    const png = await sample("png");
    const iend = png.length - 12;
    const crc = Buffer.alloc(4);
    const caBX = Buffer.concat([
      Buffer.from([0, 0, 0, 4]),
      Buffer.from("caBXjumb", "latin1"),
      crc,
    ]);
    const signed = Buffer.concat([
      png.subarray(0, iend),
      caBX,
      png.subarray(iend),
    ]);
    const result = labelAiGeneratedImage(signed, "x");
    expect(result.outcome).toBe("has-provenance");
    expect(result.bytes).toBe(signed);
  });

  it("escapes the model name and skips unknown containers", () => {
    expect(
      labelAiGeneratedImage(Buffer.from("GIF89a"), 'a"<b>').outcome,
    ).toBe("unsupported");
  });
});
