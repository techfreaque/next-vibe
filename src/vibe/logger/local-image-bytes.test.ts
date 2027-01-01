/** What the report says about a picture that never came from a server. */

import { afterEach, expect, it } from "bun:test";

import { readLocalImageBytes } from "./local-image-bytes";

const original = Object.getOwnPropertyDescriptor(globalThis, "Image");

afterEach(() => {
  if (original) {
    Object.defineProperty(globalThis, "Image", original);
  } else {
    Reflect.deleteProperty(globalThis, "Image");
  }
});

it.each([true, false])(
  "reads an embedded picture and tells whether it decodes again: %p (prod L2oIwuaIcj__qxJj)",
  async (decodes) => {
    Object.defineProperty(globalThis, "Image", {
      configurable: true,
      value: class {
        src = "";
        decode(): Promise<void> {
          return decodes
            ? Promise.resolve()
            : Promise.reject(new Error("EncodingError"));
        }
      },
    });
    const src = `data:image/webp;base64,${btoa("RIFF\u0001\u0002\u0003\u0004WEBPVP8L")}`;
    expect(await readLocalImageBytes(src)).toEqual({
      size: 16,
      mimeType: "image/webp",
      signature: "RIFF....WEBP",
      decodesAgain: decodes,
    });
  },
);

it("reads the person's own picture back: its kind when the bytes are there, nothing once the address is given up", async () => {
  const url = URL.createObjectURL(
    new Blob(["\0\0\0\u0018ftypheic\0\0"], { type: "image/heic" }),
  );
  expect(await readLocalImageBytes(url)).toEqual({
    size: 14,
    mimeType: "image/heic",
    signature: "....ftypheic",
    decodesAgain: false,
  });
  URL.revokeObjectURL(url);
  expect(await readLocalImageBytes(url)).toEqual({
    size: 0,
    mimeType: null,
    signature: null,
    decodesAgain: false,
  });
});
