import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Hai creato qualcosa con l’IA. Guadagna condividendolo.",
    description:
      "Per sviluppatori: i tuoi README, articoli e tutorial hanno già potenziale referral. Ecco i numeri, più il bonus quando altri condividono la tua skill.",
    category: "Programma di affiliazione",
    imageAlt:
      "Terminale di uno sviluppatore con statistiche di guadagno accanto al codice",
    keywords:
      "programma referral per sviluppatori, affiliazione IA, reddito passivo per sviluppatori, monetizzare l'open source",
  },
  hero: {
    backToBlog: "Torna al blog",
    category: "Per sviluppatori",
    readTime: "5 min di lettura",
    title: "Hai creato qualcosa con l’IA. Guadagna condividendolo.",
    subtitle:
      "Rilasci già codice scritto con l'IA. Il tuo link referral è una fonte di entrate che non hai ancora acceso.",
  },
  useCase: {
    title: "Dove gli sviluppatori consigliano strumenti in modo naturale",
    p1: "Crei già contenuti che portano le persone verso degli strumenti. Un post sul tuo flusso di lavoro. Un README che cita l'IA che hai usato. Un tutorial su YouTube. Una risposta su Discord in cui consigli una piattaforma. Hanno tutti un potenziale referral che quasi tutti gli sviluppatori lasciano inutilizzato.",
    p2: "Ovunque citeresti comunque {{appName}}, aggiungi il tuo link referral. Chi clicca e si abbona ti fa guadagnare il {{directPct}} di ogni suo pagamento: ogni mese, per sempre. Non cambi quello che dici. Aggiungi solo il link.",
    examples: [
      "README su GitHub: «L'ho costruito con l'API di {{appName}}. Provala: [il tuo link]»",
      "Piè di pagina di un post: «Gli strumenti che uso: ...{{appName}} per l'accesso all'IA [link referral]»",
      "Discord/Slack: «Uso {{appName}}. Ecco il mio referral, se vuoi provarlo»",
      "Descrizione su YouTube: «Strumenti IA usati in questo video: {{appName}} [link referral]»",
    ],
  },
  skillAngle: {
    title: "Pubblica una skill: guadagni quando gli altri la condividono",
    p1: "Ogni skill che pubblichi ha un link condivisibile. Se la condividi tu, guadagni il normale {{directPct}} diretto. Quando un altro membro la condivide con il proprio link, guadagni comunque il {{skillBonusPct}} di ogni pagamento di quegli utenti, per sempre.",
    p2: "Ecco cosa sfugge a quasi tutti: il {{skillBonusPct}} ti spetta come creatore della skill anche quando a condividerla è qualcun altro. Un utente trova la tua skill nella directory e manda il link a un amico: l'amico si iscrive e tu ricevi il {{skillBonusPct}} dei suoi pagamenti. In automatico. La piattaforma traccia chi ha creato la skill, non chi ha condiviso il link. La tua skill lavora per te anche quando a promuoverla non sei tu.",
    p3: "Metti il link della tua skill in un README su GitHub. Pubblicalo in un Discord per sviluppatori. Ogni persona che si iscrive da lì ti paga il {{directPct}}. Ogni persona che qualcun altro porta alla tua skill ti paga il {{skillBonusPct}}. Stessa skill, due fonti di reddito.",
  },
  math: {
    title: "I conti (numeri veri)",
    subtitle:
      "Il tuo link ({{directPct}}) contro la tua skill condivisa da altri ({{skillBonusPct}})",
    tableHeaderProfile: "Profilo utente",
    tableHeaderSpend: "Spesa mensile",
    tableHeaderDirect: "Solo diretto ({{directPct}})",
    tableHeaderSkill: "Altri condividono la tua skill ({{skillBonusPct}})",
    rows: [
      {
        profile: "Abbonato Starter",
        spend: "{{planPrice}}/mese",
        direct: "{{planEarn}}/mese",
        skill: "{{planSkillEarn}}/mese",
      },
      {
        profile: "Starter + 1 pacchetto di crediti",
        spend: "{{plusPackSpend}}/mese",
        direct: "{{plusPackEarn}}/mese",
        skill: "{{plusPackSkillEarn}}/mese",
      },
      {
        profile: "Utente assiduo: Starter + {{heavyPacks}} pacchetti",
        spend: "{{heavySpend}}/mese",
        direct: "{{heavyEarn}}/mese",
        skill: "{{heavySkillEarn}}/mese",
      },
      {
        profile: "Power user: Starter + {{powerPacks}} pacchetti",
        spend: "{{powerSpend}}/mese",
        direct: "{{powerEarn}}/mese",
        skill: "{{powerSkillEarn}}/mese",
      },
    ],
    note: "Un solo power user arrivato dal tuo link ti rende {{powerEarn}} al mese. Quanto {{powerVsPlan}} abbonati al piano base messi insieme. Gli sviluppatori pagano già strumenti IA. Convertono in fretta e disdicono di rado.",
    growthNote:
      "Man mano che {{appName}} aggiunge modelli e funzioni, l'ARPU sale. I referral che porti oggi ti renderanno di più l'anno prossimo, senza lavoro in più.",
  },
  chain: {
    title: "La catena: cosa succede quando i tuoi invitati invitano altri",
    p1: "Quando le persone che hai portato invitano a loro volta altri, guadagni una quota anche su quei pagamenti. Ecco il dettaglio esatto:",
    level0:
      "Tu → referral diretto: {{directPct}} di ogni pagamento, per sempre",
    level1:
      "I loro invitati (livello 2): ~{{skillBonusPct}} di ogni pagamento (metà del pool della catena, che in tutto vale il {{directPct}})",
    level2: "Livello 3: ~{{level3Pct}} di ogni pagamento",
    level3: "Livello 4: ~{{level4Pct}} di ogni pagamento",
    level4: "Livello 5: ~{{level5Pct}} di ogni pagamento",
    total:
      "Totale massimo pagato a tutti i beneficiari: ~{{totalPct}} di ogni singolo pagamento",
    p2: "Detto onestamente: i bonus della catena diventano piccoli in fretta. Il reddito vero è nel {{directPct}} diretto più il {{skillBonusPct}} delle skill. Se costruisci in pubblico e i tuoi invitati sono a loro volta sviluppatori, la catena si fa sentire, ma non puntare alla profondità. Punta a referral diretti di qualità.",
  },
  crypto: {
    title: "Pagamenti in crypto: non serve un conto in banca",
    p1: "I guadagni vengono pagati in BTC o USDC, entro 48 ore dall'approvazione. Il pagamento minimo è {{minPayout}}: circa {{payoutPowerMonths}} mesi di un solo power user, o {{payoutPlanMonths}} mesi-abbonato sul piano Starter.",
    p2: "Oppure converti subito i guadagni in crediti della piattaforma. Se usi {{appName}} anche tu, le entrate dei referral coprono i tuoi costi di utilizzo.",
  },
  close: {
    title: "Accendi il flusso",
    p1: "Costruisci, scrivi e parli già di strumenti IA. Aggiungere un link referral non costa niente e richiede cinque minuti. Pubblica anche una skill e guadagni pure quando la condividono altri.",
    p2: "Commissioni ricorrenti, ricavi per utente in crescita e referral tra sviluppatori che si moltiplicano mentre costruisci in pubblico.",
    createCode: "Crea il tuo codice referral",
    joinDiscord: "Entra nel Discord",
  },
};
