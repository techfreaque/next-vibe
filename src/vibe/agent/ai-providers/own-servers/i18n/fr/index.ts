import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Serveurs d’IA personnels",
  description:
    "Serveurs que vous exploitez ou louez et qui parlent le format OpenAI, comme vLLM, Ollama ou LM Studio, avec leurs modèles.",
  id: "Serveur",
  add: "Connecter un serveur",
  edit: "Modifier",
  back: "Retour",
  empty:
    "Utilisez des modèles sur votre propre matériel ou chez le fournisseur de votre choix. Il faut l’adresse et, si le serveur en demande une, une clé.",
  models: "Modèles",
  noModels: "Aucun modèle choisi",
  tokens: "{{count}} jetons",
  usesTools: "Utilise des outils",
  readsImages: "Lit les images",
  test: {
    title: "Tester un serveur d’IA",
    description:
      "Demande à un serveur quels modèles il propose. Rien n’est enregistré.",
    submit: "Tester la connexion",
    again: "Tester à nouveau",
    testing: "Interrogation du serveur…",
    works: "La connexion fonctionne. Choisissez les modèles utilisables.",
    worksNoModels:
      "Le serveur répond mais ne propose aucun modèle. Chargez-en un, puis testez à nouveau.",
  },
  save: {
    title: "Connecter un serveur d’IA",
    description:
      "Enregistre un serveur et les modèles à utiliser. Chaque nouveau modèle reçoit d’abord une courte question test.",
    editDescription: "Omettez ce qui ne doit pas changer.",
    submit: "Enregistrer",
    saving: "Question test posée à chaque nouveau modèle…",
    done: "Enregistré. Les modèles figurent maintenant dans toutes les listes.",
    chosen: "{{count}} choisis",
  },
  fields: {
    name: "Nom",
    nameHint: "Pour le reconnaître, par exemple « Serveur du sous-sol ».",
    baseUrl: "Adresse",
    baseUrlHint: "Se termine souvent par /v1, comme http://192.0.2.10:8000/v1",
    apiKey: "Clé",
    apiKeyHint: "Laissez vide si le serveur n’en demande pas.",
    apiKeyKeep: "Laissez vide pour garder la clé enregistrée.",
    models: "Modèles à utiliser, sous le nom que leur donne le serveur",
    modelName: "Nom affiché",
    context: "Conversation la plus longue, en jetons",
    usesTools: "Sait utiliser des outils",
    readsImages: "Sait lire les images",
    details: "Nom, capacités et coût",
    inputCost: "Coût pour 1 million de jetons lus, en USD",
    outputCost: "Coût pour 1 million de jetons écrits, en USD",
    costHint: "Facultatif. Sans coût, l’utilisation compte comme gratuite.",
  },
  remove: {
    title: "Déconnecter un serveur d’IA",
    description:
      "Supprime le serveur, sa clé et ses modèles. Les chats gardent leurs messages et le nom du modèle.",
    submit: "Déconnecter",
    done: "Serveur déconnecté.",
  },
  errors: {
    address:
      "Ce n’est pas une adresse web. Elle commence par http:// ou https://.",
    unreachable:
      "Pas de réponse de {{address}}. Vérifiez l’adresse et que le serveur est en marche. {{detail}}",
    rejected: "Le serveur n’accepte pas cette clé.",
    keyNeeded: "Le serveur demande une clé.",
    noList:
      "Il y a un serveur à {{address}}, mais il n’indique aucun modèle. Vérifiez si l’adresse doit se terminer par /v1.",
    noAnswer:
      "{{model}} n’a pas répondu à la question test. Rien n’a été enregistré. {{detail}}",
    noServer: "Ce serveur n’est pas connecté.",
    full: "On peut connecter jusqu’à {{count}} modèles. Retirez-en un d’abord.",
    isDefault:
      "Les nouveaux chats démarrent avec {{model}}. Choisissez d’abord un autre modèle par défaut.",
    nameTaken: "Il y a déjà un serveur nommé {{name}}.",
    failed: "Impossible de charger ou d’enregistrer les serveurs. Réessayez.",
    adminsOnly: "Seuls les administrateurs peuvent gérer les serveurs.",
    unsaved: "Vos modifications ne sont pas enregistrées.",
    invalid: "Vérifiez votre saisie.",
  },
};
