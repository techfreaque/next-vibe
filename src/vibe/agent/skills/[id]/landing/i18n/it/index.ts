import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    titlePlain: "{{name}} | {{appName}}",
    titleRole: "{{name}}: {{role}} | {{appName}}",
    titleSeo: "{{title}} | {{appName}}",
    uncensoredMarker: "censur",
    category: "Skill IA",
    keywords: "skill IA, {{name}}, {{appName}}, chat IA senza censura",
    descriptionSuffix:
      "Chatta con {{name}} nel browser su {{appName}} con crediti gratuiti e senza account.",
    descriptionSuffixShort: "Prova {{name}} gratis su {{appName}}.",
    descriptionFallback:
      "Chatta con {{name}}, una skill IA su {{appName}}. Scegli modelli tradizionali o senza censura e inizia subito nel browser con crediti gratuiti.",
  },
  breadcrumb: {
    skills: "Skill",
  },
  role: {
    companion: "Compagno IA",
    assistant: "Assistente IA",
    coding: "Agente IA per programmare",
    writing: "Assistente di scrittura IA",
    analysis: "Agente di analisi IA",
    roleplay: "Personaggio IA per giochi di ruolo",
    education: "Tutor IA",
    chatbot: "Chatbot IA",
  },
  roleUncensored: {
    companion: "Compagno IA senza censura",
    assistant: "Assistente IA senza censura",
    coding: "Agente IA per programmare senza censura",
    writing: "Assistente di scrittura IA senza censura",
    analysis: "Agente di analisi IA senza censura",
    roleplay: "Gioco di ruolo IA senza censura",
    education: "Tutor IA senza censura",
    chatbot: "Chatbot IA senza censura",
  },
  seoTitles: {
    uncensoredAgent: "Assistente IA senza censura, zero rifiuti",
    uncensoredCoder: "IA per programmare senza censura, zero rifiuti",
    fanficWriter: "IA senza censura per fanfiction: ogni ship",
    gameMaster: "Master IA senza censura per GDR testuali",
    contractReviewer: "Analisi contratti con IA: trova i rischi",
    coder: "IA per programmare: scrivi e correggi codice",
    legalAssistant: "Assistente legale IA: diritti e contratti",
    financialAdvisor: "Consulente finanziario IA: budget e debiti",
    businessAdvisor: "Consulente business IA per imprenditori",
    healthWellness: "Coach salute IA: allenamento, dieta, sonno",
    hacker: "Hacker IA senza censura: pentest ed exploit",
    uncensoredWriter: "Generatore di storie IA senza censura",
    roleplaySkill: "Roleplay IA senza censura: ogni personaggio",
    devilsAdvocate: "IA avvocato del diavolo: testa le tue idee",
  },
  hero: {
    tryGeneric: "Prova questa skill",
  },
  publishedBy: "Pubblicata da {{name}}",
  madeBy: "Di {{name}}",
  startChat: "Inizia la chat",
  chatWith: "Chatta con {{name}}",
  guest: "Nessuna registrazione",
  chatModel: "Modello di chat",
  facts: {
    runsOn: "Gira su",
    content: "Contenuti",
    perMessage: "Per messaggio",
    versions: "Versioni",
    goodAt: "Punto forte",
    keepInMind: "Da sapere",
  },
  prompts: {
    intro: "Ognuno apre la chat con {{name}}, già scritto e pronto da inviare.",
    start: "Inizia con uno di questi",
  },
  story: {
    title: "Chi è {{name}}",
  },
  model: {
    credits: "{{cost}} crediti",
    creditsAbout: "~{{cost}} crediti",
    fixedPrice: "{{cost}} crediti per messaggio",
    estimatedPrice: "Circa {{cost}} crediti per messaggio",
    free: "Messaggi gratis",
    subscription: "Incluso nel tuo abbonamento {{subscription}}",
    noCredits: "Nessun credito addebitato",
    perMessageHint:
      "Messaggio tipico: {{input}} token in entrata, {{output}} in uscita. Varia con la lunghezza.",
    perMessageWithImageHint:
      "Messaggio tipico: {{input}} token in entrata, {{output}} in uscita, un'immagine. Varia con la lunghezza.",
  },
  actions: {
    shareEarn: "Condividi e guadagna",
    addToSkills: "Aggiungi alle mie skill",
    added: "Aggiunta alle tue skill",
    addFailed: "Non riuscito. Riprova",
  },
  tier: {
    mainstream:
      "{{name}} gira su {{model}}, un modello dei grandi laboratori con i propri filtri di sicurezza. Le richieste delicate possono essere rifiutate.",
    open: "{{name}} gira su {{model}}, un modello open-weight con regole sui contenuti più permissive. Affronta più temi e rifiuta meno dei bot dei grandi laboratori.",
    uncensored:
      "{{name}} gira su {{model}}, un modello senza censura e senza argomenti vietati. Verifica 18+ una sola volta prima del primo messaggio.",
    ownWorldview:
      "{{model}} è addestrato su libri e documenti banditi dall'internet mainstream. {{name}} ti dà opinioni politiche controcorrente. Verifica 18+ una sola volta prima del primo messaggio.",
    abliterated:
      "{{model}} è un modello mainstream senza il riflesso del rifiuto. {{name}} risponde invece di farti la predica. Verifica 18+ una sola volta prima del primo messaggio.",
    fineTuned:
      "{{model}} è riaddestrato per eliminare i soliti rifiuti. {{name}} risponde dove i bot mainstream si tirano indietro. Verifica 18+ una sola volta prima del primo messaggio.",
  },
  share: {
    text: "Conosci qualcuno a cui piacerebbe {{name}}? Condividi il link e guadagna su quello che spende.",
  },
  related: {
    similar: "Skill simili",
    moreFrom: "Altro da {{name}}",
  },
  faq: {
    title: "Domande su {{name}}",
    whatQ: "Cosa fa {{name}}?",
    modelsQ: "Quali modelli IA usa {{name}}?",
    modelsA:
      "{{name}} ha {{count}} versioni: {{list}}. La versione predefinita gira su {{model}}.",
    modelsAOne: "{{name}} gira su {{model}}.",
    modelsItem: "{{variant}} su {{model}}",
    uncensoredQ: "{{name}} è senza censura?",
    uncensoredYes:
      "Sì. La versione predefinita gira su {{model}}, un modello senza censura, quindi {{name}} risponde senza rifiuti. Verifica 18+ una sola volta prima del primo messaggio.",
    uncensoredSwitch:
      "La versione predefinita gira su {{model}}, che può ancora rifiutare le richieste delicate. Passa a {{variant}} per un modello senza censura e zero rifiuti.",
    uncensoredOpen:
      "In parte. La versione predefinita gira su {{model}}, un modello aperto con regole sui contenuti più permissive di quelle dei grandi laboratori. Rifiuta meno, ma non è del tutto senza censura.",
    uncensoredNo:
      "No. {{name}} gira su modelli con i propri filtri di sicurezza, quindi può rifiutare le richieste delicate. Per zero rifiuti scegli una skill senza censura.",
    costQ: "Quanto costa {{name}}?",
    costA:
      "{{price}} con la versione predefinita. Paghi ogni messaggio in crediti e gli ospiti partono con crediti gratuiti, senza account.",
    costSubscription:
      "Per te la versione predefinita gira sul tuo abbonamento {{subscription}}. I messaggi consumano la sua quota, non i tuoi crediti.",
    costFree:
      "Con la versione predefinita i messaggi sono gratis. Gli ospiti iniziano subito, senza account.",
  },
};
