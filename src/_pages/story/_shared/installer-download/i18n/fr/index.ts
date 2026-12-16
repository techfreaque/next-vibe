import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  eyebrow: "Téléchargement",
  title: "S'installe comme n'importe quelle app.",
  intro:
    "Un téléchargement. Une fenêtre vous guide pour le reste. Pas de Docker, pas de fichier de configuration, pas de mot de passe système.",
  detected: "Votre système",
  os: {
    windows: { name: "Windows", meta: "Windows 10 et 11, 64 bits" },
    macos: { name: "macOS", meta: "Apple silicon" },
    linux: { name: "Linux", meta: "AppImage, x86-64" },
  },
  download: "Télécharger pour {{os}}",
  downloadButton: "Télécharger",
  altBuild: "Version {{arch}}",
  arch: { x64: "Intel", arm64: "ARM" },
  size: "{{size}} MB",
  comingSoon: "Bientôt disponible",
  linuxHint:
    "Linux: autorisez son exécution comme programme, puis double-cliquez.",
  steps: {
    open: {
      title: "Ouvrez l'installateur",
      body: "Choisissez un dossier. C'est la seule décision.",
    },
    install: {
      title: "Il récupère tout",
      body: "git, Bun et {{appName}}. Dans votre dossier utilisateur, avec la progression en direct à l'écran.",
    },
    start: {
      title: "Connectez-vous, c'est parti",
      body: "Tout s'ouvre dans votre navigateur. Créez votre accès admin, branchez votre IA, c'est prêt.",
    },
  },
  footnote: "Environ 5 GB d'espace disque, 5 à 15 minutes.",
  pending:
    "Les premières versions de l'installateur arrivent. En attendant, la configuration développeur ci-dessous vous lance en trois commandes.",
  version: "Version {{version}}",
  allReleases: "Toutes les versions",
  developers: "Configuration développeur",
};
