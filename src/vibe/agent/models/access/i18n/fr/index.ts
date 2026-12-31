import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Modèles autorisés",
  description:
    "Choisissez les modèles d’IA utilisables, par tous ou selon le rôle, et ceux qui démarrent quand personne n’en a choisi.",
  revision: "Version de ces réglages",
  saved: "Enregistré. Valable dès la prochaine requête.",
  unsaved: "Pas encore enregistré",
  scope: {
    title: "Quels modèles peut-on utiliser ?",
    all: "Tous ceux qui fonctionnent ici",
    allHint:
      "Les nouveaux modèles sont disponibles dès qu’un fournisseur les propose.",
    selected: "Seulement ceux que je choisis",
    selectedHint:
      "Vaut pour le chat, l’API, les agents, les images et le son, administrateurs compris. Chaque modèle peut être réservé à certains rôles.",
  },
  kinds: {
    chat: "Chat",
    image: "Images",
    video: "Vidéo",
    music: "Musique",
    voice: "Lecture à voix haute",
    transcription: "Dictée",
    sound: "Effets sonores",
    enlarge: "Agrandir images et vidéos",
    search: "Recherche dans les notes et fichiers",
  },
  defaults: {
    title: "Modèles par défaut",
    hint: "Ils démarrent quand une personne n’a pas choisi de modèle.",
    automatic: "Automatique : {{model}}",
    none: "Aucun modèle autorisé",
    search: "Rechercher un modèle",
  },
  list: {
    title: "Modèles",
    search: "Rechercher par modèle ou fournisseur",
    allKinds: "Tous",
    provider: "Fournisseur",
    allProviders: "Tous les fournisseurs",
    approvedOnly: "Autorisés uniquement",
    count: "{{approved}} sur {{total}} autorisés",
    approveShown: "Autoriser tous les modèles affichés",
    removeShown: "Retirer tous les modèles affichés",
    approve: "Autoriser {{model}}",
    everyone: "Tout le monde",
    mixed: "Différent selon le modèle",
    whoShown: "Qui peut utiliser les modèles autorisés affichés",
    who: "Qui peut utiliser {{model}}",
    noProvider: "Aucune clé pour un fournisseur de ce modèle",
    empty: "Aucun modèle ne correspond à la recherche.",
    nothingRuns: "Aucun modèle ne fonctionne encore ici",
    nothingRunsHint:
      "Connectez d’abord un fournisseur. Ses modèles apparaîtront ici.",
    connect: "Connecter un fournisseur",
    showMore: "En afficher {{count}} de plus",
  },
  save: {
    title: "Enregistrer les modèles autorisés",
    description:
      "Définissez les modèles utilisables et ceux par défaut. Omettez ce qui ne doit pas changer.",
    submit: "Enregistrer",
    discard: "Annuler",
    onlyApproved:
      "True : seuls les modèles autorisés fonctionnent. False : tout modèle qui fonctionne ici est permis.",
    approved:
      "La liste complète des modèles autorisés. Sans rôle, tout le monde peut les utiliser.",
    defaults:
      "Identifiant du modèle par tâche (chat, image, video, music, voice, transcription). Null revient au choix automatique.",
    expectedRevision:
      "La version lue auparavant. Si quelqu’un a modifié les réglages depuis, rien n’est enregistré.",
  },
  errors: {
    chatApprovalNeeded:
      "Les nouveaux chats ont besoin d’un modèle utilisable par tous. Autorisez un modèle de chat pour tous dans la liste ci-dessous.",
    invalid: "Vérifiez les modèles choisis.",
    failed: "Impossible de charger ou d’enregistrer les réglages. Réessayez.",
    adminsOnly: "Seuls les administrateurs peuvent modifier ceci.",
    changed:
      "Quelqu’un a modifié ces réglages entre-temps. Rechargez la page et réessayez.",
    unknownModel: "Il n’y a pas de modèle nommé {{model}} ici.",
    nothingApproved: "Autorisez d’abord au moins un modèle.",
    defaultNotApproved:
      "{{model}} ne peut pas être le modèle par défaut. Autorisez-le d’abord pour tous.",
    chatDefaultNeeded:
      "Les nouveaux chats ont besoin d’un modèle utilisable par tous. Choisissez-en un par défaut pour le chat.",
  },
};
