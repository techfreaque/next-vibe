import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Manutenzione",
  },
  post: {
    title: "Pulizia contatti inattivi",
    titleShort: "Pulizia contatti",
    description:
      "Elimina i dati dei visitatori (IP, user agent, dispositivo) e le loro sessioni dopo 12 mesi di inattività, se non hanno mai avuto un account. Iscritti alla newsletter, crediti a pagamento, contatti CRM e contenuti pubblicati restano sempre.",
    container: {
      title: "Pulizia contatti inattivi",
      description: "Anteprima della pulizia pianificata",
    },
    fields: {
      batchSize: {
        label: "Max eliminazioni",
        description:
          "Limite di contatti eliminati per esecuzione. Il resto attende la successiva.",
      },
      dryRun: {
        label: "Simulazione",
        description: "Conta i contatti idonei senza eliminare nulla",
      },
    },
    response: {
      cutoff: "Data limite",
      leadsScanned: "Contatti analizzati",
      eligibleLeads: "Contatti idonei",
      leadsDeleted: "Contatti eliminati",
      sessionsDeleted: "Sessioni eliminate",
      relatedRowsDeleted: "Righe collegate eliminate",
      skippedAccountLinked: "Mantenuto: collegato a un account",
      skippedNotGuest: "Mantenuto: non è un semplice visitatore",
      skippedNewsletter: "Mantenuto: iscritto alla newsletter",
      skippedPaidCredits: "Mantenuto: crediti a pagamento",
      skippedCrm: "Mantenuto: contatto CRM",
      skippedPublished: "Mantenuto: contenuti pubblicati",
      skippedRecentActivity: "Mantenuto: attivo negli ultimi 12 mesi",
      skippedComponentTooLarge: "Mantenuto: gruppo di contatti troppo grande",
      skippedChanged: "Mantenuto: modificato durante l'esecuzione",
      deferred: "Rinviato alla prossima esecuzione",
      failed: "Non riusciti",
      scanComplete: "Analisi completata",
      executionTimeMs: "Tempo di esecuzione (ms)",
    },
    success: {
      title: "Pulizia completata",
      description: "Analisi dei contatti completata",
    },
  },
  errors: {
    scheduledOnly:
      "Solo l'attività pianificata in produzione può eliminare contatti.",
    failed: "Pulizia dei contatti non riuscita: {{error}}",
    server: {
      title: "Errore di pulizia",
      description: "Pulizia dei contatti non riuscita",
    },
  },
  task: {
    name: "Pulizia contatti inattivi",
    description:
      "Eliminazione giornaliera dei visitatori inattivi da 12 mesi che non hanno mai creato un account",
  },
};
