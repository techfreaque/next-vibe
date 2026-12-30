import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Invia le newsletter approvate",
  description:
    "Invia le newsletter che hai approvato, a ritmo costante e di giorno nel fuso orario di chi legge. L’attività gira ogni minuto.",
  dryRun: "Mostra solo il piano",
  dryRunHint: "Mostra quante email partono in quale ora. Non invia nulla.",
  maxPerHour: "Massimo di email all’ora",
  firstHour: "Email nella prima ora",
  checkAfter: "Controlla rimbalzi e reclami dopo questo numero di email",
  maxBouncePercent: "Ferma se i rimbalzi superano (%)",
  maxComplaintPercent: "Ferma se i reclami superano (%)",
  sent: "Inviate ora",
  waiting: "Ancora in attesa",
  paused: "Fermate",
  plan: "Piano",
  hour: "Ora (UTC)",
  active: "Con un piano attivo",
  churned: "Hanno avuto un piano",
  never: "Mai avuto un piano",
  total: "Totale",
  done: "Fatto.",
  failed: "Non è stato possibile inviare la newsletter. Riprova.",
  pausedTitle: "Newsletter fermata",
  pausedMail:
    "“{{subject}}” si è fermata dopo {{sent}} email: {{bounced}} rimbalzate, {{complained}} reclami. Il resto aspetta. Per riprendere, alza il limite nell’attività “newsletter-send”.",
};
