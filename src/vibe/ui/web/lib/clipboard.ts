import type { EndpointLogger } from "../../../logger/types";

type CodeCopySource = "CodeBlock" | "CodeSnippet";

/**
 * Copy text to the clipboard. Resolves false when the browser denies access
 * (insecure context, permission denied, document not focused). Pass a logger
 * so the denial reaches the error log instead of vanishing.
 */
export async function copyToClipboard(
  text: string,
  logger: EndpointLogger,
  codeSource?: CodeCopySource,
): Promise<boolean> {
  // Focus and transient activation can change while the write is pending.
  const browserContext = {
    isSecureContext: globalThis.isSecureContext,
    documentFocused: globalThis.document?.hasFocus() ?? null,
    documentVisible: globalThis.document
      ? document.visibilityState === "visible"
      : null,
    isEmbeddedDocument: globalThis.window ? window.top !== window : null,
    userActivationActive: globalThis.navigator?.userActivation?.isActive ?? null,
  };
  let clipboardWriteTextAvailable: boolean | null = null;
  let errorName: string | undefined;
  try {
    const clipboard = globalThis.navigator?.clipboard;
    if (typeof clipboard?.writeText === "function") {
      clipboardWriteTextAvailable = true;
      await clipboard.writeText(text);
      return true;
    }
    clipboardWriteTextAvailable = false;
    errorName = "NotSupportedError";
  } catch (error) {
    errorName = error instanceof Error ? error.name : undefined;
  }
  logger.warn(codeSource ? "Code block copy failed" : "Clipboard write failed", {
    operation: codeSource ? "copyCode" : "copyToClipboard",
    component: codeSource,
    ...browserContext,
    clipboardWriteTextAvailable,
    errorName,
  });
  return false;
}

export async function copyImageToClipboard(
  url: string,
  logger: EndpointLogger,
): Promise<boolean> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch
    const res = await fetch(url);
    const blob = await res.blob();
    const mimeType = blob.type || "image/png";
    await navigator.clipboard.write([new ClipboardItem({ [mimeType]: blob })]);
    return true;
  } catch (error) {
    // Recovered: falls back to copying the URL as text
    logger.warn("Clipboard image write failed, falling back to URL text", {
      operation: "copyImageToClipboard",
      error: error instanceof Error ? error.message : String(error),
      errorName: error instanceof Error ? error.name : undefined,
    });
    return copyToClipboard(url, logger);
  }
}

export function hasClipboardAccess(): boolean {
  return "clipboard" in navigator;
}
