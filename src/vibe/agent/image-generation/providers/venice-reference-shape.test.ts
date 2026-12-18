import { expect, it } from "bun:test";
import sharp from "sharp";

import {
  padReferenceForQwenEdit,
  referencePaddingCanvas,
} from "./venice-reference-shape";

it("pads only references longer than 3:2", () => {
  // Prod hK2O / KH5U: the references Venice blacked out.
  expect(referencePaddingCanvas(1080, 2400)).toEqual({
    width: 1600,
    height: 2400,
  });
  expect(referencePaddingCanvas(1024, 1822)).toEqual({
    width: 1215,
    height: 1822,
  });
  expect(referencePaddingCanvas(2400, 1080)).toEqual({
    width: 2400,
    height: 1600,
  });
  expect(referencePaddingCanvas(1024, 1536)).toBeNull();
  expect(referencePaddingCanvas(1024, 1024)).toBeNull();
});

it("centres the reference on a 2:3 canvas filled from its edges", async () => {
  const tall = await sharp({
    create: { width: 100, height: 240, channels: 3, background: "#d02020" },
  })
    .png()
    .toBuffer();
  const padded = await padReferenceForQwenEdit(tall);
  expect(padded?.original).toEqual({ width: 100, height: 240 });
  expect(padded?.sent).toEqual({ width: 160, height: 240 });
  const meta = await sharp(padded?.bytes).metadata();
  expect([meta.width, meta.height, meta.format]).toEqual([160, 240, "png"]);
  // Edge copy, not black bars: the added columns carry the edge colour.
  const { data } = await sharp(padded?.bytes)
    .extract({ left: 0, top: 120, width: 1, height: 1 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  expect([data[0], data[1], data[2]]).toEqual([208, 32, 32]);

  const square = await sharp({
    create: { width: 64, height: 64, channels: 3, background: "#000" },
  })
    .png()
    .toBuffer();
  expect(await padReferenceForQwenEdit(square)).toBeNull();
});
