export const translations = {
  title: "Own AI servers",
  description:
    "Servers you run or rent yourself that speak the OpenAI format, such as vLLM, Ollama or LM Studio, with their models.",
  id: "Server",
  add: "Connect a server",
  edit: "Edit",
  back: "Back",
  empty:
    "Run models on your own hardware or at a provider of your choice. You need the address and, if the server asks for one, a key.",
  models: "Models",
  noModels: "No models chosen",
  tokens: "{{count}} tokens",
  usesTools: "Uses tools",
  readsImages: "Reads images",
  test: {
    title: "Test an AI server",
    description: "Ask a server which models it offers. Nothing is saved.",
    submit: "Test connection",
    again: "Test again",
    testing: "Asking the server…",
    works: "Connection works. Choose the models people may use.",
    worksNoModels:
      "The server answers but offers no model. Load one there, then test again.",
  },
  save: {
    title: "Connect an AI server",
    description:
      "Save a server and the models to use from it. Each new model gets a short test question first.",
    editDescription: "Leave out what should stay as it is.",
    submit: "Save",
    saving: "Asking each new model a test question…",
    done: "Saved. The models are in every model list now.",
    chosen: "{{count}} chosen",
  },
  fields: {
    name: "Name",
    nameHint: "How people recognise it, such as “Server in the basement”.",
    baseUrl: "Address",
    baseUrlHint: "Often ends in /v1, such as http://192.0.2.10:8000/v1",
    apiKey: "Key",
    apiKeyHint: "Leave empty if the server asks for none.",
    apiKeyKeep: "Leave empty to keep the saved key.",
    models: "Models to use, by the name the server gives them",
    modelName: "Name shown to people",
    context: "Longest conversation in tokens",
    usesTools: "Can use tools",
    readsImages: "Can read images",
    details: "Name, abilities and cost",
    inputCost: "Cost per 1 million tokens read, in USD",
    outputCost: "Cost per 1 million tokens written, in USD",
    costHint: "Optional. Without a cost, usage counts as free.",
  },
  remove: {
    title: "Disconnect an AI server",
    description:
      "Removes the server, its key and its models. Chats keep their messages and the name of the model.",
    submit: "Disconnect",
    done: "Server disconnected.",
  },
  errors: {
    address: "This is not a web address. It starts with http:// or https://.",
    unreachable:
      "No answer from {{address}}. Check the address and that the server is running. {{detail}}",
    rejected: "The server does not accept this key.",
    keyNeeded: "The server asks for a key.",
    noList:
      "There is a server at {{address}}, but it lists no models. Check whether the address has to end in /v1.",
    noAnswer:
      "{{model}} did not answer the test question. Nothing was saved. {{detail}}",
    noServer: "This server is not connected.",
    full: "Up to {{count}} models can be connected. Remove one first.",
    isDefault:
      "New chats start with {{model}}. Choose another default model first.",
    nameTaken: "There is already a server called {{name}}.",
    failed: "The servers could not be loaded or saved. Try again.",
    adminsOnly: "Only administrators can manage servers.",
    unsaved: "You have changes that are not saved.",
    invalid: "Check what you entered.",
  },
};
