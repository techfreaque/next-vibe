import type { CSSProperties, JSX, SyntheticEvent } from "react";
import { createElement } from "react";

import type { StyleType } from "../../web/utils/style-type";
import {
  isUnoptimizedImageSource,
  type OptimizedImageAttributes,
  optimizedImageAttributes,
} from "../lib/image-loader";

export type ImageProps = {
  src: string;
  fetchPriority?: "high" | "low" | "auto";
  loading?: "eager" | "lazy";
  priority?: boolean;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  unoptimized?: boolean;
  onLoad?: () => void;
  onError?: () => void;
  onErrorEvent?: (event: Event) => void;
} & StyleType;

// What next/image puts on every <img> (the web Image never passes `priority`).
const BASE_STYLE: CSSProperties = { color: "transparent" };
// next/image `fill`: the image covers its positioned parent.
const FILL_STYLE: CSSProperties = {
  position: "absolute",
  height: "100%",
  width: "100%",
  left: 0,
  top: 0,
  right: 0,
  bottom: 0,
  color: "transparent",
};

// Production builds only: the dev server has no optimizer route, so dev keeps
// serving the original file.
const OPTIMIZE = process.env.NODE_ENV === "production";

/**
 * TanStack Start implementation of Image. Emits exactly what next/image
 * renders: lazy loading, async decoding, `fill` layout and, in production,
 * the optimizer `src`/`srcSet` that the TanStack server answers with resized
 * WebP (../lib/image-loader.ts), so both builds ship the same bytes.
 */
export function Image({
  src,
  alt,
  loading = "lazy",
  width,
  height,
  fill,
  unoptimized,
  className,
  style,
  onLoad,
  onError,
  onErrorEvent,
}: ImageProps): JSX.Element {
  const attributes: OptimizedImageAttributes =
    OPTIMIZE && !unoptimized && !isUnoptimizedImageSource(src)
      ? optimizedImageAttributes(src, fill ? undefined : width)
      : { src, srcSet: undefined, sizes: undefined };
  return createElement("img", {
    alt,
    width: fill ? undefined : width,
    height: fill ? undefined : height,
    loading,
    decoding: "async",
    "data-nimg": fill ? "fill" : "1",
    className,
    style: { ...(fill ? FILL_STYLE : BASE_STYLE), ...style },
    onLoad,
    sizes: attributes.sizes,
    srcSet: attributes.srcSet,
    // Last, like next/image: Safari starts fetching `src` as soon as it is set.
    src: attributes.src,
    onError:
      onError || onErrorEvent
        ? (event: SyntheticEvent<HTMLImageElement>): void => {
            onError?.();
            onErrorEvent?.(event.nativeEvent);
          }
        : undefined,
  });
}

export default Image;
