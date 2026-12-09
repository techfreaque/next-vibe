import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Fichiers de la conversation",
  description:
    "Retrouvez les images, vidéos, pistes audio et effets sonores générés dans cette conversation. Les plus récents s’affichent en premier. Pour remonter, passez nextCursor dans cursor.",
  threadId: "Identifiant de conversation",
  threadIdDescription:
    "Laissez vide pour cette conversation. Pour lister les fichiers d’une autre conversation à laquelle vous avez accès, indiquez son identifiant.",
  type: "Type de fichier",
  cursor: "Curseur de page",
  limit: "Fichiers par page",
  rootFolderId: "Dossier racine",
  url: "URL du fichier",
  model: "Modèle",
  promptSummary: "Résumé de la consigne",
  messageId: "Identifiant du message",
  createdAt: "Créé le",
  credits: "Crédits",
  empty: "Aucun fichier généré ne correspond à cette sélection.",
  older: "Fichiers plus anciens",
  open: "Ouvrir le fichier",
  success: "Fichiers chargés",
  validation:
    "Vérifiez l’identifiant de la conversation et les paramètres de page.",
  unauthorized: "Connectez-vous pour ouvrir cette conversation.",
  forbidden: "Vous n’avez pas accès à cette conversation.",
  notFound: "Conversation introuvable.",
  server: "Impossible de charger les fichiers générés.",
  network: "Vérifiez votre connexion et réessayez.",
  image: "Images",
  video: "Vidéos",
  audio: "Audio",
  sound: "Effets sonores",
};
