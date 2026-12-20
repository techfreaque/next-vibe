import { createEndpoint } from "next-vibe/core/definition/create-i18n";

import { engagementPostConfig } from "../tracking/definition";

const { POST } = createEndpoint({
  ...engagementPostConfig,
  path: ["leads", "events"],
});

export default { POST };
