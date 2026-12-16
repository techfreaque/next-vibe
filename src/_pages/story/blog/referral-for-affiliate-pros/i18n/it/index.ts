import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Affiliazioni IA: cosa cambia con gli abbonamenti",
    description:
      "Per marketer di affiliazione esperti: perché i referral su abbonamenti IA rendono meglio nel lungo periodo rispetto alla maggior parte dei programmi.",
    category: "Programma di affiliazione",
    imageAlt:
      "Un grafico che mostra la crescita delle entrate ricorrenti nel tempo",
    keywords:
      "affiliate marketing IA, commissione ricorrente, programma di affiliazione SaaS, referral unbottled ai",
  },
  hero: {
    backToBlog: "Torna al blog",
    category: "Per chi fa affiliazione",
    readTime: "6 min di lettura",
    title: "Lavoro con le affiliazioni. Cosa cambia con gli abbonamenti IA?",
    subtitle:
      "Sai come funzionano i programmi di affiliazione. Ecco perché questo merita la tua attenzione.",
  },
  recurringMath: {
    title: "I conti delle entrate ricorrenti",
    p1: "Quasi tutti i programmi di affiliazione pagano una volta sola. E-commerce: una quota per vendita. Prova di un software: un importo fisso all'upgrade. {{appName}} paga il {{directPct}} di ogni pagamento dell'abbonamento, ogni mese, per sempre. E questo cambia parecchio i conti.",
    p2: "La base è il piano Starter da {{planPrice}} al mese. Al {{directPct}} sono {{planEarn}} al mese per referral. Ma ecco cosa sposta il numero:",
    powerUserTitle: "Il moltiplicatore dei power user",
    powerUserBody:
      "Sviluppatori e utenti che usano tanto l'IA fanno girare agenti, API e generazione di immagini o video oltre al piano, e comprano pacchetti di crediti strada facendo. Un power user da {{powerSpend}} al mese ti rende {{powerEarn}} al mese, ricorrenti. Vale quanto {{powerVsPlan}} referral del piano base.",
    floorTitle: "L'ARPU cresce insieme alla piattaforma",
    floorBody:
      "Ogni volta che {{appName}} aggiunge modelli, funzioni o modalità di generazione, gli abbonati esistenti spendono di più. I referral che hai portato sei mesi fa oggi valgono più di quando li hai portati, senza alcun lavoro in più da parte tua.",
    tableHeaderProfile: "Profilo utente",
    tableHeaderSpend: "Spesa mensile",
    tableHeaderYouEarn: "Guadagni al mese",
    row1Profile: "Abbonato Starter",
    row1Spend: "{{planPrice}}",
    row1Earn: "{{planEarn}}",
    row2Profile: "Starter + 1 pacchetto di crediti",
    row2Spend: "{{plusPackSpend}}",
    row2Earn: "{{plusPackEarn}}",
    row3Profile: "Utente assiduo: Starter + {{heavyPacks}} pacchetti",
    row3Spend: "{{heavySpend}}",
    row3Earn: "{{heavyEarn}}",
    row4Profile: "Power user: Starter + {{powerPacks}} pacchetti",
    row4Spend: "{{powerSpend}}",
    row4Earn: "{{powerEarn}}",
  },
  structure: {
    title: "La struttura completa delle commissioni",
    p1: "Referral diretto: {{directPct}} di ogni pagamento delle persone che porti tu. È tuo sempre, a vita, qualunque cosa succeda.",
    p2: "Bonus skill: se qualcuno si iscrive dal link di un altro membro a una skill che hai pubblicato tu, guadagni il {{skillBonusPct}} sui suoi pagamenti, oltre al {{directPct}} che guadagna quel membro. Le skill sono preset IA condivisibili che chiunque può creare e pubblicare. Dettaglio importante per chi fa affiliazione: il {{skillBonusPct}} ti spetta come autore della skill anche quando il link lo condivide qualcun altro. Un utente scopre la tua skill nella directory e la condivide. Il merito va comunque a te. La paternità della skill la traccia la piattaforma, non chi ha distribuito il link. È un'attribuzione passiva che non devi gestire.",
    p3: "Catena a più livelli: un ulteriore {{uplinePct}} viene distribuito su un massimo di 5 livelli della tua catena di referral, con un calo geometrico: ogni livello prende la metà di quello sopra. Gli invitati dei tuoi invitati ti rendono ~{{skillBonusPct}}, i loro invitati ~{{level3Pct}} e così via. Il totale massimo pagato a tutti i beneficiari: ~{{totalPct}} di ogni singolo pagamento.",
    p4: "Detto onestamente: i bonus della catena diventano piccoli in fretta. Il reddito vero è nel {{directPct}} diretto più il {{skillBonusPct}} delle skill. Non costruire una strategia sulla profondità della catena. Costruiscila su referral diretti di qualità e su skill da pubblicare.",
  },
  audience: {
    title: "Chi converte su questa piattaforma",
    intro:
      "La proposta di {{appName}}: IA senza censura con {{modelCount}} modelli, filtri sui contenuti scelti dall'utente, open source, privacy al primo posto. Funziona soprattutto con:",
    group1Title: "Sviluppatori e utenti tecnici",
    group1Body:
      "Pagano già diversi strumenti IA. Vogliono meno restrizioni. ARPU alto, retention alta, portano altri dalle loro community. Il bersaglio migliore.",
    group2Title: "Chi tiene alla privacy",
    group2Body:
      "Utenti di Signal, abbonati a VPN, gente che fa self-hosting. L'open source e la cronologia in incognito che resta nel browser piacciono a questo gruppo. Non si fidano delle piattaforme chiuse.",
    group3Title: "Creator",
    group3Body:
      "Scrittori, YouTuber e blogger che usano l'IA per bozze, ricerche e copioni. Traggono vantaggio dai modelli senza censura per la narrativa, i casi limite o i temi controversi.",
    group4Title: "Curiosi dell'IA non tecnici",
    group4Body:
      "Persone che seguono l'onda dell'IA ma si perdono tra le opzioni. Un'unica piattaforma con tutti i modelli principali più le alternative senza censura. Qui i contenuti tutorial convertono bene.",
  },
  promotion: {
    title: "Angolazioni che convertono",
    angle1Title: "«Ho confrontato 10 strumenti IA: ecco quello che ho tenuto»",
    angle1Body:
      "I contenuti di confronto sono il motore migliore per l'affiliazione in questa categoria. Punta sulla varietà dei modelli, sul prezzo e sul posizionamento per la libertà di parola rispetto agli strumenti con un solo modello.",
    angle2Title: "Community di sviluppatori",
    angle2Body:
      "README su GitHub, Discord per sviluppatori, r/LocalLLaMA, Hacker News. Gli utenti tecnici hanno un ARPU più alto e portano altri dalle loro community in modo naturale. Pubblica anche una skill lì: guadagni quando gli altri la condividono.",
    angle3Title: "Community su privacy e self-hosting",
    angle3Body:
      "r/selfhosted, forum sulla privacy, Mastodon. Il codice open source e l'opzione self-hosting funzionano bene. Questi utenti odiano le piattaforme chiuse.",
    angle4Title: "Tutorial con lo strumento",
    angle4Body:
      "«Come usare l'IA per X» con {{appName}} come strumento concreto. Assistente di programmazione, scrittura, ricerca: i casi d'uso specifici convertono meglio delle recensioni generiche sull'IA.",
  },
  payouts: {
    title: "Come funzionano i pagamenti",
    p1: "Pagamento minimo: {{minPayout}}. Equivale a {{payoutPlanMonths}} mesi-abbonato sul piano Starter, o a circa {{payoutPowerMonths}} mesi di un solo power user.",
    p2: "Opzioni: BTC, USDC (elaborati entro 48 ore dall'approvazione) o crediti della piattaforma (all'istante). Non serve un conto in banca.",
    p3: "Tracciamento: dashboard in tempo reale con visitatori, iscrizioni, ricavi e guadagni per codice. Crea più codici per campagne diverse.",
  },
  close: {
    title: "Merita un posto nel tuo portafoglio",
    p1: "Non è il programma che paga di più tra quelli che gestirai. Ma sono commissioni ricorrenti in una categoria che cresce in fretta, con un segmento di power user che spende già molto e tende a spendere di più. È un tipo di asset diverso dai pagamenti di affiliazione una tantum.",
    p2: "Se il tuo pubblico si sovrappone a uno di questi gruppi, vale un codice e un post.",
    createCode: "Crea il tuo codice referral",
    joinDiscord: "Entra nel Discord",
  },
};
