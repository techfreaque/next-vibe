import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  nav: {
    home: "Home",
  },
  breadcrumb: "Aiuto",
  meta: {
    contact: {
      title: "Aiuto {{appName}}: crediti, chat e API",
      description:
        "Scopri come usare i crediti, avviare una chat senza censura e trovare la chiave API. Se hai ancora dubbi, contatta l’assistenza di {{appName}}.",
      category: "Supporto",
      imageAlt: "Centro assistenza {{appName}}",
      keywords:
        "aiuto {{appName}}, FAQ {{appName}}, supporto chat AI, aiuto AI senza censura, crediti AI, accesso API AI",
      ogTitle: "Centro assistenza IA senza censura | {{appName}}",
      ogDescription:
        "Risposte rapide su modelli IA senza censura, crediti gratis, privacy, chiavi API e self-hosting, più supporto.",
      twitterTitle: "Centro assistenza IA senza censura | {{appName}}",
      twitterDescription:
        "Risposte su modelli IA senza censura, crediti gratis, API e supporto diretto.",
    },
  },
  pages: {
    help: {
      title: "Come possiamo aiutarti?",
      subtitle:
        "Prima le risposte rapide. Le guide per approfondire. Una persona quando serve.",
      guide: {
        title: "Chiedi alla guida del sito",
        body: "Apri una chat con la mappa del sito. Chiedi dove andare o da dove iniziare.",
        open: "Apri la chat della guida",
        apiKeys: "Chiavi API",
        prompt:
          "Aiutami a usare {{appName}}. Prima chiedimi cosa voglio fare. Poi spiega brevemente il prossimo passo e indica la pagina pertinente usando solo l’elenco qui sotto. Dimmi quando serve contattare l’assistenza.",
      },
      topics: {
        title: "Trova la tua strada",
        models: {
          title: "Modelli",
          body: "Confronta {{modelCount}} modelli di chat per prezzo, contesto e livello di censura.",
        },
        uncensored: {
          title: "Chat AI senza censura",
          body: "Quali modelli senza censura rispondono diretti e come iniziare.",
        },
        skills: {
          title: "Skill",
          body: "Specialisti e personaggi pronti all'uso. Oppure crea la tua.",
        },
        studio: {
          title: "Media Studio",
          body: "Immagini, video, musica, voce e trascrizione in un unico posto.",
        },
        pricing: {
          title: "Piani e crediti",
          body: "Cosa include un piano, come funzionano i crediti e come ricaricare.",
        },
        api: {
          title: "Documentazione API",
          body: "Endpoint compatibili con OpenAI e Anthropic, con esempi da copiare.",
        },
        selfHost: {
          title: "Self-hosting",
          body: "Gestisci la tua istanza a partire dal codice open source.",
        },
        security: {
          title: "Sicurezza e dati",
          body: "Hosting in Germania, cifratura in transito, stato a riposo e DPA.",
        },
      },
      directSupport: {
        title: "Supporto diretto",
        footerLabel: "Aiuto e supporto",
        note: "Il modulo e l'email arrivano direttamente al nostro team, insieme a Discord per la community. Non offriamo live chat né supporto telefonico.",
        formCta: "Invia un messaggio",
        statusCta: "Stato del servizio",
      },
      info: {
        title: "Ancora bloccato? Scrivici",
        intro:
          "Invia un messaggio qui sotto o contattaci direttamente. Leggiamo ogni richiesta.",
        discord: "Discord",
      },
      notAllowed: {
        title: "Cosa non è consentito",
        intro:
          "Non aggiungiamo filtri nostri e i contenuti offensivi ma legali vanno bene. Questi usi sono illegali con qualunque modello e vietati su {{appName}}:",
        items: {
          csam: "Contenuti sessuali con minori in qualsiasi forma, anche disegni, finzione o immagini create con l'IA.",
          intimate:
            "Immagini, video o audio intimi o sessuali di una persona reale senza il suo consenso, deepfake compresi.",
          deepfakes:
            "Immagini false o cloni vocali di persone reali spacciati per veri per ingannare, diffamare, molestare o ricattare.",
          impersonation:
            "Fingersi una persona, un'azienda o un'autorità reale per truffare o fare phishing.",
          otherLaw:
            "Qualsiasi altro uso contro la legge, per esempio l'incitamento alla violenza.",
        },
        consequences:
          "Se ne veniamo a conoscenza, possiamo rimuovere i contenuti e chiudere l'account senza preavviso. Quando la legge lo impone, soprattutto per materiale pedopornografico, lo segnaliamo alle autorità.",
        link: "Tutte le regole nelle nostre Condizioni di servizio",
      },
      guides: {
        title: "Guide più lette",
      },
      faq: {
        title: "Domande frequenti",
        more: "Scopri di più",
        questions: {
          q1: {
            question: "Che cos'è {{appName}}?",
            answer:
              "{{appName}} è una piattaforma di chat AI con {{modelCount}} modelli: mainstream, aperti e senza censura. Scegli tu il modello e con esso quanto filtro vuoi. In più skill, cartelle, generazione di media e un'API.",
          },
          q2: {
            question: "Quali metodi di pagamento accettate?",
            answer:
              "Carta tramite Whop. Criptovalute (Bitcoin, Ethereum e stablecoin) tramite NOWPayments. I piani partono da {{subscriptionPrice}} al mese. Con un abbonamento puoi ricaricare con pacchetti di crediti.",
          },
          q3: {
            question: "Come funziona il sistema di crediti?",
            answer:
              "Ogni utilizzo consuma crediti. Puoi iniziare con quelli gratuiti. Con la fatturazione mensile, ogni pagamento aggiunge crediti: {{subscriptionPrice}} per {{subscriptionCredits}}, {{plusPrice}} per {{plusCredits}}, {{proPrice}} per {{proCredits}}, {{ultraPrice}} per {{ultraCredits}}. Se hai un abbonamento, puoi ricaricare con pacchetti da {{packPrice}} per {{packCredits}} crediti. I crediti dei pacchetti non scadono e valgono per tutti i {{modelCount}} modelli IA.",
          },
          q4: {
            question: "I miei dati sono privati e al sicuro?",
            answer:
              "Le cartelle private le vedi solo tu. La modalità incognito tiene la cronologia delle chat fuori dai nostri server, ma i file multimediali generati vengono comunque salvati lì. Dalle impostazioni puoi esportare tutti i tuoi dati o eliminare l'account e i dati personali collegati. Non vendiamo mai i tuoi dati.",
          },
          q5: {
            question: "Posso provarlo senza account?",
            answer:
              "Sì. Gli ospiti ricevono fino a {{freeCreditsGuest}} crediti gratuiti al mese. Con un account gratuito e verificato salgono a {{freeCreditsSignedIn}}, con l'iscrizione confermata alla newsletter a {{freeCreditsMax}}.",
          },
          q6: {
            question:
              "Che differenza c'è tra modelli abliterati e senza censura?",
            answer:
              "I modelli abliterati sono modelli mainstream a cui è stato tolto il riflesso del rifiuto: rispondono invece di sviare. Uncensored LM è diverso: è addestrato su libri e documenti banditi dall'internet mainstream, e ne risulta un modello con opinioni politiche controcorrente.",
          },
          longChats: {
            question: "Come conservo una chat lunga o una campagna?",
            answer:
              "Inizia in Privato per salvare la chat nel tuo account. Le chat in incognito restano nel browser che hai usato. Scarica una copia prima di cancellare i dati del sito o cambiare browser. Dal menu della chat scegli Esporta, poi Markdown (leggibile) o JSON (tutti i dati). Quando l’IA riassume i messaggi precedenti, puoi ancora leggere gli originali nella chat. Tieni un diario della campagna in Documenti, dentro Cortex. Chiedi all’IA di leggerlo all’inizio di ogni sessione e di aggiornarlo alla fine. Puoi aumentare il limite della memoria della conversazione di un preferito o di una skill personalizzata fino al limite del modello. Inviare più cronologia può aumentare il costo di ogni risposta.",
          },
          q7: {
            question: "Come ottengo l'accesso all'API?",
            answer:
              "Le chiavi API si sbloccano con il primo acquisto, un piano o un pacchetto di crediti. I crediti gratuiti non sbloccano l'API. Poi crei una chiave nel tuo account e punti qualsiasi client OpenAI o Anthropic al nostro URL di base.",
          },
          q8: {
            question: "Posso eseguire {{appName}} sul mio server?",
            answer:
              "Sì. Il codice è open source. Clona il repository, esegui bun i e vibe dev, poi completa la configurazione nel browser. Puoi collegare la tua istanza al tuo account {{appName}}.",
          },
          q9: {
            question: "L'IA può lavorare da sola, come Codex?",
            answer:
              "Sì. In chat esegue fino a {{steps}} passaggi con gli strumenti per ogni risposta, senza chiederti nulla: cerca sul web, legge pagine, salva nei tuoi ricordi e documenti, genera immagini o video. Imposti il limite da {{minSteps}} a {{maxSteps}} nelle impostazioni della chat. Autopilot porta avanti il tuo lavoro aperto a orari fissi mentre sei via. Per il codice, un'istanza self-hosted affida i compiti a Claude Code, Codex o OpenCode sul tuo computer.",
          },
          q10: {
            question: "Perché a volte una risposta richiede tanto tempo?",
            answer:
              "Alcuni modelli ragionano prima di scrivere, e i modelli grandi su provider sovraccarichi rispondono più lentamente. Mentre il modello lavora, la chat mostra «Sto ragionando…» o «Risposta in arrivo…», così sai che sta andando avanti. Se un provider è sovraccarico o ha esaurito la quota, riproviamo in automatico. Se la connessione con il provider cade, vedi subito un messaggio chiaro e puoi riprovare o cambiare modello. Il lavoro già fatto resta. Vuoi velocità? Scegli un modello più piccolo.",
          },
          q11: {
            question: "Esiste un'app mobile?",
            answer:
              "{{appName}} funziona in qualsiasi browser mobile su iOS e Android con le stesse funzioni di chat, Media Studio e account. Al momento non esiste un'app pubblicata su App Store o Google Play. Il repository open source next-vibe include un target mobile Expo / React Native in beta compilabile dal codice sorgente.",
          },
        },
      },
    },
  },
};
