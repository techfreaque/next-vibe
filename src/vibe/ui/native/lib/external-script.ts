import type { loadExternalScript as webLoadExternalScript } from "../../web/lib/external-script";

/** Native apps run no browser scripts. */
export const loadExternalScript: typeof webLoadExternalScript = () =>
  Promise.resolve(false);
