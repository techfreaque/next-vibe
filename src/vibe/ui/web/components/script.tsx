import NextScript from "next/script";
import type { JSX } from "react";

interface ScriptProps {
  id?: string;
  src?: string;
  type?: string;
  strategy?: "beforeInteractive" | "afterInteractive" | "lazyOnload" | "worker";
  dangerouslySetInnerHTML?: { __html: string };
  children?: string;
}

/**
 * Web (Next.js) implementation - wraps next/script.
 *
 * An inline `beforeInteractive` script is written into the server HTML as a
 * plain script tag, so it runs while the document parses, before first paint
 * (next/script injects inline scripts from the client bundle, after
 * hydration starts). Same behavior as the TanStack implementation.
 */
export function Script(props: ScriptProps): JSX.Element {
  if (
    props.strategy === "beforeInteractive" &&
    props.dangerouslySetInnerHTML &&
    !props.src
  ) {
    return (
      <script
        id={props.id}
        type={props.type}
        dangerouslySetInnerHTML={props.dangerouslySetInnerHTML}
      />
    );
  }
  return <NextScript {...props} />;
}
