import { z } from "zod";

import type { EndpointLogger } from "../../../logger/types";

type CodeCopySource = "CodeBlock" | "CodeSnippet";

interface ClipboardCopyContext {
  component?: string;
  operation?: string;
}

/**
 * Synchronous fallback via a temporary textarea + `document.execCommand("copy")`.
 * Also supports browsers where the async Clipboard API is unavailable.
 */
function fallbackExecCommandCopy(text: string): boolean {
  const doc = globalThis.document;
  if (
    !doc ||
    typeof doc.createElement !== "function" ||
    typeof doc.execCommand !== "function" ||
    !doc.body
  ) {
    return false;
  }
  const textarea = doc.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "0";
  textarea.style.width = "1px";
  textarea.style.height = "1px";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  doc.body.appendChild(textarea);
  const previousActive =
    typeof HTMLElement !== "undefined" &&
    doc.activeElement instanceof HTMLElement
      ? doc.activeElement
      : null;
  try {
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return doc.execCommand("copy");
  } catch {
    return false;
  } finally {
    textarea.remove();
    previousActive?.focus();
  }
}

/**
 * What the browser says about clipboard writes. "denied" names a site setting
 * or policy as the cause of a refusal on a focused page after a real click.
 */
async function clipboardWritePermission(): Promise<string> {
  try {
    const status = await navigator.permissions.query({
      // @ts-expect-error Chromium accepts this name; the DOM types omit it.
      name: "clipboard-write",
    });
    return status.state;
  } catch {
    // Firefox and Safari do not know the name.
    return "unsupported";
  }
}

function clipboardWriteAllowedByPolicy(): boolean | null {
  const doc = globalThis.document;
  if (!doc) {
    return null;
  }
  try {
    const policy =
      "permissionsPolicy" in doc
        ? doc.permissionsPolicy
        : "featurePolicy" in doc
          ? doc.featurePolicy
          : null;
    if (
      policy &&
      typeof policy === "object" &&
      "features" in policy &&
      typeof policy.features === "function" &&
      "allowsFeature" in policy &&
      typeof policy.allowsFeature === "function"
    ) {
      const features = z.array(z.string()).safeParse(policy.features());
      if (features.success && features.data.includes("clipboard-write")) {
        return policy.allowsFeature("clipboard-write") === true;
      }
    }
  } catch {
    // Permission status remains useful when the document policy is unavailable.
  }
  return null;
}

/**
 * How long a pending write may use up the click's permission. Browsers keep it
 * for about 5 s, and the synchronous copy needs what is left of it.
 */
const PENDING_WRITE_GRACE_MS = 1000;

/**
 * Write with the async API, or copy synchronously when that write hangs: once
 * the click's permission has run out, neither way works any more (prod
 * QvH8DDD6GsZmItmk, Vivo browser with the clipboard permission granted).
 */
async function writeTextBeforeClickExpires(
  clipboard: Clipboard,
  text: string,
): Promise<void> {
  const write = clipboard.writeText(text);
  let grace: ReturnType<typeof setTimeout> | undefined;
  const pending = await Promise.race([
    write.then(() => false),
    new Promise<boolean>((resolve) => {
      grace = setTimeout(() => resolve(true), PENDING_WRITE_GRACE_MS);
    }),
  ]).finally(() => clearTimeout(grace));
  if (
    pending &&
    globalThis.navigator.userActivation?.isActive &&
    fallbackExecCommandCopy(text)
  ) {
    // The text is copied; what becomes of the hanging write changes nothing.
    void write.catch(() => undefined);
    return;
  }
  await write;
}

/**
 * Copy text to the clipboard. Resolves false when the browser denies access
 * (insecure context, permission denied, document not focused). Pass a logger
 * so the denial reaches the error log instead of vanishing.
 */
