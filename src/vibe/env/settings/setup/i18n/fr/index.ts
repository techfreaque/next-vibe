import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Configurer {{appName}}",
    description: "Première configuration de votre instance auto-hébergée.",
  },
  stepOf: "Étape {{current}} sur {{total}}",
  back: "Retour",
  continue: "Continuer",
  getKey: "Obtenir une clé",
  restart: {
    title: "Application de vos réglages",
    reload: "Recharger la page",
  },
  welcome: {
    title: "Votre instance tourne.",
    body: "Verrouillez-la avec votre propre accès admin, connectez une IA et c'est parti. Deux minutes suffisent.",
    inProgress:
      "La configuration de cette instance a commencé. Connectez-vous en admin pour la terminer.",
    failed:
      "L'accès admin par défaut n'a pas marché. Si vous l'avez déjà changé, connectez-vous avec le vôtre.",
    start: "Lancer la configuration",
    starting: "Démarrage",
    signIn: "Se connecter en admin",
  },
  readOnly: {
    title: "Réglages en lecture seule ici",
    body: "Cette instance lit ses réglages dans l'environnement de déploiement, cette page ne peut donc rien enregistrer. Renseignez-les là où vous déployez, puis redémarrez.",
  },
  admin: {
    confirm: "Répétez le mot de passe",
    save: "Enregistrer et continuer",
    errors: {
      email: "Saisissez une adresse e-mail valide.",
      passwordShort: "8 caractères minimum.",
      passwordDefault:
        "Choisissez votre propre mot de passe, pas celui par défaut.",
      mismatch: "Les mots de passe ne correspondent pas.",
    },
  },
  extras: {
    skipFinish: "Passer et terminer",
    finish: "Terminer la configuration",
    errors: {
      s3Incomplete:
        "Le stockage S3 a besoin du endpoint, de la région, du bucket et des deux clés.",
    },
  },
  done: {
    title: "C'est prêt.",
    body: "Votre instance est configurée et elle vous appartient.",
    admin: "Accès admin : {{email}}",
    aiUnbottled: "IA : votre compte unbottled.ai",
    aiKeys: "IA : vos propres clés de fournisseurs",
    aiClaude: "IA : Claude Code sur cette machine",
    aiNone:
      "Aucune IA connectée pour l'instant. Il faut un fournisseur pour discuter. Ajoutez-le quand vous voulez dans les réglages admin.",
    start: "Commencer à discuter",
    later: "Tout ceci se modifie plus tard dans les réglages admin.",
  },
};
