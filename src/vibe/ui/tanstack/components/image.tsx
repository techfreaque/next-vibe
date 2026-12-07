import type { CSSProperties, JSX, SyntheticEvent } from "react";
import { createElement } from "react";

import type { StyleType } from "../../web/utils/style-type";

export type ImageProps = {
  src: string;
  fetchPriority?: "high" | "low" | "auto";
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

/**
 * TanStack Start implementation of Image - plain <img> tag.
 * Next.js image optimization is not available in TanStack Start; loading,
 * decoding and `fill` layout match the web (next/image) Image so pages render
 * and load the same in both builds.
 */
export function Image({
  src,
  alt,
  width,
  height,
  fill,
  className,
  style,
  onLoad,
  onError,
  onErrorEvent,
}: ImageProps): JSX.Element {
  return createElement("img", {
    src,
    alt,
    width: fill ? undefined : width,
    height: fill ? undefined : height,
    loading: "lazy",
    decoding: "async",
    "data-nimg": fill ? "fill" : "1",
    className,
    style: { ...(fill ? FILL_STYLE : BASE_STYLE), ...style },
    onLoad,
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
