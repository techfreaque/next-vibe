import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    analysis: "Analyse",
    ai: "IA",
  },
  post: {
    title: "Décrire un audio",
    titleShort: "Décrire un audio",
    dynamicTitle: "Écoute : {{filename}}",
    description:
      "Découvre ce qui se dit ou se joue dans un enregistrement, et si le son est propre.",
    aiDescription:
      "Fait écouter un fichier audio à un modèle d'IA capable de traiter le son et renvoie une description écrite : ce qui est dit, les voix, la musique, les bruits, plus un contrôle qualité (son étouffé ou terne, saturation, souffle, artefacts, clics, mots coupés) avec horodatages et un verdict en une phrase. Sert à vérifier des clips de synthèse vocale avant de les assembler avec concat_audio. Passe fileUrl : l'audioUrl exacte d'un fichier créé ou importé ici, ou un lien audio HTTP(S) direct. Indique dans context ce qu'il faut écouter. Facturé au prix des tokens du modèle. Copiez les chemins de fichier caractère par caractère depuis un imageUrl, videoUrl, audioUrl ou fileUrl affiché ; ne tapez ni ne reconstituez jamais un ID de fichier. Il n’accepte que fileUrl et context : il n’y a pas de champ model et un appel ne peut pas choisir un autre modèle.",
    fileUrl: {
      label: "URL de l'audio",
      description:
        "Le fichier audio : une audioUrl ou le chemin d'une pièce jointe de cette discussion, ou un lien direct vers un fichier audio. Une page avec un lecteur (Spotify, SoundCloud, YouTube) n'est pas un fichier.",
    },
    context: {
      label: "Ce qu'il faut écouter",
      description:
        "Optionnel : oriente le contrôle, par exemple vers un problème précis",
      placeholder: "Vérifie si la voix sonne étouffée...",
    },
    submitButton: {
      label: "Décrire l'audio",
      loadingText: "Écoute en cours...",
    },
    response: {
      text: "Description",
      model: "Modèle utilisé",
      creditCost: "Crédits utilisés",
    },
    errors: {
      authenticatedAudioLink:
        "Téléversez le fichier audio ici et utilisez son lien, ou fournissez un lien audio direct accessible sans connexion.",
      validation_failed: {
        title: "Vérifie le lien",
        description: "Donne un lien audio valide",
      },
      network_error: {
        title: "Erreur réseau",
        description: "Impossible de joindre le modèle audio",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connecte-toi pour utiliser cet outil",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Tu n'as pas l'autorisation d'utiliser cet outil",
      },
      not_found: {
        title: "Audio introuvable",
        description: "Le fichier audio est introuvable ou ne t'appartient pas",
      },
      server_error: {
        title: "Erreur serveur",
        description: "Un problème est survenu pendant l'écoute",
      },
      unknown_error: {
        title: "Erreur inconnue",
        description: "L'audio n'a pas pu être décrit",
      },
      unsaved_changes: {
        title: "Modifications non enregistrées",
        description: "Enregistre d'abord tes modifications",
      },
      conflict: {
        title: "Conflit",
        description: "Une autre requête a modifié ceci au même moment",
      },
      noVisionModel: "Aucun modèle audio n'est configuré pour ce compte",
      audioPayloadTooLarge:
        "Le fichier audio est trop volumineux pour {{model}}. Importez un fichier plus léger ou utilisez un extrait plus court.",
      descriptionFailed: "L'audio n'a pas pu être décrit : {{error}}",
      contentRefused:
        "{{model}} a refusé de décrire cet audio. Ces modèles peuvent le décrire : {{models}}. Demandez à l'utilisateur d'en choisir un comme modèle audio, puis réessayez.",
      pickedModelUnavailable:
        "Votre modèle audio {{model}} n'est pas disponible ici pour l'instant. Ces modèles décrivent l'audio : {{models}}. Choisissez-en un et réessayez.",
      insufficientCredits:
        "Crédits insuffisants. Solde : {{balance}}, requis : {{minimum}}",
      balanceCheckFailed: "Impossible de vérifier ton solde de crédits",
      creditsFailed: "Les crédits n'ont pas pu être débités",
    },
    success: {
      title: "Audio décrit",
      description: "Voici ce que le modèle a entendu",
    },
  },
};