export async function copyToClipboard(
  text: string,
  logger: EndpointLogger,
  source?: CodeCopySource | ClipboardCopyContext,
): Promise<boolean> {
  // Focus and transient activation can change while the write is pending.
  const browserContext = {
    isSecureContext: globalThis.isSecureContext,
    documentFocused: globalThis.document?.hasFocus() ?? null,
    documentVisible: globalThis.document
      ? document.visibilityState === "visible"
      : null,
    isEmbeddedDocument: globalThis.window ? window.top !== window : null,
    userActivationActive:
      globalThis.navigator?.userActivation?.isActive ?? null,
  };
  let clipboardWriteTextAvailable: boolean | null = null;
  let errorName: string | undefined;
  let focusRetry: "not-needed" | "failed" = "not-needed";
  // When the document starts unfocused on mobile Chrome (e.g. browser UI or
  // virtual keyboard holds focus while the tap still carries user activation,
  // prod cDPS9eI3R32Ld-6s), try synchronous execCommand copy before awaiting
  // navigator.clipboard.writeText so the raw click gesture is not lost across
  // two async rejections.
  const legacyFirst =
    !browserContext.documentFocused && browserContext.documentVisible === true;
  if (legacyFirst && fallbackExecCommandCopy(text)) {
    return true;
  }
  try {
    const clipboard = globalThis.navigator?.clipboard;
    if (typeof clipboard?.writeText === "function") {
      clipboardWriteTextAvailable = true;
      try {
        await writeTextBeforeClickExpires(clipboard, text);
        return true;
      } catch (error) {
        // "Document is not focused": focus sat in browser UI (a save-password
        // or autofill prompt after a form submit, the keyboard) while the
        // tap still carries activation (prod LYXA7wOHtGmAiLFL, Android
        // Chrome on /user/api-keys). Take focus back and write once more.
        if (
          !(error instanceof Error && error.name === "NotAllowedError") ||
          globalThis.document?.hasFocus() ||
          !globalThis.window
        ) {
          throw error;
        }
        window.focus();
        try {
          await clipboard.writeText(text);
          return true;
        } catch {
          focusRetry = "failed";
          throw error;
        }
      }
    }
    clipboardWriteTextAvailable = false;
    errorName = "NotSupportedError";
  } catch (error) {
    errorName = error instanceof Error ? error.name : undefined;
  }
  if (
    (!legacyFirst || clipboardWriteTextAvailable !== false) &&
    fallbackExecCommandCopy(text)
  ) {
    return true;
  }
  const permission = await clipboardWritePermission();
  const isCodeSource = typeof source === "string";
  const component = isCodeSource ? source : source?.component;
  const operation = isCodeSource
    ? "copyCode"
    : (source?.operation ?? "copyToClipboard");
  logger.warn(
    isCodeSource ? "Code block copy failed" : "Clipboard write failed",
    {
      operation,
      component,
      ...browserContext,
      clipboardWriteTextAvailable,
      errorName,
      refusalDetail: {
        focusedAtFailure: globalThis.document?.hasFocus() ?? null,
        visibilityAtFailure: globalThis.document?.visibilityState ?? null,
        userActivationAtFailure:
          globalThis.navigator?.userActivation?.isActive ?? null,
        legacyCopyAvailable:
          typeof globalThis.document?.execCommand === "function",
        focusRetry,
        permission,
        clipboardWriteAllowedByPolicy: clipboardWriteAllowedByPolicy(),
      },
    },
  );
  return false;
}

/**
 * The async Clipboard API accepts only PNG images (Chrome, Edge, Safari,
 * Firefox). Generated images are WebP or JPEG, so writing the fetched blob
 * as-is always failed with "Type image/webp not supported on write" and the
 * user got the URL instead (prod XVbXmDFexyeaSnlo 12-19, Edge on Windows).
 * Re-encode anything else to PNG through a canvas.
 */
async function toPngBlob(blob: Blob): Promise<Blob> {
  if (blob.type === "image/png") {
    return blob;
  }
  const bitmap = await createImageBitmap(blob);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) {
      return Promise.reject(new Error("Canvas 2D context unavailable"));
    }
    context.drawImage(bitmap, 0, 0);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((png) => {
        if (png) {
          resolve(png);
        } else {
          reject(new Error("PNG encoding returned no data"));
        }
      }, "image/png");
    });
  } finally {
    bitmap.close();
  }
}

/**
 * Firefox on Android puts only text and HTML on the system clipboard
 * (widget/android/nsClipboard.cpp), so a picture write always fails there, and
 * only after the click's permission may be gone (prod 8yUt-2knqmzFk8nV).
 */
