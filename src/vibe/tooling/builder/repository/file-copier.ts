/**
 * File Copier Service
 * Copies files and folders during build
 */

import { existsSync, mkdirSync } from "node:fs";
import { cp } from "node:fs/promises";
import { dirname, resolve } from "node:path";

import type { EndpointLogger } from "../../../logger/types";
import type { scopedTranslation } from "../i18n";

type ModuleT = ReturnType<typeof scopedTranslation.scopedT>["t"];

import type { CopyConfig } from "../definition";
import { ROOT_DIR } from "./constants";
import { outputFormatter } from "./output-formatter";

// ============================================================================
// Interface
// ============================================================================

interface IFileCopier {
  /**
   * Copy files and folders to destinations
   */
  copy(
    filesToCopy: CopyConfig[],
    output: string[],
    filesCopied: string[],
    logger: EndpointLogger,
    t: ModuleT,
    dryRun?: boolean,
  ): Promise<void>;
}

// ============================================================================
// Implementation
// ============================================================================

class FileCopier implements IFileCopier {
  async copy(
    filesToCopy: CopyConfig[],
    output: string[],
    filesCopied: string[],
    logger: EndpointLogger,
    t: ModuleT,
    dryRun?: boolean,
  ): Promise<void> {
    output.push(
      outputFormatter.formatSection(t("messages.copyingAdditionalFiles")),
    );
    logger.vibe(`📋 Copying ${filesToCopy.length} file(s)`);

    for (const fileData of filesToCopy) {
      const srcPath = resolve(ROOT_DIR, fileData.input);
      const destPath = resolve(ROOT_DIR, fileData.output);
      const destDir = dirname(destPath);

      output.push(
        outputFormatter.formatItem(fileData.input, `→ ${fileData.output}`),
      );

      if (!dryRun) {
        if (!existsSync(destDir)) {
          mkdirSync(destDir, { recursive: true });
        }
        await cp(srcPath, destPath, { recursive: true });
      }

      filesCopied.push(fileData.output);
    }
  }
}

// Singleton instance
export const fileCopier = new FileCopier();
