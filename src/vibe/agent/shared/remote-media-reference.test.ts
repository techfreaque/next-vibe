import { expect, test } from "bun:test";
import { coreEnv } from "next-vibe/core/env";

import {
  describeOwnMediaPath,
  directShareMediaUrl,
} from "./remote-media-reference";

test("identifies a malformed app upload link without retaining private path segments", () => {
  const relativeUrl = "/files/uploads/fixture/private-image.png?signature=secret";
  expect(
    describeOwnMediaPath(new URL(relativeUrl, coreEnv.NEXT_PUBLIC_APP_URL)),
  ).toEqual({ ownPathKind: "files-uploads", ownPathDepth: 4 });
  const unrelatedOrigin = new URL(relativeUrl, coreEnv.NEXT_PUBLIC_APP_URL);
  unrelatedOrigin.hostname = "media.example.invalid";
  expect(describeOwnMediaPath(unrelatedOrigin)).toEqual({
    ownPathKind: null,
    ownPathDepth: null,
  });
});

test("fetches the file behind a Drive or Dropbox share page and leaves other links alone", () => {
  const direct = (link: string): string | undefined =>
    directShareMediaUrl(new URL(link))?.href;
  expect(
    direct("https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp_q-r/view?usp=sharing"),
  ).toBe("https://drive.google.com/uc?export=download&id=1AbCdEfGhIjKlMnOp_q-r");
  expect(direct("https://drive.google.com/open?id=1AbCdEfGhIjKlMnOp_q-r")).toBe(
    "https://drive.google.com/uc?export=download&id=1AbCdEfGhIjKlMnOp_q-r",
  );
  expect(direct("https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOp")).toBe(
    "https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOp",
  );
  expect(direct("https://www.dropbox.com/scl/fi/abc/photo.png?rlkey=x&dl=0")).toBe(
    "https://www.dropbox.com/scl/fi/abc/photo.png?rlkey=x&dl=1",
  );
  expect(direct("https://media.example.invalid/photo.png")).toBe(
    "https://media.example.invalid/photo.png",
  );
  expect(directShareMediaUrl(null)).toBeNull();
});
