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
    inProgress:
      "La configuration de cette instance a commencé. Connectez-vous en admin pour la terminer.",
    start: "Lancer la configuration",
    signIn: "Se connecter en admin",
  },
  readOnly: {
    title: "Réglages en lecture seule ici",
    body: "Cette instance lit ses réglages dans l'environnement de déploiement, cette page ne peut donc rien enregistrer. Renseignez-les là où vous déployez, puis redémarrez.",
  },
  admin: {
    title: "Créer l'administrateur",
    shippedPassword:
      "Cette installation utilisait encore le mot de passe d'origine. N'importe qui peut le trouver, il ne fonctionne donc plus. Définissez le vôtre et continuez. Vos données restent en place.",
    body: "Ce compte gère toute l'installation. Choisissez votre propre adresse e-mail et votre propre mot de passe.",
    code: "Code à usage unique",
    codeHint:
      "Il figure dans le journal du serveur, avec le lien vers cette page. Il change à chaque démarrage.",
    email: "E-mail",
    password: "Mot de passe",
    confirm: "Répétez le mot de passe",
    save: "Enregistrer et continuer",
    saving: "Création du compte",
    created: "Administrateur créé",
    log: "Cette installation n'appartient encore à personne. Code à usage unique : {{code}} Créez l'administrateur ici : {{url}}",
    errors: {
      code: "Ce code est faux. Copiez-le depuis le journal du serveur.",
      newCode:
        "Trop d'essais. Le journal du serveur affiche maintenant un nouveau code.",
      emailTaken: "Un autre compte utilise cette adresse. Prenez-en une autre.",
      closed: "Cette installation a déjà un administrateur. Connectez-vous.",
      failed:
        "Le compte n'a pas pu être créé. Le journal du serveur indique pourquoi.",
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
