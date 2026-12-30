import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cycle de vie",
  preview: "Prévisualiser l’inscription aux parcours",
  settings: "Paramètres",
  refresh: "Actualiser la vue d’ensemble",
  loading: "Chargement de l’état du cycle de vie…",
  journeys: "Parcours",
  activeHelp:
    "Les inscriptions actives incluent les contacts en attente d’une prochaine étape.",
  activeCount: "{{count}} en cours",
  noJourneys: "Aucun parcours à afficher.",
  steps: "Étapes du parcours",
  enrolled: "Nombre total d’inscriptions",
  sent: "E-mails envoyés",
  sent24h: "Envois des dernières 24 heures",
  paid: "Ont payé dans les 7 jours suivant un e-mail",
  pausedTitle: "Envois programmés en pause",
  runningTitle: "Envois programmés activés",
  pausedBody:
    "Les inscriptions et les envois programmés sont en pause. Vous pouvez toujours prévisualiser ou inscrire manuellement les nouveaux comptes éligibles.",
  noSendsTitle: "Les e-mails des parcours sont désactivés",
  noSendsBody:
    "Le maximum par exécution est de 0 : aucun e-mail des parcours ne part. Les contacts sont toujours inscrits et les avis d’échec de paiement partent toujours.",
  runningBody:
    "Les exécutions programmées inscrivent les contacts éligibles et traitent les e-mails arrivés à échéance.",
  interval: "Délai minimal entre deux e-mails (heures)",
  sendLimit: "Nombre maximal d’envois par exécution",
  window: "Période d’inscription automatique (jours)",
  consent: "Consentement marketing des titulaires de compte",
  consentOn: "Obligatoire",
  consentOff: "Facultatif",
  pause: "Suspendre les envois programmés",
  resume: "Reprendre les envois programmés",
  pauseHelp:
    "Les exécutions programmées cesseront d’inscrire des contacts et d’envoyer des e-mails. Les inscriptions existantes sont conservées.",
  resumeHelp:
    "Les exécutions programmées pourront de nouveau inscrire les contacts éligibles et envoyer les e-mails arrivés à échéance.",
  saving: "Enregistrement…",
  saveError: "Impossible de modifier les envois programmés",
};
