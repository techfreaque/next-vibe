/**
 * Installer renderer state shared by every screen.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { createContext, useContext } from "react";

import type { InstallerT } from "../i18n";
import type {
  AiMode,
  FolderCheck,
  InstallerBridge,
  InstallerInfo,
  InstallState,
  LogLine,
  ProviderKeyValues,
  RunResult,
  ScriptStep,
} from "../protocol";
import type { ScreenId } from "./components";

export type SourceMode = "public" | "private";

export interface ConfigDraft {
  keep: boolean;
  adminEmail: string;
  adminPassword: string;
  aiMode: AiMode;
  unbottledEmail: string;
  unbottledPassword: string;
  providerKeys: ProviderKeyValues;
}

export const EMPTY_CONFIG: ConfigDraft = {
  keep: false,
  adminEmail: "",
  adminPassword: "",
  aiMode: "unbottled",
  unbottledEmail: "",
  unbottledPassword: "",
  providerKeys: {},
};

export const DEFAULT_PORT = 3000;
export const DEFAULT_REPO_NAME = "next-vibe-private";

export interface InstallerStore {
  t: InstallerT;
  locale: CountryLanguage;
  info: InstallerInfo;
  bridge: InstallerBridge;
  go: (screen: ScreenId) => void;
  folder: FolderCheck | null;
  setFolder: (folder: FolderCheck | null) => void;
  installState: InstallState | null;
  logs: LogLine[];
  pushLog: (line: LogLine) => void;
  /** Runs script steps for the chosen folder, streaming logs and state. */
  runSteps: (steps: ScriptStep[], installDir?: string) => Promise<RunResult>;
  sourceMode: SourceMode;
  setSourceMode: (mode: SourceMode) => void;
  repoName: string;
  setRepoName: (name: string) => void;
  privateRepoUrl: string;
  setPrivateRepoUrl: (url: string) => void;
  config: ConfigDraft;
  setConfig: (config: ConfigDraft) => void;
  /** From the launcher view into a fresh setup (another copy). */
  leaveLauncher: () => void;
}

export const InstallerContext = createContext<InstallerStore | null>(null);

export function useInstaller(): InstallerStore {
  const store = useContext(InstallerContext);
  if (!store) {
    // oxlint-disable-next-line restricted/restricted-syntax
    throw new Error("useInstaller must be used inside InstallerContext");
  }
  return store;
}

/** Address of the running instance, as shown to the user. */
export function appAddress(port: number): string {
  return `http://localhost:${port}`;
}

/** Where "Open" lands: the sign-in page, admin email prefilled. */
export function appLoginUrl(
  port: number,
  locale: CountryLanguage,
  email = "",
): string {
  const query = email ? `?email=${encodeURIComponent(email)}` : "";
  return `${appAddress(port)}/${locale}/user/login${query}`;
}
