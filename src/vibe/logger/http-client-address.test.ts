import { expect, it } from "bun:test";

import {
  HTTP_CALLER_ADDRESS_HEADER,
  normalizeClientIp,
  proxyCallerAddress,
  readProxyCallerAddress,
} from "./http-client-address";

it("keeps Caddy's client address only for a matching edge peer", () => {
  const caddy = "172.20.0.3";
  const client = "2001:db8::17";
  const incoming = new Headers({
    "x-forwarded-for": `${client}, 192.0.2.44`,
    "x-real-ip": "2001:0db8:0:0:0:0:0:17",
    [HTTP_CALLER_ADDRESS_HEADER]: "ha-edge:203.0.113.11",
  });
  const peers = new Set([caddy]);
  incoming.set(
    HTTP_CALLER_ADDRESS_HEADER,
    proxyCallerAddress(incoming, normalizeClientIp(`::ffff:${caddy}`), peers),
  );
  expect(readProxyCallerAddress(incoming)).toEqual({
    ip: client,
    ipSource: "ha-edge",
  });

  const direct = "192.0.2.57";
  incoming.set(
    HTTP_CALLER_ADDRESS_HEADER,
    proxyCallerAddress(incoming, direct, peers),
  );
  expect(readProxyCallerAddress(incoming)).toEqual({
    ip: direct,
    ipSource: "proxy-peer",
  });

  incoming.set("x-forwarded-for", "198.51.100.4");
  incoming.set(
    HTTP_CALLER_ADDRESS_HEADER,
    proxyCallerAddress(incoming, caddy, peers),
  );
  expect(readProxyCallerAddress(incoming)).toEqual({
    ip: caddy,
    ipSource: "proxy-peer",
  });
});
