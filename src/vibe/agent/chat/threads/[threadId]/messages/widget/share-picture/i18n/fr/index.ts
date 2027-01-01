import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Partager en image",
  hint: "Touchez un message pour l’enlever ou le remettre. L’image est créée sur votre appareil, rien n’est envoyé.",
  preview: "Aperçu de l’image",
  above: "Plus haut",
  below: "Plus bas",
  loading: "Chargement…",
  you: "Vous",
  onlyAttachment: "Pièce jointe",
  quick: {
    answer: "Cette réponse",
    screen: "Ce que je vois",
    all: "Tout ce qui est chargé ({{count}})",
  },
  none: "Choisissez au moins un message.",
  making: "Création de l’image…",
  one: "C’est prêt. Tout ce que vous avez choisi est dans l’image.",
  several:
    "Trop long pour une seule image : il y en aura {{count}}. La coupure tombe entre deux messages, jamais au milieu. On ne peut copier qu’une seule image.",
  small:
    "Un message est plus long qu’une image ne peut l’être. Il est complet, mais le texte est plus petit.",
  long: "C’est prêt. Les messageries réduisent les images aussi longues. Envoyée comme fichier, elle reste nette.",
  dark: "Image sombre",
  attachments: "Afficher votre image jointe",
  referral: "Afficher votre lien de parrainage",
  thread: "Afficher le lien vers cette discussion",
  share: "Partager",
  save: "Enregistrer",
  copy: "Copier",
  copied: "Copiée",
  retry: "Réessayer",
  failed: {
    make: "L’image n’a pas pu être créée.",
    copy: "Votre navigateur a refusé la copie. Enregistrez plutôt l’image.",
    share:
      "Le menu de partage ne s’est pas ouvert. Enregistrez plutôt l’image.",
  },
};
