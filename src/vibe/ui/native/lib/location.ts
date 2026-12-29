import { router } from "expo-router";
import { Linking } from "react-native";

import type { EndpointLogger } from "../../../logger/types";

export function getCurrentUrl(): string {
  return "app://native";
}

export function getCurrentOrigin(): string {
  return "app://native";
}

export function getCurrentPathname(): string {
  return "/";
}

export function getCurrentSearch(): string {
  return "";
}

export function getCurrentHostname(): string {
  return "native";
}

export function getCurrentProtocol(): string {
  return "app:";
}

export function getCurrentHost(): string {
  return "native";
}

export function openUrl(url: string): void {
  Linking.openURL(url).catch(() => undefined);
}

export function openInNewTab(url: string, logger: EndpointLogger): void {
  Linking.openURL(url).catch((error: Error) => {
    logger.warn("Linking.openURL failed", {
      operation: "openInNewTab",
      urlScheme: url.split(":")[0]?.slice(0, 16) ?? null,
      error: error.message,
    });
  });
}

export function assignUrl(url: string): void {
  Linking.openURL(url).catch(() => undefined);
}

/** No document here: assignUrl opens the URL outside this process. */
export function getPageNavigationRequestedAt(): number | null {
  return null;
}

export function reloadPage(): void {
  // no-op on native
}

export const silentPushState: (url: string) => void = (): void => undefined;

export const subscribeToBrowserHistory: (
  listener: (change: "write" | "traverse") => void,
) => () => void = () => () => undefined;

export const silentReplaceState: (url: string) => void = (): void => undefined;

/** history.state key holding the widget navigation stack (JSON string). */
export const HISTORY_NAV_STATE_KEY = "__vibeNav";

export function getHistoryNavState(): string | null {
  return null;
}

export const historyGo: (delta: number) => void = (): void => undefined;

export function historyBack(): void {
  // no-op on native
}

/** One screen back, or to `fallback` when this is the first one. */
export function historyBackOr(fallback: string): void {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace(fallback);
  }
}

export function replaceUrl(url: string): void {
  Linking.openURL(url).catch(() => undefined);
}

export function openWithTarget(
  ...args: [url: string, target: string, logger: EndpointLogger]
): void {
  const [url, , logger] = args;
  Linking.openURL(url).catch((error: Error) => {
    logger.warn("Linking.openURL failed", {
      operation: "openWithTarget",
      urlScheme: url.split(":")[0]?.slice(0, 16) ?? null,
      error: error.message,
    });
  });
}
