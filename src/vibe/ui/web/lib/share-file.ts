import type { EndpointLogger } from "../../../logger/types";

/** Whether this device can hand the files to its own share sheet. */
export function canShareFiles(files: File[]): boolean {
  try {
    return navigator.canShare?.({ files }) ?? false;
  } catch {
    return false;
  }
}

/** Open the device's share sheet. False when it could not open. */
export async function shareFiles(
  files: File[],
  logger: EndpointLogger,
): Promise<boolean> {
  try {
    await navigator.share({ files });
    return true;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      // The person closed the sheet.
      return true;
    }
    logger.warn("Sharing files failed", {
      operation: "shareFiles",
      errorName: error instanceof Error ? error.name : undefined,
      error: error instanceof Error ? error.message : String(error),
      userActivationActive: navigator.userActivation?.isActive ?? null,
    });
    return false;
  }
}
