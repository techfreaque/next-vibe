"use client";

import type { ThemeProviderProps as NextThemesProviderProps } from "next-themes";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import React, { type JSX, useEffect } from "react";

import { useLogger } from "../hooks/use-logger";
import { setCookie } from "../lib/cookies";
import { storage } from "../lib/storage";
import type { StyleType } from "../utils/style-type";
import {
  isThemePreference,
  THEME_COOKIE_NAME,
  type ThemePreference,
} from "./theme-preference";

/** Mirrors the theme CHOICE (light/dark/system) to a non-expiring cookie so
 *  SSR can read it. next-themes owns localStorage; the head script resolves
 *  "system" via prefers-color-scheme before first paint. */
function ThemeCookieSync(): null {
  const { theme, setTheme } = useTheme();
  const logger = useLogger();
  useEffect(() => {
    // Sanitize unknown legacy values in localStorage
    void storage.getItem(THEME_COOKIE_NAME, logger).then((stored) => {
      if (stored !== null && !isThemePreference(stored)) {
        setTheme("dark");
      }
      return undefined;
    });
    if (!isThemePreference(theme)) {
      return;
    }
    void setCookie(THEME_COOKIE_NAME, theme, logger);
  }, [theme, setTheme, logger]);
  return null;
}

export type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: ThemePreference;
  storageKey?: string;
} & StyleType;

export function ThemeProvider({
  children,
  defaultTheme = "dark",
  storageKey = THEME_COOKIE_NAME,
  attribute = "class",
  ...props
}: ThemeProviderProps &
  Omit<NextThemesProviderProps, keyof ThemeProviderProps>): JSX.Element {
  return (
    <NextThemesProvider
      defaultTheme={defaultTheme}
      enableSystem={true}
      disableTransitionOnChange={true}
      storageKey={storageKey}
      attribute={attribute}
      {...props}
    >
      {storageKey === THEME_COOKIE_NAME && <ThemeCookieSync />}
      {children}
    </NextThemesProvider>
  );
}
