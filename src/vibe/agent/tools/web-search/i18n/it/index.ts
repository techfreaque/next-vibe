import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Information",
  enums: {
    provider: {
      AUTO: "Auto (consigliato)",
      BRAVE: "Brave Search",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi FastGPT",
    },
  },
  get: {
    title: "Ricerca sul Web",
    titleShort: "Ricerca web",
    dynamicTitle: "Ricerca: {{query}}",
    description:
      "Cerca su internet informazioni aggiornate, notizie, fatti o eventi recenti. I suggerimenti sui motori sono nel parametro provider; se non lo imposti si usa Auto, che passa al motore successivo in caso di errore. Per domande controverse o politicamente cariche imposta diverse su true per unire due indici indipendenti (Brave e Mojeek).",
    form: {
      title: "Ricerca web",
      description: "Cerca sul web con il tuo fornitore preferito",
    },
    submitButton: {
      label: "Cerca",
      loadingText: "Cercando...",
    },
    backButton: {
      label: "Indietro",
    },
    fields: {
      query: {
        title: "Ricerca di Query",
        description:
          "Domanda di ricerca chiara e specifica. Usa parole chiave piuttosto che domande.",
        placeholder: "Inserisci la tua richiesta di ricerca...",
      },
      provider: {
        title: "Fornitore di ricerca",
        description:
          "Motore di ricerca. Lascia vuoto per Auto, a meno che la domanda richieda un motore preciso. Brave: ampio e aggiornato, ottimo per notizie, attualità e fonti mainstream. Mojeek: indice britannico del tutto indipendente, senza personalizzazione, meno spam SEO, utile per fonti di nicchia o controcorrente. Yep: grande crawl indipendente di Ahrefs, forte su siti specifici, prodotti e coda lunga. Kagi: una risposta rapida già riassunta. Il motore salvato dall'utente nelle impostazioni ha sempre la precedenza sulla tua scelta.",
        options: {
          auto: "Auto (consigliato)",
          brave: "Ricerca di Brave",
          mojeek: "Mojeek",
          yep: "Yep",
          kagi: "Kagi FastGPT",
        },
      },
      diverse: {
        title: "Fonti diverse",
        description:
          "Interroga in parallelo due indici indipendenti (Brave e Mojeek, Yep come riserva), unisce i risultati e toglie i doppioni. Per domande controverse o politicamente cariche. Costa una ricerca per motore.",
      },
      maxResults: {
        title: "Max risultati",
        description: "Numero di risultati da restituire (1-10). Non per Kagi.",
      },
      includeNews: {
        title: "Includi le notizie",
        description:
          "Includere i risultati delle notizie per gli eventi attuali. Brave solo.",
      },
      freshness: {
        title: "Freschezza",
        description:
          "Filtra i risultati di quanto siano recenti. Non per Kagi.",
        options: {
          day: "Giorno passato",
          week: "Rassegna",
          month: "Passato Mese",
          year: "Anno passato",
        },
      },
    },
    response: {
      provider: {
        title: "Fornitore",
        description: "Quale fornitore di ricerca è stato utilizzato",
      },
      output: {
        title: "Risposta AI",
        description: "AI -Riepilogo generato (solo Kagi)",
        merged: "Risultati uniti da {{engines}}.",
        notWaitedFor:
          "{{engines}} non ha ancora risposto: i suoi risultati qui mancano.",
      },
      results: {
        title: "Risultati",
        description: "Risultati della ricerca web",
        result: "Risultato",
        item: {
          title: "Risultato della ricerca",
          description: "Risultati di ricerca individuali",
          url: "URL",
          snippet: "Snippet",
          age: "Età",
          source: "Fonte",
        },
      },
    },
    widget: {
      aiDefaultLabel: "predefinito AI:",
      switchTo: "Passare a",
      separatorDot: "·",
      via: "via {{provider}}",
      braveBanner: "La tua IA cerca con un altro motore",
      kagiBanner: "La tua IA cerca con un altro motore",
      useBrave: "Usare Brave",
      mojeekBanner: "La tua IA cerca con un altro motore",
      yepBanner: "La tua IA cerca con un altro motore",
      useMojeek: "Usa Mojeek",
      useYep: "Usa Yep",
      useKagi: "Utilizzare Kagi",
    },
    errors: {
      queryEmpty: {
        title: "La richiesta di ricerca è necessaria",
        description: "Si prega di fornire una query di ricerca",
      },
      queryTooLong: {
        title:
          "La query di ricerca è troppo lunga (caratteri massimo {{maxLength}})",
        description: "La query deve essere 400 caratteri o meno",
      },
      noProvider: {
        title: "Nessun fornitore di ricerca disponibile",
        description:
          "Non sono configurate chiavi API di ricerca. Impostare Brave Search o Kagi nel file.env.",
      },
      noProviderAdmin: {
        title:
          "Nessun provider di ricerca configurato. Aggiungi BRAVE_SEARCH_API_KEY, MOJEEK_API_KEY, YEP_API_KEY o KAGI_API_KEY al tuo file.env.",
        description:
          "Ricerca Brave: https://api.search.brave.com/app/keys. Kagi : https://kagi.com/settings?p=api",
      },
      noProviderUser: {
        title: "La ricerca Web non è disponibile in questo momento.",
        description:
          "L'amministratore non ha ancora configurato un provider di ricerca.",
      },
      providerUnavailable: {
        title: "Fornitori di ricerca non disponibili",
        description:
          "Il provider di ricerca selezionato non è configurato. Scegliere un fornitore diverso o utilizzare auto.",
      },
      timeout: {
        title: "Ricerca richiesta time out",
        description: "La ricerca ha richiesto troppo tempo per completare",
      },
      searchFailed: {
        title: "Ricerca fallita",
        description: "Si è verificato un errore durante la ricerca",
      },
      validation: {
        title: "Ricerca non valida",
        description:
          "Si prega di controllare i parametri di ricerca e riprovare",
      },
      internal: {
        title: "Qualcosa di strano",
        description:
          "Non siamo riusciti a completare la tua ricerca. Per favore prova di nuovo",
      },
    },
    success: {
      title: "Ricerca di successo",
      description: "La ricerca web completata con successo",
    },
  },
  tags: {
    search: "Cerca",
    web: "Web",
    internet: "Internet",
  },
};
