import {
  cortexFolderName,
  foldersTo,
} from "next-vibe/agent/cortex/_shared/roots";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Home } from "next-vibe/ui/components/icons/Home";
import { Nav } from "next-vibe/ui/components/nav";
import type { JSX } from "react";

import { ROOT_PATH } from "./workspace-types";

/** The way to a folder, every step one click. A path of a file ends at its folder. */
export function Breadcrumbs({
  path,
  locale,
  names,
  onOpen,
}: {
  path: string;
  locale: CountryLanguage;
  /** Real names of folders whose path holds an id. */
  names?: ReadonlyMap<string, string>;
  onOpen: (folder: string) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Nav
      aria-label={t("folder.path")}
      className="-ml-1.5 flex min-w-0 items-center gap-0.5 overflow-x-auto text-sm text-muted-foreground"
    >
      <Button
        type="button"
        variant="ghost"
        size="unset"
        onClick={() => onOpen(ROOT_PATH)}
        aria-label={t("nav.start")}
        title={t("nav.start")}
        className="h-7 w-7 shrink-0 text-muted-foreground"
      >
        <Home className="h-4 w-4" />
      </Button>
      {foldersTo(path).map((step) => (
        <Button
          key={step}
          type="button"
          variant="ghost"
          size="unset"
          onClick={() => onOpen(step)}
          title={step}
          className="h-7 min-w-0 shrink-0 gap-0.5 rounded px-0.5 pr-1.5 font-normal text-muted-foreground"
        >
          <ChevronRight className="h-3.5 w-3.5 opacity-60" />
          {cortexFolderName(step, locale, names?.get(step))}
        </Button>
      ))}
    </Nav>
  );
}
