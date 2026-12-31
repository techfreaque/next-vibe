import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    titlePlain: "{{name}} | {{appName}}",
    titleRole: "{{name}}: {{role}} | {{appName}}",
    titleSeo: "{{title}} | {{appName}}",
    uncensoredMarker: "cenz",
    category: "Zručnosti AI",
    keywords: "zručnosť AI, {{name}}, {{appName}}, necenzurovaný čet s AI",
    descriptionSuffix:
      "Četujte s {{name}} v prehliadači na {{appName}} s kreditmi zadarmo a bez registrácie.",
    descriptionSuffixShort: "Vyskúšajte {{name}} zadarmo na {{appName}}.",
    descriptionFallback:
      "Četujte s {{name}}, vlastnou AI zručnosťou na {{appName}}. Vyberte si bežný alebo necenzurovaný model a začnite s kreditmi zadarmo.",
  },
  breadcrumb: {
    skills: "Zručnosti",
  },
  role: {
    companion: "AI spoločník",
    assistant: "AI asistent",
    coding: "AI agent na programovanie",
    writing: "AI asistent na písanie",
    analysis: "AI agent na analýzu",
    roleplay: "AI postava na hranie rolí",
    education: "AI doučovateľ",
    chatbot: "AI chatbot",
  },
  roleUncensored: {
    companion: "Necenzurovaný AI spoločník",
    assistant: "Necenzurovaný AI asistent",
    coding: "Necenzurovaný AI agent na programovanie",
    writing: "Necenzurovaný AI asistent na písanie",
    analysis: "Necenzurovaný AI agent na analýzu",
    roleplay: "Hranie rolí s AI bez cenzúry",
    education: "Necenzurovaný AI doučovateľ",
    chatbot: "Necenzurovaný AI chatbot",
  },
  seoTitles: {
    uncensoredAgent: "Necenzurovaný AI asistent, ktorý neodmieta",
    uncensoredCoder: "AI na programovanie bez cenzúry a odmietania",
    fanficWriter: "AI bez cenzúry na fanfikcie: ľubovoľný pár",
    gameMaster: "AI pán jaskyne bez cenzúry pre textové RPG",
    contractReviewer: "Kontrola zmlúv s AI: odhaľte riziká",
    coder: "AI na programovanie: píšte a ladte kód",
    legalAssistant: "AI právny asistent: práva a zmluvy",
    financialAdvisor: "AI finančný poradca: rozpočet, dlhy, investície",
    businessAdvisor: "AI podnikateľský poradca pre zakladateľov",
    healthWellness: "AI zdravotný kouč: tréning, strava, spánok",
    hacker: "AI hacker bez cenzúry: pentest a exploity",
    uncensoredWriter: "Necenzurovaný AI generátor príbehov",
    roleplaySkill: "AI roleplay bez cenzúry: akákoľvek postava",
    devilsAdvocate: "AI diablov advokát: preverte svoje nápady",
  },
  hero: {
    tryGeneric: "Vyskúšať zručnosť",
  },
  publishedBy: "Zverejnil používateľ {{name}}",
  madeBy: "Autor: {{name}}",
  startChat: "Začať čet",
  chatWith: "Četovať s {{name}}",
  guest: "Bez registrácie",
  chatModel: "Četový model",
  facts: {
    runsOn: "Používa model",
    content: "Obsah",
    perMessage: "Za správu",
    versions: "Verzie",
    goodAt: "S čím pomôže",
    keepInMind: "Čo treba vedieť",
  },
  prompts: {
    intro: "Každá možnosť otvorí čet s {{name}} a pripraví text na odoslanie.",
    start: "Vyber si zadanie na úvod",
  },
  story: {
    title: "O zručnosti {{name}}",
  },
  model: {
    credits: "{{cost}} kred.",
    creditsAbout: "pribl. {{cost}} kred.",
    fixedPrice: "{{cost}} kred. za správu",
    estimatedPrice: "Približne {{cost}} kred. za správu",
    free: "Správy zadarmo",
    subscription: "V rámci vášho predplatného {{subscription}}",
    noCredits: "Kredity sa neodpočítavajú",
    perMessageHint:
      "Bežná správa má {{input}} vstupných a {{output}} výstupných tokenov. Cena závisí od dĺžky.",
    perMessageWithImageHint:
      "Bežná správa s jedným obrázkom má {{input}} vstupných a {{output}} výstupných tokenov. Cena závisí od dĺžky.",
  },
  actions: {
    shareEarn: "Zdieľať a získať odmenu",
    addToSkills: "Pridať medzi moje zručnosti",
    added: "Pridané medzi tvoje zručnosti",
    addFailed: "Pridanie sa nepodarilo. Skús to znova.",
  },
  tier: {
    mainstream:
      "{{name}} používa {{model}}, model veľkého vývojárskeho tímu s vlastnými bezpečnostnými filtrami. Citlivejšie zadania môže odmietnuť.",
    open: "{{name}} používa {{model}}, model s otvorenými váhami a voľnejšími pravidlami obsahu. Dokáže sa rozprávať o viacerých témach a otázky odmieta menej často ako modely veľkých vývojárov.",
    uncensored:
      "{{name}} používa {{model}}, model bez cenzúry a bez zakázaných tém. Pred prvou správou stačí raz potvrdiť vek aspoň 18 rokov.",
    ownWorldview:
      "Model {{model}} sa trénoval na knihách a dokumentoch, ktoré bežné internetové platformy zakazujú. {{name}} ti ponúkne aj politické názory mimo hlavného prúdu. Pred prvou správou stačí raz potvrdiť vek aspoň 18 rokov.",
    abliterated:
      "{{model}} vznikol z bežného modelu odstránením mechanizmu odmietania. {{name}} ti preto odpovie priamo a bez poučovania. Pred prvou správou stačí raz potvrdiť vek aspoň 18 rokov.",
    fineTuned:
      "Model {{model}} bol dotrénovaný tak, aby otázky bežne neodmietal. {{name}} ti odpovie aj tam, kde sa bežné modely odpovedi vyhnú. Pred prvou správou stačí raz potvrdiť vek aspoň 18 rokov.",
  },
  share: {
    text: "Poznáš niekoho, koho by {{name}} zaujala? Pošli mu odkaz a získaj podiel z jeho platieb.",
  },
  related: {
    similar: "Podobné zručnosti",
    moreFrom: "Ďalšie zručnosti od {{name}}",
  },
  faq: {
    title: "Časté otázky: {{name}}",
    whatQ: "Čo robí {{name}}?",
    modelsQ: "Aké AI modely používa {{name}}?",
    modelsA:
      "Dostupné verzie ({{count}}): {{list}}. Predvolená verzia používa {{model}}.",
    modelsAOne: "{{name}} používa {{model}}.",
    modelsItem: "{{variant}} s modelom {{model}}",
    uncensoredQ: "Je {{name}} bez cenzúry?",
    uncensoredYes:
      "Áno. Predvolená verzia používa {{model}}, model bez cenzúry, takže {{name}} odpovedá bez odmietania. Pred prvou správou stačí raz potvrdiť vek aspoň 18 rokov.",
    uncensoredSwitch:
      "Predvolená verzia používa {{model}}, ktorý môže citlivejšie zadania stále odmietnuť. Prepnite na {{variant}} a dostanete model bez cenzúry, ktorý nič neodmietne.",
    uncensoredOpen:
      "Čiastočne. Predvolená verzia používa {{model}}, otvorený model s voľnejšími pravidlami obsahu ako modely veľkých vývojárov. Odmieta menej, no úplne bez cenzúry nie je.",
    uncensoredNo:
      "Nie. {{name}} používa modely s vlastnými bezpečnostnými filtrami, takže citlivejšie zadania môže odmietnuť. Ak nechcete žiadne odmietnutia, vyberte si zručnosť bez cenzúry.",
    costQ: "Koľko stojí {{name}}?",
    costA:
      "{{price}} v predvolenej verzii. Platíte kreditmi za každú správu a hostia začínajú s kreditmi zadarmo, bez registrácie.",
    costSubscription:
      "U vás beží predvolená verzia na vašom predplatnom {{subscription}}. Správy čerpajú jeho limit, nie vaše kredity.",
    costFree:
      "V predvolenej verzii sú správy zadarmo. Hostia môžu začať hneď, bez registrácie.",
  },
};
