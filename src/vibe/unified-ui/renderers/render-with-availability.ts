import {
  type AgentEnvAvailability,
  envAvailability,
  getEnvAvailability,
} from "../../agent/availability/env-availability";

/**
 * Renders a CLI or MCP result. The live provider state costs database reads,
 * so it is loaded only when the screen reads availability at all.
 */
export async function renderWithAvailability(
  render: (availability: AgentEnvAvailability) => string,
): Promise<string> {
  let wasRead = false;
  const output = render(
    new Proxy(envAvailability, {
      get: (target, key, receiver): ReturnType<typeof Reflect.get> => {
        wasRead = true;
        return Reflect.get(target, key, receiver);
      },
    }),
  );
  return wasRead ? render(await getEnvAvailability()) : output;
}
