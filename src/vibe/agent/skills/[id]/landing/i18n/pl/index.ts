import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    titlePlain: "{{name}} | {{appName}}",
    titleRole: "{{name}}: {{role}} | {{appName}}",
    titleSeo: "{{title}} | {{appName}}",
    uncensoredMarker: "cenzur",
    category: "Skille AI",
    keywords: "skill AI, {{name}}, {{appName}}, czat AI bez cenzury",
    descriptionSuffix:
      "Rozmawiaj z {{name}} w przeglądarce na {{appName}} z darmowymi kredytami bez rejestracji.",
    descriptionSuffixShort: "Wypróbuj {{name}} na {{appName}} za darmo.",
    descriptionFallback:
      "Rozmawiaj z {{name}}, gotowym skillem AI na {{appName}}. Wybierz model mainstreamowy lub bez cenzury i zacznij z darmowymi kredytami.",
  },
  breadcrumb: {
    skills: "Skille",
  },
  role: {
    companion: "Towarzysz AI",
    assistant: "Asystent AI",
    coding: "Agent AI do programowania",
    writing: "Asystent AI do pisania",
    analysis: "Agent AI do analizy",
    roleplay: "Postać AI do roleplayu",
    education: "Korepetytor AI",
    chatbot: "Chatbot AI",
  },
  roleUncensored: {
    companion: "Towarzysz AI bez cenzury",
    assistant: "Asystent AI bez cenzury",
    coding: "Agent AI do programowania bez cenzury",
    writing: "Asystent AI do pisania bez cenzury",
    analysis: "Agent AI do analizy bez cenzury",
    roleplay: "Roleplay AI bez cenzury",
    education: "Korepetytor AI bez cenzury",
    chatbot: "Chatbot AI bez cenzury",
  },
  seoTitles: {
    uncensoredAgent: "Asystent AI bez cenzury, zero odmów",
    uncensoredCoder: "AI do programowania bez cenzury, zero odmów",
    fanficWriter: "AI bez cenzury do fanfików: dowolny ship",
    gameMaster: "Mistrz gry AI bez cenzury do RPG tekstowych",
    contractReviewer: "Sprawdzanie umów z AI: wyłap ryzyka",
    coder: "AI do programowania: pisz i debuguj kod",
    legalAssistant: "Asystent prawny AI: prawa i umowy",
    financialAdvisor: "Doradca finansowy AI: budżet, długi, inwestycje",
    businessAdvisor: "Doradca biznesowy AI dla założycieli firm",
    healthWellness: "Trener zdrowia AI: trening, dieta, sen",
    hacker: "Haker AI bez cenzury: pentesty i exploity",
    uncensoredWriter: "Generator opowiadań AI bez cenzury",
    roleplaySkill: "Roleplay AI bez cenzury: dowolna postać",
    devilsAdvocate: "AI adwokat diabła: przetestuj swoje pomysły",
  },
  hero: {
    tryGeneric: "Wypróbuj ten skill",
  },
  publishedBy: "Publikacja: {{name}}",
  madeBy: "Autor: {{name}}",
  startChat: "Rozpocznij czat",
  chatWith: "Porozmawiaj z {{name}}",
  guest: "Bez rejestracji",
  chatModel: "Model czatu",
  facts: {
    runsOn: "Działa na",
    content: "Treści",
    perMessage: "Za wiadomość",
    versions: "Wersje",
    goodAt: "Mocna strona",
    keepInMind: "Warto wiedzieć",
  },
  prompts: {
    intro:
      "Każda otwiera czat z {{name}}. Tekst jest już wpisany, wystarczy wysłać.",
    start: "Zacznij od jednej z nich",
  },
  story: {
    title: "Opis: {{name}}",
  },
  model: {
    credits: "{{cost}} kr.",
    creditsAbout: "ok. {{cost}} kr.",
    fixedPrice: "Koszt wiadomości: {{cost}} kr.",
    estimatedPrice: "Koszt wiadomości: ok. {{cost}} kr.",
    free: "Wiadomości bez opłat",
    subscription: "W ramach Twojej subskrypcji {{subscription}}",
    noCredits: "Bez pobierania kredytów",
    perMessageHint:
      "Typowa wiadomość: {{input}} tokenów na wejściu, {{output}} na wyjściu. Zależy od długości.",
    perMessageWithImageHint:
      "Typowa wiadomość: {{input}} tokenów na wejściu, {{output}} na wyjściu, jeden obraz. Zależy od długości.",
  },
  actions: {
    shareEarn: "Udostępnij i zarabiaj",
    addToSkills: "Dodaj do moich skilli",
    added: "Dodano do twoich skilli",
    addFailed: "Nie udało się. Spróbuj ponownie",
  },
  tier: {
    mainstream:
      "{{name}} działa na {{model}}, modelu dużego dostawcy z własnymi filtrami bezpieczeństwa. Drażliwe prośby może odrzucić.",
    open: "{{name}} działa na {{model}}, otwartym modelu z luźniejszymi zasadami treści. Porusza więcej tematów i rzadziej odmawia niż boty wielkich firm.",
    uncensored:
      "{{name}} działa na {{model}}, modelu bez cenzury i bez tematów tabu. Przed pierwszą wiadomością jednorazowe potwierdzenie 18+.",
    ownWorldview:
      "{{model}} trenowano na książkach i dokumentach zakazanych w mainstreamowym internecie. {{name}} daje polityczne opinie pod prąd mainstreamu. Przed pierwszą wiadomością jednorazowe potwierdzenie 18+.",
    abliterated:
      "{{model}} to mainstreamowy model bez odruchu odmowy. {{name}} odpowiada, zamiast pouczać. Przed pierwszą wiadomością jednorazowe potwierdzenie 18+.",
    fineTuned:
      "{{model}} dotrenowano tak, by zniknęły typowe odmowy. {{name}} odpowiada tam, gdzie mainstreamowe boty się wykręcają. Przed pierwszą wiadomością jednorazowe potwierdzenie 18+.",
  },
  share: {
    text: "Znasz kogoś, komu spodoba się {{name}}? Udostępnij link i zarabiaj na tym, co wyda.",
  },
  related: {
    similar: "Podobne skille",
    moreFrom: "Więcej od {{name}}",
  },
  faq: {
    title: "Pytania o {{name}}",
    whatQ: "Co robi {{name}}?",
    modelsQ: "Jakich modeli AI używa {{name}}?",
    modelsA:
      "Dostępne wersje ({{count}}): {{list}}. Domyślna wersja działa na {{model}}.",
    modelsAOne: "{{name}} działa na {{model}}.",
    modelsItem: "{{variant}} na {{model}}",
    uncensoredQ: "Czy {{name}} jest bez cenzury?",
    uncensoredYes:
      "Tak. Domyślna wersja działa na {{model}}, modelu bez cenzury, więc {{name}} odpowiada bez odmów. Przed pierwszą wiadomością jednorazowe potwierdzenie 18+.",
    uncensoredSwitch:
      "Domyślna wersja działa na {{model}}, który wciąż może odrzucić drażliwe prośby. Przełącz na {{variant}}, a dostaniesz model bez cenzury i zero odmów.",
    uncensoredOpen:
      "Częściowo. Domyślna wersja działa na {{model}}, otwartym modelu z luźniejszymi zasadami treści niż u wielkich firm. Odmawia rzadziej, ale nie jest w pełni bez cenzury.",
    uncensoredNo:
      "Nie. {{name}} działa na modelach z własnymi filtrami bezpieczeństwa, więc drażliwe prośby może odrzucić. Nie chcesz odmów? Wybierz skill bez cenzury.",
    costQ: "Ile kosztuje {{name}}?",
    costA:
      "{{price}} w domyślnej wersji. Płacisz kredytami za każdą wiadomość, a goście startują z darmowymi kredytami, bez rejestracji.",
    costSubscription:
      "U Ciebie domyślna wersja działa na Twojej subskrypcji {{subscription}}. Wiadomości zużywają jej limit, a kredyty zostają na koncie.",
    costFree:
      "W domyślnej wersji wiadomości są darmowe. Goście zaczynają od razu, bez rejestracji.",
  },
};
