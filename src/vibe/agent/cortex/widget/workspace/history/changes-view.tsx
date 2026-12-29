"use client";

import {
  FileOpenerProvider,
  useFileOpener,
} from "next-vibe/agent/cortex/_shared/file-opener";
import { readableFileName } from "next-vibe/agent/cortex/_shared/readable-file-name";
import changesDefinitions from "next-vibe/agent/cortex/revisions/changes/definition";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { type JSX, type ReactNode, useState } from "react";

import { NeedsConnection } from "../needs-connection";
import { VersionDetail } from "./history-panel";

/** One object: a new one would ask again on every render. */
const CHANGES = { read: { initialState: { limit: 20 } } };

/** What changed, and beside it what one of the changes did to its file. */
export function ChangesView({
  title,
  wide,
  hasDraft,
  locale,
  user,
  logger,
  platform,
}: {
  title: ReactNode;
  /** Room for the words of a change. Else its file opens. */
  wide: boolean;
  hasDraft: (path: string) => boolean;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  platform: Platform;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const opener = useFileOpener();
  const [chosen, setChosen] = useState<string | null>(null);
  const changes = useEndpoint(changesDefinitions, CHANGES, logger, user).read
    ?.data?.changes;
  const files = changes?.flatMap((change) => change.files) ?? [];
  const shown =
    files.find(({ revisionId }) => revisionId === chosen) ?? files.at(0);
  const gone = shown !== undefined && opener?.isGone(shown.path) === true;
  const list = (
    <NeedsConnection loaded={changes !== undefined} locale={locale}>
      <EndpointsPage
        endpoint={changesDefinitions}
        endpointOptions={CHANGES}
        platform={platform}
        locale={locale}
        user={user}
        logger={logger}
      />
    </NeedsConnection>
  );
  if (!wide || !opener) {
    return (
      <Div className="h-full overflow-y-auto py-6 sm:px-4">
        {title}
        {list}
      </Div>
    );
  }
  return (
    <Div className="flex h-full min-h-0">
      <Div className="min-w-0 max-w-3xl flex-1 overflow-y-auto px-4 py-6">
        {title}
        <FileOpenerProvider
          value={{ ...opener, compared: shown?.revisionId, compare: setChosen }}
        >
          {list}
        </FileOpenerProvider>
      </Div>
      {shown ? (
        <Div className="min-w-0 flex-1 overflow-y-auto border-l px-6 py-6">
          <Div className="flex max-w-3xl flex-col gap-4">
            <Div className="flex items-start justify-between gap-3 border-b pb-3">
              <P className="m-0 min-w-0 pt-1 text-base font-semibold [overflow-wrap:anywhere]">
                {opener.nameOf(shown.path) ??
                  shown.title ??
                  readableFileName(shown.path, locale)}
              </P>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  gone ? opener.openTrash() : opener.open(shown.path)
                }
              >
                {t(gone ? "history.inTrash" : "folder.open")}
              </Button>
            </Div>
            <VersionDetail
              key={shown.revisionId}
              locale={locale}
              user={user}
              logger={logger}
              revisionId={shown.revisionId}
              isDirty={hasDraft(shown.path)}
              gone={gone}
              first="change"
            />
          </Div>
        </Div>
      ) : null}
    </Div>
  );
}
