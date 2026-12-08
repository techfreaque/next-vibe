import { describe, expect, it } from "bun:test";
import { getImageProps } from "next/image";

import {
  isUnoptimizedImageSource,
  optimizedImageAttributes,
} from "./image-loader";

// The TanStack Image must emit exactly the src/srcSet/sizes next/image emits,
// so both builds request (and cache) the same optimizer URLs.
describe("optimizedImageAttributes matches next/image", () => {
  for (const width of [16, 32, 40, 64, 100, 300, 640, 1000, 2000, 4000]) {
    it(`fixed width ${String(width)}`, () => {
      const { props } = getImageProps({
        src: "/images/unbottled-icon.png",
        alt: "",
        width,
        height: width,
      });
      const ours = optimizedImageAttributes("/images/unbottled-icon.png", width);
      expect(ours.src).toBe(props.src);
      expect(ours.srcSet).toBe(props.srcSet);
      expect(ours.sizes).toBe(props.sizes);
    });
  }

  it("fill", () => {
    const { props } = getImageProps({
      src: "/images/cover image.png?v=2",
      alt: "",
      fill: true,
    });
    const ours = optimizedImageAttributes("/images/cover image.png?v=2", undefined);
    expect(ours.src).toBe(props.src);
    expect(ours.srcSet).toBe(props.srcSet);
    expect(ours.sizes).toBe(props.sizes);
  });

  it("remote allow-listed host", () => {
    // next/image's dev-only host check needs next.config.ts, so compare with
    // the URL its default loader builds.
    const src = "https://images.unsplash.com/photo-1?w=1200";
    const encoded = encodeURIComponent(src);
    expect(optimizedImageAttributes(src, 96)).toEqual({
      sizes: undefined,
      srcSet: `/_next/image?url=${encoded}&w=96&q=75 1x, /_next/image?url=${encoded}&w=256&q=75 2x`,
      src: `/_next/image?url=${encoded}&w=256&q=75`,
    });
  });
});

describe("isUnoptimizedImageSource", () => {
  it("serves SVG, data and blob URLs as is, like next/image", () => {
    expect(isUnoptimizedImageSource("/badge.svg")).toBe(true);
    expect(isUnoptimizedImageSource("/badge.svg?x=1")).toBe(true);
    expect(isUnoptimizedImageSource("data:image/png;base64,AAAA")).toBe(true);
    expect(isUnoptimizedImageSource("blob:https://x/1")).toBe(true);
    expect(isUnoptimizedImageSource("/images/logo.png")).toBe(false);
    expect(isUnoptimizedImageSource("")).toBe(true);
  });
});
