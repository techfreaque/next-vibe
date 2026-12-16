import * as React from "react";
import { Image as RNImage } from "react-native";

import type { ImageProps } from "../../web/components/image";
import { convertCSSToImageStyle } from "../utils/style-converter";

export type { ImageProps } from "../../web/components/image";

/**
 * Image component for React Native
 * Wraps React Native Image to maintain consistent export pattern
 *
 * @param props - ImageProps from web version
 * @returns React Native Image component
 */
export function Image({
  src,
  alt,
  width,
  height,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Web-only props extracted for React Native compatibility
  fetchPriority, // Intentionally extracted - not used in React Native
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Web-only props extracted for React Native compatibility
  loading, // Intentionally extracted - not used in React Native
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Web-only props extracted for React Native compatibility
  priority, // Intentionally extracted - not used in React Native
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Web-only props extracted for React Native compatibility
  className, // Intentionally extracted - not used in React Native
  style,
  onLoad,
  onError,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Web-only props extracted for React Native compatibility
  onErrorEvent, // Intentionally extracted - native image error events are not DOM Events
}: ImageProps): React.JSX.Element {
  const uri = typeof src === "string" ? src : "";

  // Convert web style (CSSProperties) to React Native ImageStyle
  // Note: Only compatible properties will work, incompatible ones are ignored
  const nativeStyle = style ? convertCSSToImageStyle(style) : undefined;

  return (
    <RNImage
      source={{ uri }}
      style={[
        width !== undefined && { width },
        height !== undefined && { height },
        nativeStyle,
      ]}
      accessibilityLabel={alt}
      accessible={!!alt}
      onLoad={onLoad}
      onError={onError}
    />
  );
}

Image.displayName = "Image";
