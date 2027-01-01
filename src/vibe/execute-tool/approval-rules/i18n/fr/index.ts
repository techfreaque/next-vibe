import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Toujours demander avant",
  description:
    "Choisissez les outils que l’IA n’utilise qu’après l’accord d’une personne. Personne ne peut désactiver cette règle pour soi.",
  how: "L’IA montre ce qu’elle veut faire et attend que quelqu’un autorise ou refuse. Si elle travaille en arrière-plan, la demande attend dans sa discussion et la personne reçoit une notification.",
  schedules:
    "Un outil que quelqu’un a planifié sans l’IA se lance à l’heure et ne demande rien.",
  add: {
    title: "Ajouter un autre outil",
    label: "Outil",
    search: "Rechercher un outil",
    placeholder: "Choisir un outil",
  },
  list: {
    otherAsks: "{{app}}. L’IA demande avant chaque exécution.",
    title: "Quels outils demandent d’abord ?",
    hint: "Activé, un outil attend un oui chez tout le monde. Chaque changement s’applique aussitôt.",
    asks: "{{tool}} demande toujours d’abord",
    empty: "Aucun outil dans la liste",
    everyone: "Tout le monde",
    who: "À qui demander avant de lancer {{tool}}",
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
  refusedUnwatched:
    "{{tool}} a besoin de l’accord d’une personne et personne ne suit cette exécution : rien n’a été lancé. Appelez-le dans une discussion, où la demande s’affiche. Pour une tâche planifiée ou en arrière-plan, une personne peut l’autoriser à l’avance en l’ajoutant aux outils autorisés. Une IA ne peut pas donner cette autorisation.",
  unread:
    "La liste des outils qui demandent toujours n’a pas pu être lue, donc {{tool}} ne s’est pas lancé. Réessayez dans un instant.",
  errors: {
    unknownTool: "Aucun outil ne s’appelle {{tool}}.",
    adminsOnly: "Seuls les administrateurs peuvent modifier cela.",
    failed: "Cela n’a pas marché. Réessayez.",
    invalid: "Choisissez un outil dans la liste.",
  },
  tools: {
    messenger_send_POST: {
      name: "Envoyer un e-mail ou un message",
      asks: "L’IA demande avant qu’il parte chez le destinataire.",
    },
    "support-ticket-admin-reply": {
      name: "Répondre à une demande d’assistance",
      asks: "L’IA demande avant que le client reçoive la réponse.",
    },
    "outreach-send-batch": {
      name: "Envoyer des e-mails à plusieurs contacts",
      asks: "L’IA demande avant l’envoi des e-mails.",
    },
    "x-post": {
      name: "Publier sur X",
      asks: "L’IA demande avant que le post soit visible.",
    },
    "skill-publish": {
      name: "Publier une compétence",
      asks: "L’IA demande avant que d’autres puissent la voir et l’utiliser.",
    },
    "invoice-refund": {
      name: "Rembourser une facture",
      asks: "L’IA demande avant de rendre l’argent.",
    },
    "payment-batch-approve": {
      name: "Approuver des paiements",
      asks: "L’IA demande avant d’approuver une liste de paiements.",
    },
    "user-delete": {
      name: "Supprimer un compte",
      asks: "L’IA demande avant que le compte d’une personne disparaisse.",
    },
    "cortex-delete": {
      name: "Supprimer des fichiers",
      asks: "L’IA demande avant de mettre quelque chose à la corbeille.",
    },
    "cortex-exec": {
      name: "Exécuter des commandes sur un serveur",
      asks: "L’IA demande avant d’agir sur une machine connectée.",
    },
  },
};
