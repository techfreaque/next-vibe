import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ciclo di vita",
  preview: "Visualizza l’anteprima delle iscrizioni",
  settings: "Impostazioni",
  refresh: "Aggiorna il riepilogo",
  loading: "Caricamento dello stato del ciclo di vita…",
  journeys: "Percorsi",
  activeHelp:
    "Le iscrizioni attive includono i contatti in attesa di un passaggio futuro.",
  activeCount: "{{count}} attive",
  noJourneys: "Nessun percorso da mostrare.",
  steps: "Passaggi del percorso",
  enrolled: "Iscrizioni totali",
  sent: "Email inviate",
  sent24h: "Inviate nelle ultime 24 ore",
  paid: "Hanno pagato entro 7 giorni da una mail",
  pausedTitle: "Invii programmati in pausa",
  runningTitle: "Invii programmati attivi",
  pausedBody:
    "Le iscrizioni e gli invii programmati sono in pausa. Puoi comunque vedere l’anteprima o iscrivere manualmente i nuovi account idonei.",
  noSendsTitle: "Le email delle sequenze sono disattivate",
  noSendsBody:
    "Il limite per esecuzione è 0, quindi non parte nessuna email delle sequenze. I contatti vengono ancora iscritti e gli avvisi di pagamento non riuscito partono comunque.",
  runningBody:
    "Le esecuzioni programmate iscrivono i contatti idonei e gestiscono le email da inviare.",
  interval: "Intervallo minimo tra email in ore",
  sendLimit: "Limite di invii per esecuzione",
  window: "Finestra di iscrizione automatica in giorni",
  consent: "Consenso al marketing per i titolari di account",
  consentOn: "Obbligatorio",
  consentOff: "Facoltativo",
  pause: "Sospendi gli invii programmati",
  resume: "Riprendi gli invii programmati",
  pauseHelp:
    "Le esecuzioni programmate smetteranno di iscrivere contatti e inviare email. Le iscrizioni esistenti vengono conservate.",
  resumeHelp:
    "Le esecuzioni programmate potranno di nuovo iscrivere i contatti idonei e inviare le email in scadenza.",
  saving: "Salvataggio…",
  saveError: "Impossibile modificare gli invii programmati",
};
