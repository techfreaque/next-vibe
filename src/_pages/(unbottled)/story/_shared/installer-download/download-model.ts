/**
 * Installer download data shared by the server loader and the client picker.
 */

export type InstallerOs = "windows" | "macos" | "linux";
export type InstallerArch = "x64" | "arm64";

export interface InstallerAsset {
  url: string;
  sizeMb: number;
  arch: InstallerArch;
}

export interface InstallerDownloads {
  version: string | null;
  releasesUrl: string;
  assets: Record<InstallerOs, InstallerAsset[]>;
}
