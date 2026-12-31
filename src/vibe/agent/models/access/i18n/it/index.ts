import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Modelli autorizzati",
  description:
    "Scegli quali modelli di IA si possono usare, per tutti o per ruolo, e quali partono quando nessuno ne ha scelto uno.",
  revision: "Versione di queste impostazioni",
  saved: "Salvato. Vale dalla prossima richiesta.",
  unsaved: "Non ancora salvato",
  scope: {
    title: "Quali modelli si possono usare?",
    all: "Tutti quelli che funzionano qui",
    allHint: "I nuovi modelli sono disponibili appena un fornitore li offre.",
    selected: "Solo quelli che scelgo io",
    selectedHint:
      "Vale per chat, API, agenti, immagini e audio, anche per gli amministratori. Puoi riservare ogni modello a certi ruoli.",
  },
  kinds: {
    chat: "Chat",
    image: "Immagini",
    video: "Video",
    music: "Musica",
    voice: "Lettura ad alta voce",
    transcription: "Dettatura",
    sound: "Effetti sonori",
    enlarge: "Ingrandire immagini e video",
    search: "Ricerca in note e file",
  },
  defaults: {
    title: "Modelli predefiniti",
    hint: "Partono quando una persona non ha scelto un modello.",
    automatic: "Automatico: {{model}}",
    none: "Nessun modello autorizzato",
    search: "Cerca un modello",
  },
  list: {
    title: "Modelli",
    search: "Cerca per modello o fornitore",
    allKinds: "Tutti",
    provider: "Fornitore",
    allProviders: "Tutti i fornitori",
    approvedOnly: "Solo autorizzati",
    count: "{{approved}} su {{total}} autorizzati",
    approveShown: "Autorizza tutti quelli mostrati",
    removeShown: "Rimuovi tutti quelli mostrati",
    approve: "Autorizza {{model}}",
    everyone: "Tutti",
    mixed: "Diverso per modello",
    whoShown: "Chi può usare i modelli autorizzati mostrati",
    who: "Chi può usare {{model}}",
    noProvider: "Manca la chiave di un fornitore di questo modello",
    empty: "Nessun modello corrisponde alla ricerca.",
    nothingRuns: "Qui non funziona ancora nessun modello",
    nothingRunsHint:
      "Collega prima un fornitore. I suoi modelli compariranno qui.",
    connect: "Collega un fornitore",
    showMore: "Mostra altri {{count}}",
  },
  save: {
    title: "Salva i modelli autorizzati",
    description:
      "Imposta quali modelli si possono usare e quali sono predefiniti. Ometti ciò che deve restare com'è.",
    submit: "Salva",
    discard: "Annulla",
    onlyApproved:
      "True: funzionano solo i modelli autorizzati. False: è permesso ogni modello che funziona qui.",
    approved:
      "L'elenco completo dei modelli autorizzati. Senza ruoli li può usare chiunque.",
    defaults:
      "Id del modello per compito (chat, image, video, music, voice, transcription). Null torna ad automatico.",
    expectedRevision:
      "La versione letta in precedenza. Se nel frattempo qualcuno ha cambiato le impostazioni, il salvataggio si ferma.",
  },
  errors: {
    chatApprovalNeeded:
      "Le nuove chat hanno bisogno di un modello che tutti possano usare. Approva per tutti un modello di chat nell’elenco qui sotto.",
    invalid: "Controlla i modelli scelti.",
    failed: "Impossibile caricare o salvare le impostazioni. Riprova.",
    adminsOnly: "Solo gli amministratori possono modificarlo.",
    changed:
      "Nel frattempo qualcuno ha cambiato queste impostazioni. Ricarica la pagina e riprova.",
    unknownModel: "Qui non c'è nessun modello chiamato {{model}}.",
    nothingApproved: "Autorizza prima almeno un modello.",
    defaultNotApproved:
      "{{model}} non può essere predefinito. Autorizzalo prima per tutti.",
    chatDefaultNeeded:
      "Le nuove chat hanno bisogno di un modello che tutti possano usare. Scegline uno predefinito per la chat.",
  },
};
