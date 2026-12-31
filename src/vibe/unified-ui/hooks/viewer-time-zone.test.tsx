import { describe, expect, it } from "bun:test";
import type { JSX } from "react";
import { renderToString } from "react-dom/server";

import type { CountryLanguage } from "../../core/i18n/core/config";
import { useViewerDateTime, ViewerTimeZoneProvider } from "./viewer-time-zone";

function Moment({ locale }: { locale: CountryLanguage }): JSX.Element {
  const dateTime = useViewerDateTime(locale);
  return <b>{dateTime("2026-12-31T16:41:37Z")}</b>;
}

describe("useViewerDateTime on the server", () => {
  it("writes the page's language and the reader's zone, not the server's", () => {
    expect(
      renderToString(
        <ViewerTimeZoneProvider timeZone="Europe/Paris">
          <Moment locale="fr-FR" />
        </ViewerTimeZoneProvider>,
      ),
    ).toBe("<b>31/12/2026 17:41:37</b>");
  });

  it("starts in UTC while the zone is not known", () => {
    expect(renderToString(<Moment locale="fr-FR" />)).toBe(
      "<b>31/12/2026 16:41:37</b>",
    );
  });
});
