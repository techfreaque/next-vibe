import { createEndpoint } from "next-vibe/core/definition/create-i18n";

import { engagementPostConfig } from "../tracking/definition";

const { POST } = createEndpoint({
  ...engagementPostConfig,
  path: ["leads", "events"],
  // The tracking endpoint already provides the same form in the web catalog.
  navigation: { web: false },
});

export default { POST };
