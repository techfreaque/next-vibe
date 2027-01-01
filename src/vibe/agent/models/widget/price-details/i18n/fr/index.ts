import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  unit: {
    answer: "Crédits par réponse",
    picture: "Crédits par image",
    clip: "Crédits par morceau",
    video: "Crédits par vidéo",
    voice: "Crédits pour la lecture à voix haute",
    sound: "Crédits pour la transcription",
  },
  example: {
    chat: "Votre prochain message ici",
    short: "Une question courte",
    long: "Une réponse dans un long chat",
    tools: "Une tâche avec recherche web ou fichiers",
    fixed: "Toute réponse, courte ou longue",
    fixedTools: "Une réponse avec une recherche web",
    picture: "Une image",
    pictures: "Dix images",
    clip: "Un morceau",
    clips: "Cinq morceaux",
    seconds: "{{count}} secondes de vidéo",
    message: "Un message court",
    minuteSpeech: "Une minute de voix",
    minuteSound: "Une minute de son",
    minutesSound: "Dix minutes de son",
  },
  note: {
    answerCached:
      "Les longs chats coûtent plus cher : le modèle relit tout à chaque réponse. Ce qu’il a déjà lu coûte {{percent}} de moins.",
    answer:
      "Les longs chats coûtent plus cher : le modèle relit tout à chaque réponse.",
    fixed:
      "La longueur ne change rien. Chaque recherche web ou fichier est une étape de plus, au même prix.",
    picture: "Vous payez par image. La longueur de votre texte ne change rien.",
    clip: "Vous payez par morceau. La longueur de votre texte ne change rien.",
    video:
      "Vous payez à la seconde. Une résolution plus élevée peut coûter plus cher.",
    voice: "Vous payez chaque caractère lu à voix haute.",
    sound: "Vous payez à la seconde de son.",
    soundVaries:
      "Le prix final peut varier un peu : nous facturons ce que le fournisseur indique.",
    free: "Ce modèle est gratuit. Il ne coûte aucun crédit.",
    unknown: "Nous ne connaissons pas le prix de ce modèle.",
  },
  rates: {
    title: "Pour 1 million de tokens (750 000 mots)",
    reads: "Lire",
    cached: "Relire",
    stores: "Garder pour relire",
    writes: "Écrire",
    draws: "Dessiner",
    characters: "1 000 caractères",
  },
  unknown: "Prix inconnu",
};
