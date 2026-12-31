import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import {
  downloadFile,
  supportsTextFileDownload,
} from "next-vibe/ui/lib/download";

/** Saves a CSV as a file, or copies it where the platform cannot save one. */
export async function saveCsv(
  filename: string,
  csv: string,
  logger: EndpointLogger,
): Promise<"saved" | "copied" | "failed"> {
  try {
    if (supportsTextFileDownload) {
      downloadFile(filename, csv, "text/csv;charset=utf-8");
      return "saved";
    }
    return (await copyToClipboard(csv, logger)) ? "copied" : "failed";
  } catch (error) {
    logger.error("Could not save a CSV", parseError(error));
    return "failed";
  }
}
