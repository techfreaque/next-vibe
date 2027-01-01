/* eslint-disable i18next/no-literal-string */
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  category: "Cortex",
  projectFolder: {
    outside:
      "Questa esecuzione lavora in {{folder}} e modifica file solo lì, esclusa la cartella .git. Indica un percorso al suo interno.",
    readOnly:
      "Questa esecuzione può solo leggere {{folder}}. Per modificare file, avviala con accesso in scrittura.",
  },
  pin: {
    loaded: "Regola: questo file viene caricato in ogni conversazione.",
    notLoaded:
      "Salvato, ma non è una regola: una conversazione vede questo file solo se c’entra con l’argomento o se viene aperto. Fissalo per caricarlo in ogni conversazione.",
    archived:
      "Questo file è archiviato, quindi non viene caricato nelle conversazioni. Fissalo per farlo tornare una regola.",
    unread:
      "Non è ancora una regola: nel testo c’è «pinned: true», ma il file non è fissato e nessuna conversazione lo carica. Fissalo o cancella quella riga.",
    wrongFolder:
      "Qui «pinned: true» non ha effetto: solo i file in /memories vengono caricati in ogni conversazione. Se è una regola, sposta lì il file.",
    others:
      "{{note}} I file fissati si dividono {{totalLimit}} caratteri, prima i più recenti. Non caricati per intero: {{paths}}.",
    on: "Regola in ogni chat",
    saveFirst: "Prima salva le modifiche",
    badge: "Vale in ogni chat",
    badgeCut: "Troppo lungo: vale solo l’inizio",
    cutByFile:
      "Questo file è fissato ma troppo lungo: {{chars}} caratteri, e di ogni file fissato se ne caricano al massimo {{fileLimit}}. Le righe {{from}}-{{to}} non arrivano nelle conversazioni. Accorcia il file o sposta quelle righe in un secondo file fissato.",
    cutByTotal:
      "Questo file è fissato, ma tutti i file fissati insieme arrivano al massimo a {{totalLimit}} caratteri, prima i più recenti. Le righe {{from}}-{{to}} non arrivano nelle conversazioni. Accorcia o sblocca altri file fissati.",
  },
  dream: {
    receipt: {
      numbers: "Che cosa è stato letto e quanto è costato",
      doubts: "È ancora così?",
      doubtsWhy: "Rimasto, perché tu non hai scritto nulla in proposito.",
      documents: "Documenti che hai chiesto di aggiornare",
      documentCredits: "{{credits}} crediti",
      lines: "Da altri, non da te",
      linesWhy:
        "Annotato con la fonte, non ancora tra i tuoi appunti. Se confermi, ci finisce.",
      lastRun: "Annotato dalla tua IA",
      messages: "Nuovi messaggi letti",
      files: "File cambiati letti",
      changed: "File aggiornati",
      credits: "Crediti",
      unchanged: "Nelle note non c'era nulla da cambiare.",
      more: "C'è altro da leggere. La prossima esecuzione riparte da qui.",
    },
    names: {
      night: "Notte del {{date}}",
      week: "Riepilogo della settimana, {{date}}",
    },
    others: {
      own: "Dalle tue chat, {{date}}",
      title: "Annotato da altri",
      file: "Secondo {{path}}, {{date}}",
      agreed:
        'Secondo una risposta che hai accettato nella chat "{{chat}}", {{date}}',
    },
    noRoom:
      "I crediti non bastano per il riordino della memoria: la prossima parte ne richiede fino a {{credits}}. Nessun addebito e niente va perso, il prossimo riordino riparte da qui.",
    unreadable: "La risposta del modello non era un elenco di modifiche.",
    stopped:
      "Il riordino della memoria è stato fermato. Quello che era finito resta, il resto aspetta il prossimo.",
    chatTitle: "Riordino della memoria {{day}}",
    conflict:
      "{{path}} è stato modificato dopo che il riordino della memoria lo aveva letto. Resta il testo più recente e di questa parte non è stato salvato nulla.",
    notStored:
      "Non è stato possibile salvare questa parte del riordino della memoria. Nessun file è cambiato. Il prossimo riordino la riprenderà.",
  },
  refused: {
    needsProposal:
      'L\'utente non ha nominato {{path}}. Eliminare o spostare un file così, o modificarne più di {{limit}}, richiede il suo OK. Non è stato modificato nulla. Chiama {{tool}} con {"changes":[{"path":"...","action":"change","what":"..."}]} ed elenca ogni file che vuoi modificare, spostare o eliminare: l\'utente vede l\'elenco e lo conferma. I file nuovi non ne hanno bisogno.',
    locked:
      "{{path}} è bloccato. Solo l'utente può modificarlo, spostarlo, eliminarlo o sbloccarlo in Cortex. Di' all'utente che cosa volevi cambiare.",
    needsApproval:
      "Per {{path}} l'utente vuole essere interpellato prima di ogni modifica. Non è stato cambiato nulla, perché in questa esecuzione non c'è nessuno a cui chiedere. Di' all'utente quale modifica vuoi fare. Può chiederla in una chat, dove una scheda gli domanda conferma, oppure consentire le modifiche al file in Cortex.",
    askWithCard:
      "Per {{path}} l'utente vuole essere interpellato prima di ogni modifica. Non è stato cambiato nulla e all'utente non è ancora stato chiesto. Chiama lo strumento Cortex solo per questa modifica e senza callbackMode: una scheda chiederà conferma all'utente.",
    lockedBecause:
      "{{path}} è bloccato: {{reason}} Solo l'utente può modificarlo, spostarlo, eliminarlo o sbloccarlo. Di' all'utente che cosa volevi cambiare.",
    loosen:
      "Solo l'utente può allentare la protezione di {{path}}. Puoi aggiungere protezione, non toglierla.",
    isTaken: "Ora in {{path}} c'è un altro file. Prima spostalo o rinominalo.",
    onlyUserErases:
      "Solo tu puoi eliminare i file per sempre, dal cestino nella pagina dei tuoi file.",
    isFolder: "{{path}} è una cartella. Scegli un nome di file al suo interno.",
    skillRules:
      "Questa skill contiene regole per l'assistente che solo l'utente può togliere. Lasciale come sono o chiedi all'utente di cambiarle nella skill.",
  },
  scaffold: {
    roots: {
      memories: "memories",
      documents: "documents",
    },
    memories: {
      identity: {
        purpose: "Chi sei: nome, ruolo, obiettivi e stile di comunicazione",
      },
      expertise: {
        purpose: "Cosa sai fare: competenze, strumenti ed esperienza",
      },
      context: {
        purpose: "Situazione attuale: progetti in corso, preferenze e vincoli",
      },
      life: {
        purpose:
          "Obiettivi e situazione di vita: carriera, salute, relazioni, finanze, crescita e direzione",
      },
    },
    documents: {
      inbox: {
        purpose:
          "Appunti al volo. Salvali qui, poi elaborali e archiviali quando hai il contesto.",
        icon: "inbox",
      },
      projects: {
        purpose: "Lavori in corso. Una sottocartella per progetto.",
        icon: "folder-open",
      },
      knowledge: {
        purpose: "Riferimenti da conservare nel tempo",
        icon: "book-open",
      },
      journal: {
        purpose: "Appunti con data: idee, riflessioni e osservazioni",
        icon: "pen-line",
      },
      templates: {
        purpose: "Modelli riutilizzabili per attività ricorrenti",
        icon: "layout-template",
      },
    },
  },
  templates: {
    memories: {
      identity: {
        name: {
          name: "Nome",
          content: `---\npriority: 100\ntags: [identity]\n---\n\n<!-- Il tuo nome e come preferisci che ti si rivolga. L’IA compilerà questo campo durante la prima conversazione. -->\n`,
        },
        role: {
          name: "Ruolo",
          content: `---\npriority: 100\ntags: [identity, work]\n---\n\n<!-- Il tuo ruolo professionale, cosa fai e in quale contesto lavori. -->\n`,
        },
        goals: {
          name: "Obiettivi",
          content: `---\npriority: 90\ntags: [identity, goals]\n---\n\n<!-- I tuoi obiettivi principali: cosa vuoi costruire, raggiungere o migliorare a breve e a lungo termine. -->\n`,
        },
        communication: {
          name: "Comunicazione",
          content: `---\npriority: 85\ntags: [identity, style]\n---\n\n<!-- Come preferisci comunicare: tono, livello di dettaglio, formato, cosa ti infastidisce e cosa apprezzi. -->\n`,
        },
      },
      expertise: {
        skills: {
          name: "Competenze",
          content: `---\npriority: 80\ntags: [expertise]\n---\n\n<!-- Le tue competenze tecniche e professionali. In cosa hai esperienza e cosa stai imparando? -->\n`,
        },
        tools: {
          name: "Strumenti",
          content: `---\npriority: 75\ntags: [expertise, tech]\n---\n\n<!-- Strumenti, linguaggi, framework e piattaforme che usi di solito. Tecnologie che preferisci. -->\n`,
        },
        background: {
          name: "Percorso",
          content: `---\npriority: 70\ntags: [expertise]\n---\n\n<!-- Il tuo percorso, le tue esperienze e come sei arrivato fin qui. Aiuta l’IA a capire il contesto di ogni interazione. -->\n`,
        },
      },
      context: {
        projects: {
          name: "Progetti",
          content: `---\npriority: 80\ntags: [context, projects]\n---\n\n<!-- Progetti in corso: a cosa stai lavorando e cosa conta di più adesso. -->\n`,
        },
        preferences: {
          name: "Preferenze",
          content: `---\npriority: 70\ntags: [context]\n---\n\n<!-- Come preferisci lavorare, cosa ti rallenta e cosa ti aiuta a concentrarti. -->\n`,
        },
        constraints: {
          name: "Vincoli",
          content: `---\npriority: 65\ntags: [context]\n---\n\n<!-- Limiti, regole rigide e condizioni irrinunciabili per il comportamento dell’IA nei tuoi confronti. -->\n`,
        },
      },
      life: {
        career: {
          name: "Carriera",
          content: `---\npriority: 90\ntags: [life, career, goals]\n---\n\n## Situazione attuale\n\n<!-- Che lavoro fai oggi? Ruolo, azienda o progetto, reddito e soddisfazione da 1 a 10. -->\n\n## Obiettivi\n\n<!-- A breve termine (questo mese): -->\n<!-- A medio termine (quest’anno): -->\n<!-- A lungo termine (3-5 anni): -->\n\n## Progetti in corso\n\n<!-- Quali progetti in /documents/projects/ ti aiutano nella carriera? In che modo? -->\n\n## Ostacoli\n\n<!-- Quale problema, una volta risolto, cambierebbe tutto? Qual è l’ostacolo maggiore? -->\n\n## Schemi ricorrenti\n\n<!-- Schemi ricorrenti nel lavoro: cosa continui a cercare, cosa ti svuota e cosa ti dà energia. -->\n`,
        },
        health: {
          name: "Salute",
          content: `---\npriority: 90\ntags: [life, health, goals]\n---\n\n## Situazione attuale\n\n<!-- Fai il punto con sincerità: forma fisica, stato mentale, qualità del sonno, condizioni di salute e preoccupazioni. -->\n\n## Abitudini\n\n<!-- Cosa fai già: attività fisica, orari del sonno e abitudini alimentari. -->\n\n## Energia\n\n<!-- Cosa ti ricarica? Cosa ti stanca? In quali momenti della giornata o della settimana sei più lucido? -->\n\n## Obiettivi\n\n<!-- A breve termine (questo mese): -->\n<!-- A lungo termine (quest’anno): -->\n\n## Ostacoli\n\n<!-- Cosa ti impedisce di stare meglio? Tempo, motivazione, informazioni o ambiente? -->\n`,
        },
        relationships: {
          name: "Relazioni",
          content: `---\npriority: 85\ntags: [life, relationships, goals]\n---\n\n## Persone più vicine\n\n<!-- Le 3-5 persone più importanti. Partner, famiglia e amici più stretti. Come va con ciascuna? -->\n\n## Situazione attuale\n\n<!-- Come vanno le tue relazioni? A chi ti senti vicino? Da chi ti sei allontanato? -->\n\n## Tempo ed energie\n\n<!-- Chi ha bisogno di più attenzioni da parte tua? A quali relazioni dedichi troppe o troppo poche energie? -->\n\n## Obiettivi\n\n<!-- Cosa vuoi costruire o recuperare nelle tue relazioni quest’anno? -->\n\n## Ostacoli\n\n<!-- Che cosa ti ostacola? Tempo, distanza, conflitti aperti o conversazioni che eviti? -->\n`,
        },
        finances: {
          name: "Finanze",
          content: `---\npriority: 85\ntags: [life, finances, goals]\n---\n\n## Situazione attuale\n\n<!-- Entrate e spese mensili. Risparmi e debiti. Stabilità da 1 a 10. -->\n\n## Riserva di sicurezza\n\n<!-- Per quanti mesi potresti farcela senza entrate? -->\n\n## Obiettivi\n\n<!-- A breve termine (questo mese): -->\n<!-- A lungo termine (quest’anno): -->\n\n## Crescita\n\n<!-- Come costruisci il tuo patrimonio o la tua sicurezza economica? Investimenti, entrate extra e competenze che generano reddito. -->\n\n## Ostacoli\n\n<!-- Qual è il rischio o l’ostacolo economico più grande al momento? -->\n`,
        },
        growth: {
          name: "Crescita",
          content: `---\npriority: 85\ntags: [life, growth, learning, goals]\n---\n\n## Su cosa ti concentri\n\n<!-- Cosa stai imparando o sviluppando in questo periodo? Cosa comincia a venirti naturale? -->\n\n## Competenze da sviluppare\n\n<!-- Quale competenza o conoscenza ti farebbe fare il salto di qualità? -->\n\n## Obiettivi\n\n<!-- Cosa vuoi imparare o padroneggiare quest’anno? Indica un obiettivo concreto. -->\n\n## Risorse\n\n<!-- Libri, corsi, mentori e comunità che ti aiutano. Cosa funziona? -->\n\n## Ostacoli\n\n<!-- Cosa rallenta la tua crescita? Tempo, concentrazione, accesso alle risorse o paura? -->\n`,
        },
        purpose: {
          name: "Scopo",
          content: `---\npriority: 95\ntags: [life, purpose, values, goals]\n---\n\n## Direzione\n\n<!-- In una o due frasi: cosa conta davvero nella tua vita? Cosa vuoi fare o costruire? -->\n\n## Valori fondamentali\n\n<!-- Indica 3-5 valori che guidano davvero le tue decisioni quotidiane. -->\n\n## Cosa significa riuscire\n\n<!-- Tra 5 anni, cosa dovrà esserci nella tua vita perché tu ne sia soddisfatto? -->\n`,
        },
      },
    },
    documents: {
      meetingNotes: {
        name: "Note di riunione",
        content: `---\ntype: template\ntags: [meetings, template]\n---\n\n# Verbale della riunione ([Date])\n\n**Partecipanti:**\n**Scopo:**\n\n## Contesto\n\nSpiega in breve perché si è tenuta la riunione.\n\n## Ordine del giorno\n\n1.\n2.\n3.\n\n## Decisioni principali\n\n-\n\n## Azioni da completare\n\n- [ ] @person: attività, scadenza [date]\n\n## Note\n\n---\n*Archiviato da /documents/inbox*\n`,
      },
      projectBrief: {
        name: "Scheda progetto",
        content: `---\ntype: template\ntags: [projects, template]\nstatus: draft\n---\n\n# Scheda del progetto: [Name]\n\n**Responsabile:**\n**Inizio:**\n**Traguardo:**\n\n## Problema\n\nQuale problema resta aperto senza questo progetto? Spiegalo in un paragrafo.\n\n## Obiettivo\n\nUna frase. Indica il risultato preciso. Rendilo misurabile se puoi.\n\n## Ambito\n\n**Incluso:**\n-\n\n**Escluso:**\n-\n\n## Criteri di successo\n\n- [ ]\n- [ ]\n\n## Rischi\n\n| Rischio | Probabilità | Impatto | Mitigazione |\n|------|-----------|--------|------------|\n|      |           |        |            |\n\n## Risorse\n\nLink, riferimenti e lavori precedenti.\n`,
      },
      weeklyReview: {
        name: "Riepilogo settimanale",
        content: `---\ntype: template\ntags: [review, weekly, template]\n---\n\n# Settimana del [Date]\n\n## Cosa hai consegnato\n\n-\n\n## Cosa è rimasto in sospeso\n\n-\n\n## Ostacoli incontrati\n\n-\n\n## Cosa ho imparato\n\n-\n\n## Priorità della prossima settimana\n\n1.\n2.\n3.\n\n## Livello di energia (da 1 a 10)\n\nLavoro:\nVita privata:\n\n---\n*Usa meno di 200 parole. Scrivi in fretta e concentrati sull’essenziale.*\n`,
      },
      decisionLog: {
        name: "Registro delle decisioni",
        content: `---\ntype: template\ntags: [decisions, architecture, template]\n---\n\n# Decisione: [Title]\n\n**Data:**\n**Stato:** proposed | accepted | superseded | deprecated\n**Chi decide:**\n\n## Contesto\n\nQuale situazione ha richiesto questa decisione? Quali vincoli ci sono?\n\n## Opzioni valutate\n\n### Opzione A ([Name])\n\n**Pro:**\n**Contro:**\n\n### Opzione B ([Name])\n\n**Pro:**\n**Contro:**\n\n## Decisione\n\nAbbiamo scelto **l’opzione [X]** perché:\n\n## Conseguenze\n\n**Positive:**\n**Negative:**\n**Neutre:**\n\n---\n*Inserisci un link a questo file nella scheda del progetto o nel commento al codice pertinente.*\n`,
      },
      knowledgeArticle: {
        name: "Scheda di approfondimento",
        content: `---\ntype: template\ntags: [knowledge, reference, template]\n---\n\n# [Topic]\n\n**Ultima verifica:**\n**Fonte:**\n\n## Sintesi\n\nIn un paragrafo: cos’è, perché conta e quando si applica?\n\n## Come funziona\n\nSpiega il funzionamento di base. Includi solo ciò che serve per capire o applicare il concetto.\n\n## Quando usarlo\n\n-\n-\n\n## Quando evitarlo\n\n-\n\n## Esempi\n\n\`\`\`\nincolla qui un esempio\n\`\`\`\n\n## Riferimenti\n\n-\n`,
      },
    },
  },
  enums: {
    nodeType: {
      file: "File",
      dir: "Cartella",
    },
    viewType: {
      list: "Elenco",
      kanban: "Kanban",
      calendar: "Calendario",
      grid: "Griglia",
      wiki: "Wiki",
    },
    syncPolicy: {
      sync: "Sincronizza",
      local: "Solo locale",
    },
    protectionMode: {
      none: "L'IA può modificarlo",
      confirm: "L'IA ti chiede prima",
      block: "Solo tu puoi modificarlo",
    },
    creditFeature: {
      write: "Scrivi",
      edit: "Modifica",
      search: "Cerca",
      embedding: "Embedding",
    },
  },
  folderNames: {
    memories: "Memorie",
    documents: "Documenti",
    threads: "Chat",
    uploads: "File caricati",
    gens: "Media creati",
    searches: "Ricerche web",
    skills: "Skill",
    favorites: "Preferiti",
    tasks: "Attività",
    ssh: "Computer",
    identity: "Su di te",
    expertise: "Le tue conoscenze e capacità",
    context: "Preferenze e progetti",
    life: "La tua vita",
    inbox: "Da ordinare",
    projects: "Progetti",
    knowledge: "Conoscenze",
    journal: "Diario",
    templates: "Modelli",
    media: "Media salvati",
    dreamLog: "Resoconti notturni",
    private: "Private",
    shared: "Condivise",
    public: "Pubbliche",
    background: "Automatiche",
    images: "Immagini",
    audio: "Audio",
    video: "Video",
    other: "Altro",
  },
  folderPurposes: {
    memories:
      "Quello che la tua IA sa di te. Ne tiene conto quando serve alla chat.",
    documents:
      "Le tue note e i tuoi file. La tua IA li consulta quando ti servono.",
    threads: "Tutte le tue chat. Ognuna si apre come chat.",
    uploads:
      "I file che hai allegato nelle chat. Spariscono con la loro chat: salva quello che vuoi tenere.",
    gens: "Immagini, audio e video creati dalla tua IA. Spariscono con la loro chat: salva quello che vuoi tenere.",
    searches: "Quello che la tua IA ha cercato sul web.",
    skills: "I ruoli che la tua IA può assumere. Ognuno si apre come skill.",
    favorites: "Le skill che tieni a portata di mano.",
    tasks: "Quello che la tua IA fa a orari stabiliti.",
    ssh: "I computer su cui la tua IA può lavorare.",
  },
  mounts: {
    memory: "Memoria",
    document: "Documento",
    thread: "Conversazione",
    skill: "Skill",
    task: "Attività",
    favorite: "Preferito",
  },
  memoryBudget: {
    title: "Memoria per risposta",
    start:
      "Prima di ogni risposta l’IA legge le prime righe di al massimo {{notes}} note. Quello che non ci sta resta salvato e l’IA può andare a cercarlo.",
    full: "Prima di ogni risposta l’IA legge le prime righe delle tue note e fino a {{words}} parole per intero, partendo dalle più pertinenti.",
    cost: "Con questo modello sono fino a {{credits}} crediti in più per risposta, meno se hai poche note.",
    free: "Con questo modello non costa nulla in più.",
    limited:
      "Hai impostato {{chosen}} token, ma ce ne stanno solo {{used}}: il resto serve ai tuoi messaggi e alla risposta. Aumenta la lunghezza della conversazione o scegli un modello più grande per usare tutto il valore.",
    off: "La memoria è spenta, quindi l’IA non ne legge nulla. La tua impostazione resta salvata.",
    infoTitle: "Che cosa conta",
    infoBody:
      "Le note salvate e, in proporzione, passaggi dei tuoi documenti. Le note fissate vengono lette sempre. Se l’IA lavora in più passaggi, il costo conta per ogni passaggio.",
    infoMax:
      "Qui ci stanno al massimo {{max}} token. Il resto rimane libero per istruzioni, strumenti, i tuoi messaggi e la risposta.",
    max: "max con questa lunghezza",
  },
  button: {
    label: "Cortex",
    title: "Cortex, memoria dell’IA",
    memoryOffTitle: "La memoria è disattivata",
    memoryOffDescription:
      "Questo preferito non usa e non salva memorie né file di Cortex. Tutto ciò che è salvato resta. Per usarlo, attiva Memoria nel preferito.",
    unavailableTitle: "Cortex non disponibile",
    unavailableDescription:
      "Cortex è disponibile nelle conversazioni private e condivise. Apri una conversazione privata per usare la memoria dell’IA.",
  },
  protection: {
    title: "Chi può modificarlo",
  },
  nav: {
    back: "Indietro",
    actions: {
      list: "Sfoglia",
      read: "Visualizza",
      write: "Scrivi",
      edit: "Modifica",
      delete: "Elimina",
      move: "Sposta",
      search: "Cerca",
      tree: "Albero",
      saveMedia: "Conserva in Cortex",
      history: "Cronologia",
    },
    automaticMedia:
      "Raccolta automatica: questi file appartengono alle loro chat e vengono eliminati insieme a loro. Usa «Conserva in Cortex» su un file per salvarne una copia che resta.",
  },
};
