import { translations as creditsTranslations } from "@/credits/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  history: {
    get: {
      direction: creditsTranslations.history.get.direction,
      usageKind: creditsTranslations.history.get.usageKind,
      source: creditsTranslations.history.get.source,
      packId: creditsTranslations.history.get.packId,
    },
  },
  enums: {
    historyDirection: creditsTranslations.enums.historyDirection,
    historyUsageKind: creditsTranslations.enums.historyUsageKind,
    historySource: creditsTranslations.enums.historySource,
  },
  category: "Crediti",
  tags: {
    credits: "crediti",
    export: "esporta",
  },
  get: {
    title: "Esporta lo storico crediti (CSV)",
    titleShort: "Esporta CSV",
    description:
      "Scarica lo storico dei tuoi crediti come file CSV: ogni addebito, acquisto, accredito e rimborso con data, tipo, modello o funzione, importo e saldo dopo l'operazione. Si apre in Excel, Google Fogli o qualsiasi software di contabilità. Intervallo di giorni e filtro per tipo facoltativi. Fino a 10.000 righe per file.",
    from: {
      label: "Dal",
      description: "Primo giorno incluso, AAAA-MM-GG. Vuoto per tutto.",
    },
    to: {
      label: "Al",
      description: "Ultimo giorno incluso, AAAA-MM-GG. Vuoto per oggi.",
    },
    timeZone: {
      label: "Fuso orario",
      description:
        "Fuso orario IANA dei giorni e degli orari nel file, ad esempio Europe/Rome. Se manca, vale UTC.",
    },
    typeFilter: {
      label: "Tipo",
      description: "Solo movimenti di questo tipo.",
    },
    targetUserId: {
      label: "ID account (admin)",
    },
    targetLeadId: {
      label: "ID lead (admin)",
    },
    response: {
      fileName: { content: "Nome file" },
      csv: { content: "CSV" },
      rowCount: { content: "Righe" },
      truncated: { content: "Tagliato al limite di righe" },
    },
    csv: {
      date: "Data ({{zone}})",
      type: "Tipo",
      detail: "Modello o funzione",
      amount: "Importo (crediti)",
      balanceAfter: "Saldo dopo",
      messageId: "ID messaggio",
    },
    widget: {
      intro:
        "Ogni movimento di crediti in un unico file. Pronto per Excel, Google Fogli o la tua contabilità.",
      button: "Esporta CSV",
      exporting: "Esportazione…",
      download: "Scarica CSV",
      rows: "{{count}} righe",
      truncated:
        "Tagliato a {{max}} righe. Scegli un intervallo più breve per il resto.",
      empty: "Nessun movimento di crediti in questo intervallo.",
      failed: "Esportazione non riuscita. Riprova.",
      saved: "{{fileName}} salvato nella cartella Download.",
    },
    errors: {
      validation: {
        title: "Intervallo non valido",
        description: "Indica i giorni come AAAA-MM-GG, con Dal prima di Al.",
      },
      network: {
        title: "Errore di rete",
        description: "Impossibile raggiungere il server.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per esportare lo storico dei crediti.",
      },
      forbidden: {
        title: "Non consentito",
        description: "Non puoi esportare questo storico.",
      },
      notFound: {
        title: "Non trovato",
        description: "Questo account non ha uno storico crediti.",
      },
      server: {
        title: "Esportazione non riuscita",
        description: "Non è stato possibile esportare lo storico crediti.",
      },
      unknown: {
        title: "Errore imprevisto",
        description: "Qualcosa è andato storto durante l'esportazione.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salva o annulla prima le modifiche.",
      },
      conflict: {
        title: "Conflitto",
        description:
          "L'esportazione è andata in conflitto con un'altra richiesta.",
      },
      rangeInverted: "Dal ({{from}}) è dopo Al ({{to}}).",
    },
    success: {
      title: "Esportazione pronta",
      description: "Il CSV dello storico crediti è pronto.",
    },
  },
};
