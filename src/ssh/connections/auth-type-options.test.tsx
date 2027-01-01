import { expect, it, mock } from "bun:test";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { SshAuthType } from "../enum";
import type { ConnectionsListResponseOutput } from "./list/definition";

type Connection = ConnectionsListResponseOutput["connections"][number];

it("offers this computer only where the server lists it", async () => {
  let types: Connection["connectionType"][] | undefined;
  void mock.module("next-vibe/unified-ui/_shared/use-widget-context", () => ({
    useWidgetLogger: (): null => null,
    useWidgetUser: (): null => null,
  }));
  void mock.module("next-vibe/unified-ui/hooks/use-endpoint", () => ({
    useEndpoint: () => ({
      read: {
        data: types && {
          connections: types.map((connectionType) => ({ connectionType })),
        },
      },
    }),
  }));
  const { useAuthTypeOptions } = await import("./auth-type-options");
  const offered = (
    current?: Parameters<typeof useAuthTypeOptions>[0],
  ): string => {
    const Form = (): JSX.Element => (
      <>{useAuthTypeOptions(current).map(({ value }) => `${value} `)}</>
    );
    return renderToStaticMarkup(<Form />);
  };

  // Not known yet, and a server that keeps its own computer closed.
  expect(offered()).not.toContain(SshAuthType.LOCAL);
  types = ["ssh", "remote"];
  expect(offered()).not.toContain(SshAuthType.LOCAL);
  expect(offered()).toContain(SshAuthType.KEY_AGENT);
  // A saved entry still shows its own type.
  expect(offered(SshAuthType.LOCAL)).toContain(SshAuthType.LOCAL);
  types = ["local", "ssh"];
  expect(offered()).toContain(SshAuthType.LOCAL);
});
