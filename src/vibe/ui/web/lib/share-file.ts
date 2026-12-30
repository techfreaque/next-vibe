import type { EndpointLogger } from "../../../logger/types";

/** Whether this device can hand the file to its own share sheet. */
export function canShareFile(file: File): boolean {
  try {
    return navigator.canShare?.({ files: [file] }) ?? false;
  } catch {
    return false;
  }
}

/** Open the device's share sheet. False when it could not open. */
export async function shareFile(
  file: File,
  logger: EndpointLogger,
): Promise<boolean> {
  try {
    await navigator.share({ files: [file] });
    return true;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      // The person closed the sheet.
      return true;
    }
    logger.warn("Sharing a file failed", {
      operation: "shareFile",
      errorName: error instanceof Error ? error.name : undefined,
      error: error instanceof Error ? error.message : String(error),
      userActivationActive: navigator.userActivation?.isActive ?? null,
    });
    return false;
  }
}
