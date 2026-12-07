import type { JSX, SyntheticEvent } from "react";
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

/**
 * TanStack Start implementation of Image - plain <img> tag.
 * Next.js image optimization is not available in TanStack Start.
 */
export function Image({
  src,
  alt,
  width,
  height,
  className,
  style,
  onLoad,
  onError,
  onErrorEvent,
}: ImageProps): JSX.Element {
  return createElement("img", {
    src,
    alt,
    width,
    height,
    className,
    style,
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
