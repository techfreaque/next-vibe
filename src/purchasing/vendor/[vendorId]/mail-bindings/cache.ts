import type { EndpointLogger } from "next-vibe/logger/types";

export const mailBindingMutationOptions = {
  onSuccess: async ({ logger }: { logger: EndpointLogger }): Promise<void> => {
    const [{ apiClient }, { default: definition }] = await Promise.all([
      import("next-vibe/unified-ui/hooks/store"),
      import("./definition"),
    ]);
    await apiClient.refetchEndpointVariants(definition.GET, logger);
  },
};
