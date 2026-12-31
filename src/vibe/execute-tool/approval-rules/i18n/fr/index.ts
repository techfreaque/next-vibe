import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Toujours demander avant",
  description:
    "Choisissez les outils que l’IA n’utilise qu’après l’accord d’une personne. Personne ne peut désactiver cette règle pour soi.",
  how: "L’IA montre ce qu’elle veut faire et attend que quelqu’un autorise ou refuse. Si elle travaille en arrière-plan, la demande attend dans sa discussion et la personne reçoit une notification.",
  schedules:
    "Un outil que quelqu’un a planifié sans l’IA se lance à l’heure et ne demande rien.",
  add: {
    title: "Ajouter un outil",
    label: "Outil",
    search: "Rechercher un outil",
    placeholder: "Choisir un outil",
  },
  list: {
    title: "Ces outils demandent toujours",
    empty: "Aucun outil dans la liste",
    emptyHint:
      "Chacun décide dans sa discussion quels outils demandent d’abord. Ajoutez un outil ci-dessus et il demandera à tout le monde.",
    everyone: "Tout le monde",
    who: "À qui demander avant de lancer {{tool}}",
    remove: "Retirer {{tool}} de la liste",
    gone: "Cet outil n’existe plus",
  },
  save: {
    title: "Enregistrer un outil qui demande toujours",
    description:
      "Faites qu’un outil demande d’abord, à tout le monde ou à certains rôles, ou retirez-le de la liste.",
    tool: "Nom de l’outil",
    asks: "S’il demande toujours avant",
    roles: "À qui il demande. Vide signifie tout le monde.",
  },
  saved: "Enregistré. Valable dès le prochain appel d’outil.",
  refused:
    "Ici, {{tool}} ne se lance qu’avec l’accord d’une personne, et personne ne peut répondre à cet endroit. Lancez-le depuis une discussion, où la demande s’affiche.",
  unread:
    "La liste des outils qui demandent toujours n’a pas pu être lue, donc {{tool}} ne s’est pas lancé. Réessayez dans un instant.",
  errors: {
    unknownTool: "Aucun outil ne s’appelle {{tool}}.",
    adminsOnly: "Seuls les administrateurs peuvent modifier cela.",
    failed: "Cela n’a pas marché. Réessayez.",
    invalid: "Choisissez un outil dans la liste.",
  },
};