export function canCopyPictures(): boolean {
  const userAgent = globalThis.navigator?.userAgent ?? "";
  // Chromium and WebKit say "like Gecko", only Gecko itself says "Gecko/".
  return !(userAgent.includes("Android") && userAgent.includes("Gecko/"));
}

/** A picture's address that still works where it is pasted. */
function copyPictureAddress(
  url: string,
  logger: EndpointLogger,
  source: ClipboardCopyContext | undefined,
): Promise<boolean> {
  const page = globalThis.location?.href;
  return copyToClipboard(page ? new URL(url, page).href : url, logger, source);
}

/** The picture on its way to the clipboard. */
let runningImageCopy: { url: string; result: Promise<boolean> } | null = null;
let imageCopies = 0;

/**
 * Copy a picture, or its address where the browser cannot take pictures.
 *
 * A second click while the picture still loads joins the running copy: Safari
 * cancels a pending write when the next one starts, and refuses the address
 * afterwards too (prod YlidOKDde4gziZtz and vRyQvHD5Vmd2BNms).
 */
export function copyImageToClipboard(
  url: string,
  logger: EndpointLogger,
  source?: ClipboardCopyContext,
): Promise<boolean> {
  if (!canCopyPictures()) {
    // Still inside the click, which the address needs.
    return copyPictureAddress(url, logger, source);
  }
  if (runningImageCopy?.url === url) {
    return runningImageCopy.result;
  }
  const copyNumber = ++imageCopies;
  const isReplaced = (): boolean => imageCopies !== copyNumber;
  // Started inside the click: the browser checks for it at once.
  const result = writeImage(url, logger, source, isReplaced).finally(() => {
    if (!isReplaced()) {
      runningImageCopy = null;
    }
  });
  runningImageCopy = { url, result };
  return result;
}

async function writeImage(
  url: string,
  logger: EndpointLogger,
  source: ClipboardCopyContext | undefined,
  isReplaced: () => boolean,
): Promise<boolean> {
  const startedAt = Date.now();
  let sourceType: string | null = null;
  let imageStatus: number | null = null;
  // A refusal by the browser does not say whether the promised picture itself
  // failed (prod YlidOKDde4gziZtz), so what became of it is kept here.
  let imageFailure: string | null = null;
  try {
    // The item gets the PNG as a promise so Safari keeps the click's user
    // activation while the image is fetched and re-encoded.
    const png = (async (): Promise<Blob> => {
      // oxlint-disable-next-line restricted/no-raw-fetch -- image bytes from our storage URL
      const res = await fetch(url);
      imageStatus = res.status;
      const blob = await res.blob();
      sourceType = blob.type || null;
      return toPngBlob(blob);
    })();
    // The browser can refuse the clipboard write without reading the item.
    void png.catch((error) => {
      imageFailure =
        error instanceof Error
          ? `${error.name}: ${error.message}`
          : String(error);
    });
    await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
    return true;
  } catch (error) {
    if (isReplaced()) {
      // The person copied another picture: this address must not replace it.
      return false;
    }
    // Recovered: falls back to copying the URL as text
    logger.warn("Clipboard image write failed, falling back to URL text", {
      ...source,
      operation: "copyImageToClipboard",
      error: error instanceof Error ? error.message : String(error),
      errorName: error instanceof Error ? error.name : undefined,
      sourceType,
      imageStatus,
      imageFailure,
      // The address needs the click too, which browsers forget after seconds.
      msAfterClick: Date.now() - startedAt,
    });
    return copyPictureAddress(url, logger, source);
  }
}

/** Copy a PNG the page made itself. False when the browser refuses. */
export async function copyPngToClipboard(
  png: Blob,
  logger: EndpointLogger,
): Promise<boolean> {
  try {
    await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
    return true;
  } catch (error) {
    logger.warn("Clipboard image write failed", {
      operation: "copyPngToClipboard",
      error: error instanceof Error ? error.message : String(error),
      errorName: error instanceof Error ? error.name : undefined,
    });
    return false;
  }
}

export function hasClipboardAccess(): boolean {
  return "clipboard" in navigator;
}
