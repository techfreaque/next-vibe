import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Seleccione el punto final...",
    searchEndpoints: "Buscar puntos finales...",
    value: "{{value}}",
  },
  unreadValue: "La herramienta no acepta este valor.",
  uncheckedValue:
    "Esta herramienta se ejecuta en otra instancia. Solo ella puede decir si acepta este valor.",
  errors: {
    rawResponseOnly:
      "{{toolName}} responde con un flujo o un archivo y no funciona como llamada a una herramienta. Envía la solicitud a {{path}}.",
    toolCatalogMiss:
      "No se encontró la herramienta «{{toolName}}». Usa {{toolHelp}} para encontrar el nombre registrado de la herramienta y vuelve a intentarlo.",
    toolCatalogMissWithTools:
      "No hay ninguna herramienta llamada «{{toolName}}». Puedes usar: {{tools}}. Busca otras con {{toolHelp}}.",
    toolCatalogMissWithoutDiscovery:
      "No hay ninguna herramienta llamada «{{toolName}}».",
    toolCatalogMissWithAvailableTools:
      "No hay ninguna herramienta llamada «{{toolName}}». Puedes usar: {{tools}}.",
    toolCatalogMissWithArguments:
      "En toolName pon solo el nombre registrado exacto. Pasa los argumentos como un objeto JSON en input. Usa {{toolHelp}} si necesitas consultar el nombre y los campos.",
    toolCatalogMissReadAlias:
      "La herramienta «{{toolName}}» no existe. La herramienta de lectura registrada es «{{suggestedTool}}».",
    toolCatalogMissGluedAlias:
      "La herramienta «{{toolName}}» no existe. El nombre empieza por la herramienta registrada «{{suggestedTool}}» y lleva texto de más. Llama a «{{suggestedTool}}».",
    unknownInputKeys: {
      noneReached:
        "{{toolName}} no recibió ninguno de sus argumentos. Desconocidos: {{unknownKeys}}. Esperados: {{expectedKeys}}.",
      dropped:
        "{{error}} Se descartaron argumentos desconocidos: {{unknownKeys}}. Esperados: {{expectedKeys}}.",
    },
  },
};
