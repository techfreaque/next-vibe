export function splitToolTarget(toolName: string): {
  toolName: string;
  instanceId?: string;
} {
  const separator = toolName.indexOf("__");
  return separator === -1
    ? { toolName }
    : {
        instanceId: toolName.slice(0, separator),
        toolName: toolName.slice(separator + 2),
      };
}
