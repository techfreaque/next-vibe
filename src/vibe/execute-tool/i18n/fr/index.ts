import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Sélectionner un endpoint...",
    searchEndpoints: "Rechercher des endpoints...",
    value: "{{value}}",
  },
  unreadValue: "L'outil n'accepte pas cette valeur.",
  uncheckedValue:
    "Cet outil tourne sur une autre instance. Elle seule peut dire si elle accepte cette valeur.",
  errors: {
    rawResponseOnly:
      "{{toolName}} répond par un flux ou un fichier et ne peut pas être appelé comme outil. Envoyez la requête à {{path}}.",
    toolCatalogMiss:
      "L’outil « {{toolName}} » est introuvable. Utilisez {{toolHelp}} pour trouver le nom enregistré de l’outil, puis réessayez.",
    toolCatalogMissWithTools:
      "Aucun outil ne s’appelle « {{toolName}} ». Outils utilisables : {{tools}}. Pour en trouver d’autres, utilisez {{toolHelp}}.",
    toolCatalogMissWithoutDiscovery:
      "Aucun outil ne s’appelle « {{toolName}} ».",
    toolCatalogMissWithAvailableTools:
      "Aucun outil ne s’appelle « {{toolName}} ». Outils utilisables : {{tools}}.",
    toolCatalogMissWithArguments:
      "Indique uniquement le nom enregistré exact dans toolName. Place les arguments dans input sous forme d’objet JSON. Utilise {{toolHelp}} pour retrouver le nom et les champs au besoin.",
    toolCatalogMissReadAlias:
      "L’outil « {{toolName}} » n’existe pas. L’outil de lecture enregistré s’appelle « {{suggestedTool}} ».",
    toolCatalogMissGluedAlias:
      "L’outil « {{toolName}} » n’existe pas. Le nom commence par l’outil enregistré « {{suggestedTool}} », suivi de texte en trop. Appelez « {{suggestedTool}} ».",
    unknownInputKeys: {
      noneReached:
        "{{toolName}} n'a reçu aucun de ses arguments. Inconnus : {{unknownKeys}}. Attendus : {{expectedKeys}}.",
      dropped:
        "{{error}} Arguments inconnus ignorés : {{unknownKeys}}. Attendus : {{expectedKeys}}.",
    },
  },
};
