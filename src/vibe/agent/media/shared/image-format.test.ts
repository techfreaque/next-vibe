import { expect, it } from "bun:test";

import { imageBackgroundStringFormat } from "./image-format";

it.each([
  ["#f0a", "supported"],
  ["transparent", "supported"],
  [" #f0a ", "surrounding-whitespace"],
  ["%23f0a", "encoded-hex-prefix"],
  ["rgb(255, 0, 170)", "css-function"],
  ["f0a", "hex-without-prefix"],
  ["rebeccapurple", "color-keyword"],
  ["", "empty"],
  ["unrelated arbitrary text", "other-text"],
])(
  "classifies an image background without returning the value",
  (value, format) => {
    expect(imageBackgroundStringFormat(value)).toBe(format);
  },
);
