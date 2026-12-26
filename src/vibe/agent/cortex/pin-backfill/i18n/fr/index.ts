import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "Maintenance" },
  post: {
    title: "Épingler les fichiers de règles enregistrés",
    titleShort: "Épingler les règles",
    description:
      "Épingle les fichiers de règles enregistrés dans Cortex avant l’épinglage automatique, pour que leurs règles s’appliquent à chaque conversation. Les fichiers désépinglés ou archivés ne changent pas. Un essai à blanc compte seulement.",
    container: {
      title: "Fichiers de règles",
      description: "Compter ou épingler les fichiers de règles non épinglés",
    },
    fields: {
      dryRun: {
        label: "Essai à blanc",
        description: "Compte les fichiers sans rien modifier",
      },
      userId: {
        label: "ID du compte",
        description: "Uniquement ce compte. Vide : tous les comptes",
      },
    },
    response: {
      files: "Fichiers non épinglés",
      users: "Comptes",
      filesOverLimit: "Fichiers au-delà de la limite du prompt",
      filesPinned: "Fichiers épinglés",
    },
    success: { title: "Terminé", description: "Fichiers de règles vérifiés" },
  },
  errors: {
    server: {
      title: "Échec de l’épinglage",
      description: "Les fichiers de règles n’ont pas pu être épinglés",
    },
  },
};
