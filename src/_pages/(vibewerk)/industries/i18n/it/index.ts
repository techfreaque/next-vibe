import type { translations as enTranslations } from "../en";

/** Four fields: why they come, and one day there. */
export const translations: typeof enTranslations = {
  apps: "Le app adatte",
  open: "Lo provi Lei",
  know: "Da sapere",
  duties: "Commercialista e dati",
  enquiry:
    "Vorremmo vedere cosa può fare {{name}} per noi. Il nostro settore: {{field}}.",
  /** Takes the place of a fact below where a country has its own rules. */
  country: {
    DE: {
      trade: {
        first: {
          title: "Lavora in subappalto per altre imprese edili?",
          text: "Se l’IVA la deve il committente (§ 13b), lo seleziona in fattura. Il programma aggiunge la dicitura richiesta dalla legge. Gli acconti si scalano dal saldo.",
        },
        second: {
          title: "La fattura elettronica diventa obbligatoria",
          text: "Dal 1° gennaio 2027 le imprese tedesche che nell’anno precedente hanno fatturato più di 800.000 € devono inviare fatture elettroniche ai clienti aziendali. Tutte le altre dal 2028. {{name}} crea ZUGFeRD e XRechnung.",
        },
        missing: {
          title: "Cosa non fa ancora",
          text: "Importa i cataloghi DATANORM 4 e 5, ma non i file GAEB. Non fa ancora i computi metrici. Se Le serve una di queste cose, lo scriva nella richiesta.",
        },
      },
      townHall: {
        first: {
          title: "Fatture elettroniche dei fornitori",
          text: "Importi i file XRechnung, o li prenda direttamente da un’e-mail. L’importo è già compilato.",
        },
      },
      office: {
        missing: {
          title: "Cosa non fa ancora",
          text: "Non calcola i compensi di legge di avvocati e architetti tedeschi (RVG, HOAI) e non si collega alla casella degli avvocati beA.",
        },
      },
    },
    AT: {
      trade: {
        second: {
          title: "Fatture che un software sa leggere",
          text: "Ogni fattura PDF porta con sé i suoi dati: il software del cliente la legge e nessuno la deve riscrivere. In Austria la fattura elettronica è obbligatoria solo se lavora per lo Stato federale.",
        },
      },
    },
    SK: {
      trade: {
        second: {
          title: "La fattura elettronica diventa obbligatoria",
          text: "In Slovacchia i soggetti IVA devono scambiarsi fatture elettroniche dal {{from}}. {{name}} crea il file. Per consegnarlo serve ancora un servizio certificato.",
        },
      },
    },
  },
  items: {
    trade: {
      name: "Artigiani",
      /** Leads from the example on the start page to this page. */
      more: "Altro per gli artigiani",
      pageTitle: "{{name}} per gli artigiani",
      hook: "Il foglietto era rimasto nel furgone.",
      text: "Preventivo, ordine, ore, materiale, fattura: un solo lavoro in un posto, dall’ufficio al cantiere.",
      things: {
        first: {
          title: "Prima il preventivo",
          text: "Autofficina Lindori lo riceve per e-mail e accetta lì. Il preventivo diventa ordine, senza riscrivere niente.",
        },
        second: {
          title: "Poi le ore",
          text: "Mehmet e Matteo le segnano dal telefono, da Autofficina Lindori. Le ore non fatturate restano in elenco finché non finiscono in fattura.",
        },
        third: {
          title: "E infine la fattura",
          text: "L’ordine o le ore diventano la fattura ad Autofficina Lindori. Quando arrivano i soldi, li abbina qui.",
        },
      },
      know: {
        first: {
          title: "Lavora in subappalto per altre imprese edili?",
          text: "Se l’IVA la deve il committente (reverse charge), lo seleziona in fattura. Il programma aggiunge la dicitura richiesta dalla legge. Gli acconti si scalano dal saldo.",
        },
        second: {
          title: "Fatture che un software sa leggere",
          text: "Ogni fattura PDF porta con sé i suoi dati: il software del cliente la legge e nessuno la deve riscrivere. Se deve inviare fatture elettroniche dipende dal Suo Paese.",
        },
        missing: {
          title: "Cosa non fa ancora",
          text: "Non importa i file di gara. Non fa ancora i computi metrici. Se Le serve una di queste cose, lo scriva nella richiesta.",
        },
      },
    },
    townHall: {
      name: "Comune",
      /** Leads from the example on the start page to this page. */
      more: "Altro per i Comuni",
      pageTitle: "{{name}} per i Comuni",
      hook: "Ma chi ha la chiave?",
      text: "Delibere, contratti, chiavi: in ogni Comune lo sa sempre una persona sola. E quella persona è in ferie.",
      things: {
        first: {
          title: "Il consiglio approva un nuovo lampione",
          text: "Il parco giochi è troppo buio. La delibera diventa un’attività con un nome e una data. Al consiglio successivo sa dire se il lampione c’è.",
        },
        second: {
          title: "Susanna Colli vorrebbe le ferie",
          text: "Le chiede, arriva l’ok, fatto. Il lampione va messo prima che parta, e lo stesso elenco mostra chi altro manca.",
        },
        third: {
          title: "Il lampione c’è, ecco la fattura",
          text: "Lume & Linea viene pagata appena approva. Fino ad allora la fattura resta qui, con importo e scadenza.",
        },
      },
      know: {
        first: {
          title: "Fatture elettroniche dei fornitori",
          text: "Importi il file, o lo prenda direttamente da un’e-mail. L’importo è già compilato.",
        },
        second: {
          title: "Dove stanno i dati",
          text: "Su un sistema tutto vostro da noi in Germania, oppure sul vostro server in sede. Firmiamo un accordo per il trattamento dei dati prima di riceverne.",
        },
        missing: {
          title: "Cosa non fa ancora",
          text: "Non si collega ai software di contabilità e tesoreria comunale e non c’è un modulo per le gare pubbliche.",
        },
      },
    },
    office: {
      name: "Studio",
      /** Leads from the example on the start page to this page. */
      more: "Altro per gli studi",
      pageTitle: "{{name}} per gli studi",
      hook: "Sta nel contratto. Sì, ma quale?",
      text: "Per studi tecnici, agenzie, studi legali e per chiunque abbia più pratiche che scaffali.",
      things: {
        first: {
          title: "Sta nel contratto. Eccolo qui.",
          text: "Telefono, fotocopiatrice, banca dati: un solo elenco con fornitore, costo e scadenza. Niente faldoni e nessuno da andare a chiedere.",
        },
        second: {
          title: "Quando possiamo uscirne?",
          text: "Chiede entro quando si può disdire il telefono. L’IA controlla l’elenco e Le mostra dove ha trovato la risposta.",
        },
        third: {
          title: "La scadenza viene a cercarLa",
          text: "Riceve un avviso prima che il contratto telefonico si rinnovi. Anche se nessuno ci pensa.",
        },
      },
      know: {
        first: {
          title: "Cosa vede l’IA",
          text: "Il fornitore del modello vede la Sua domanda e quello che l’IA legge per rispondere. Quali modelli ammettere lo decide Lei. Tutto il resto funziona senza IA.",
        },
        second: {
          title: "Fatturare a ore",
          text: "La tariffa oraria si fissa per commessa, o per singole ore se vuole. Le ore non fatturate diventano una bozza di fattura.",
        },
        missing: {
          title: "Cosa non fa ancora",
          text: "Non calcola i compensi di legge di avvocati o architetti e non si collega alle caselle dei tribunali.",
        },
      },
    },
    security: {
      name: "Sicurezza informatica",
      /** Leads from the example on the start page to this page. */
      more: "Altro per la sicurezza informatica",
      pageTitle: "{{name}} per la sicurezza informatica",
      hook: "Il rapporto di audit è nel cassetto.",
      text: "Qui ogni rilievo diventa un’attività con un nome e una scadenza. Niente resta fermo fino al prossimo audit.",
      things: {
        first: {
          title: "Ogni rilievo ha un responsabile",
          text: "Il rapporto di audit dice: vecchi account amministratore. Emre Kaya li deve disattivare. La data è lì e tutti vedono a che punto è.",
        },
        second: {
          title: "Alle sette l’IA controlla",
          text: "Ogni mattina passa in rassegna quello che è aperto. Se gli account non sono ancora disattivati, sono nell’elenco.",
        },
        third: {
          title: "Poi ricorda la cosa a Emre Kaya",
          text: "L’e-mail è scritta e aspetta il Suo ok. Decide Lei per cosa l’IA deve prima chiedere. Provi.",
        },
      },
      know: {
        first: {
          title: "In sede, se preferisce",
          text: "Gira sul Suo server o su uno che gestiamo solo per Lei. Il codice sorgente è aperto: il Suo team lo può leggere prima di usarlo.",
        },
        second: {
          title: "Qualcuno lascia il team",
          text: "Rimuova il suo accesso e finisce anche la possibilità di vedere i dati.",
        },
        missing: {
          title: "Cosa non fa ancora",
          text: "Non importa da sé i risultati degli scanner. Ci dica quale usa e costruiamo l’importazione.",
        },
      },
    },
  },
  own: {
    trade: {
      title: "Una giornata in cantiere.",
      text: "Chi va dove si decide il venerdì. Quanto ci è voluto è scritto la sera stessa.",
      office: "In ufficio",
      plan: {
        when: "Il venerdì",
        title: "La settimana è pronta.",
        text: "Qualcuno è in due posti insieme o in ferie? Si vede in rosso, prima che qualcuno aspetti per niente.",
      },
      start: {
        title: "{{name}} sa dove andare.",
        text: "Ha la sua settimana sul telefono. Oggi: {{customer}}, fino alle {{until}}.",
      },
      end: {
        title: "Giornata finita.",
        text: "Inizio, fine, pausa. Il conto lo fa il programma: {{hours}} ore.",
      },
      pause: {
        title: "E la pausa?",
        text: "Oltre le {{hours}} ore di lavoro la legge chiede {{minutes}} minuti di pausa. Se mancano, il programma lo dice.",
      },
      open: {
        title: "Nessuna ora va persa.",
        text: "Quello che non è ancora in fattura resta in elenco.",
      },
    },
    office: {
      title: "Ogni contratto ha\nun ultimo giorno.",
      text: "Se sfugge, si continua a pagare. Il programma lo calcola e avvisa prima.",
      by: "Disdire entro il {{date}}",
    },
    security: {
      title: "Chi ha fatto cosa,\ne quando?",
      text: "Al prossimo audit qualcuno lo chiederà. Ogni passo è scritto lì, con nome, giorno e ora. Anche quelli dell’IA.",
      progress:
        "Tre account su cinque sono bloccati. Gli altri due servono ancora alla contabilità, fino a fine settimana.",
      check:
        "Due account sono ancora aperti. Il promemoria è scritto e aspetta un sì.",
    },
    townHall: {
      title: "Dalla delibera\nal lampione.",
      text: "Il parco giochi è al buio. Il consiglio vota. E poi?",
      order: {
        title: "Il lampione è ordinato",
        text: "Prezzo, quantità e data di consegna sono nell’ordine. Chi vuole sapere quando arriva, guarda lì.",
      },
      after: "E alla prossima seduta basta dire: è acceso.",
    },
  },
};
