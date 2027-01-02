export const translations = {
  widget: {
    selectEndpoint: "Select endpoint...",
    searchEndpoints: "Search endpoints...",
    value: "{{value}}",
  },
  unreadValue: "The tool does not accept this value.",
  uncheckedValue:
    "This tool runs on another instance. Only that instance can say whether it accepts this value.",
  errors: {
    rawResponseOnly:
      "{{toolName}} answers with a raw stream or file and cannot run as a tool call. Send the request to {{path}}.",
    toolCatalogMiss:
      'Tool "{{toolName}}" was not found. Use {{toolHelp}} to find the registered tool name and try again.',
    toolCatalogMissWithTools:
      'There is no tool named "{{toolName}}". You can call: {{tools}}. Search for others with {{toolHelp}}.',
    toolCatalogMissWithoutDiscovery: "There is no tool named “{{toolName}}”.",
    toolCatalogMissWithAvailableTools:
      "There is no tool named “{{toolName}}”. You can call: {{tools}}.",
    toolCatalogMissWithArguments:
      "Put only the exact registered name in toolName. Put the arguments in input as a JSON object. Use {{toolHelp}} to find the name and fields if needed.",
    toolCatalogMissReadAlias:
      'Tool "{{toolName}}" was not found. The registered read tool is "{{suggestedTool}}".',
    toolCatalogMissGluedAlias:
      'Tool "{{toolName}}" was not found. It starts with the registered tool "{{suggestedTool}}" followed by extra text. Call "{{suggestedTool}}".',
    unknownInputKeys: {
      noneReached:
        "{{toolName}} received none of its arguments. Unknown: {{unknownKeys}}. Expected: {{expectedKeys}}.",
      dropped:
        "{{error}} Unknown arguments were dropped: {{unknownKeys}}. Expected: {{expectedKeys}}.",
    },
  },
};
