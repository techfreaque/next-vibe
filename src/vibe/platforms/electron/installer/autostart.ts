/**
 * "Start when I log in": the installer registers itself with `--autostart`,
 * which starts the server of the finished install headless and quits.
 *
 * - Linux: XDG autostart entry (~/.config/autostart/unbottled-ai.desktop),
 *   pointing at the AppImage ($APPIMAGE) or the executable.
 * - Windows: login item (HKCU ...\Run key) via Electron.
 * - macOS: LaunchAgent plist in ~/Library/LaunchAgents.
 */

/* eslint-disable i18next/no-literal-string */
// Main process only: file formats and paths, no user-facing text.

import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";

import { app } from "electron";

export const AUTOSTART_FLAG = "--autostart";
const ENTRY_NAME = "unbottled-ai";
const MAC_LABEL = "ai.unbottled.installer.autostart";

/** What gets launched at login: the AppImage itself when running from one. */
function launchTarget(): string {
  return process.env["APPIMAGE"] ?? process.execPath;
}

function linuxEntryPath(): string {
  const configHome =
    process.env["XDG_CONFIG_HOME"] ?? path.join(os.homedir(), ".config");
  return path.join(configHome, "autostart", `${ENTRY_NAME}.desktop`);
}

function macPlistPath(): string {
  return path.join(
    os.homedir(),
    "Library",
    "LaunchAgents",
    `${MAC_LABEL}.plist`,
  );
}

function quoteDesktopArg(value: string): string {
  return `"${value.replace(/(["`$\\])/g, "\\$1")}"`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Removes a file the installer wrote itself (never user files). */
function removeOwnFile(file: string): void {
  if (existsSync(file)) {
    unlinkSync(file);
  }
}

function writeAtomic(file: string, content: string): void {
  mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, content);
  renameSync(tmp, file);
}

export function isAutostartEnabled(): boolean {
  if (process.platform === "linux") {
    const file = linuxEntryPath();
    return (
      existsSync(file) &&
      !/^X-GNOME-Autostart-enabled=false/m.test(readFileSync(file, "utf-8"))
    );
  }
  if (process.platform === "darwin") {
    return existsSync(macPlistPath());
  }
  if (process.platform === "win32") {
    return app.getLoginItemSettings({ args: [AUTOSTART_FLAG] }).openAtLogin;
  }
  return false;
}

export function setAutostart(enabled: boolean): boolean {
  if (process.platform === "linux") {
    const file = linuxEntryPath();
    if (!enabled) {
      removeOwnFile(file);
      return true;
    }
    writeAtomic(
      file,
      [
        "[Desktop Entry]",
        "Type=Application",
        "Name=unbottled.ai",
        "Comment=Starts your unbottled.ai copy in the background",
        `Exec=${quoteDesktopArg(launchTarget())} ${AUTOSTART_FLAG}`,
        "Terminal=false",
        "NoDisplay=true",
        "X-GNOME-Autostart-enabled=true",
        "",
      ].join("\n"),
    );
    return true;
  }
  if (process.platform === "darwin") {
    const file = macPlistPath();
    if (!enabled) {
      removeOwnFile(file);
      return true;
    }
    writeAtomic(
      file,
      [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
        '<plist version="1.0">',
        "<dict>",
        "  <key>Label</key>",
        `  <string>${MAC_LABEL}</string>`,
        "  <key>ProgramArguments</key>",
        "  <array>",
        `    <string>${escapeXml(launchTarget())}</string>`,
        `    <string>${AUTOSTART_FLAG}</string>`,
        "  </array>",
        "  <key>RunAtLoad</key>",
        "  <true/>",
        "</dict>",
        "</plist>",
        "",
      ].join("\n"),
    );
    return true;
  }
  if (process.platform === "win32") {
    app.setLoginItemSettings({
      openAtLogin: enabled,
      path: process.execPath,
      args: [AUTOSTART_FLAG],
    });
    return true;
  }
  return false;
}
