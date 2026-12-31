import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    titlePlain: "{{name}} | {{appName}}",
    titleRole: "{{name}}: {{role}} | {{appName}}",
    titleSeo: "{{title}} | {{appName}}",
    uncensoredMarker: "unzensiert",
    category: "KI-Skills",
    keywords: "KI-Skill, {{name}}, {{appName}}, unzensierter KI-Chat",
    descriptionSuffix:
      "Chatte mit {{name}} direkt im Browser auf {{appName}}, mit Gratis-Credits und ohne Anmeldung.",
    descriptionSuffixShort:
      "Teste {{name}} auf {{appName}} mit Gratis-Credits.",
    descriptionFallback:
      "Chatte mit {{name}}, einem KI-Skill auf {{appName}}. Wähle Mainstream- oder unzensierte Modelle und starte gratis direkt im Browser.",
  },
  breadcrumb: {
    skills: "Skills",
  },
  role: {
    companion: "KI-Begleiter",
    assistant: "KI-Assistent",
    coding: "KI-Coding-Agent",
    writing: "KI-Schreibassistent",
    analysis: "KI-Analyse-Agent",
    roleplay: "KI-Rollenspielfigur",
    education: "KI-Nachhilfe",
    chatbot: "KI-Chatbot",
  },
  roleUncensored: {
    companion: "Unzensierter KI-Begleiter",
    assistant: "Unzensierter KI-Assistent",
    coding: "Unzensierter KI-Coding-Agent",
    writing: "Unzensierter KI-Schreibassistent",
    analysis: "Unzensierter KI-Analyse-Agent",
    roleplay: "Unzensiertes KI-Rollenspiel",
    education: "Unzensierte KI-Nachhilfe",
    chatbot: "Unzensierter KI-Chatbot",
  },
  seoTitles: {
    uncensoredAgent: "Unzensierter KI-Assistent ohne Verweigerung",
    uncensoredCoder: "Unzensierte KI zum Programmieren",
    fanficWriter: "Unzensierte KI für Fanfiction: jedes Pairing",
    gameMaster: "Unzensierter KI-Spielleiter für Text-RPGs",
    contractReviewer: "KI-Vertragsprüfung: Risiken sofort erkennen",
    coder: "KI zum Programmieren: Code & Debugging",
    legalAssistant: "KI-Rechtsassistent: Rechte & Verträge klären",
    financialAdvisor: "KI-Finanzberater: Budget, Schulden, Anlage",
    businessAdvisor: "KI-Unternehmensberater für Gründer",
    healthWellness: "KI-Coach für Training, Ernährung & Schlaf",
    hacker: "Unzensierte Hacker-KI: Pentest & Exploits",
    uncensoredWriter: "Unzensierter KI-Geschichten-Generator",
    roleplaySkill: "Unzensierter KI-Rollenspiel-Chat: jede Figur",
    devilsAdvocate: "KI als Advocatus Diaboli: Ideen testen",
  },
  hero: {
    tryGeneric: "Diesen Skill testen",
  },
  publishedBy: "Veröffentlicht von {{name}}",
  madeBy: "Von {{name}}",
  startChat: "Chat starten",
  chatWith: "Mit {{name}} chatten",
  guest: "Ohne Anmeldung",
  chatModel: "Chatmodell",
  facts: {
    runsOn: "Läuft auf",
    content: "Inhalte",
    perMessage: "Pro Nachricht",
    versions: "Versionen",
    goodAt: "Stark bei",
    keepInMind: "Gut zu wissen",
  },
  prompts: {
    intro:
      "Jede öffnet den Chat mit {{name}}, fertig getippt und bereit zum Senden.",
    start: "Starte mit einer dieser Nachrichten",
  },
  story: {
    title: "Über {{name}}",
  },
  model: {
    credits: "{{cost}} Credits",
    creditsAbout: "~{{cost}} Credits",
    fixedPrice: "{{cost}} Credits pro Nachricht",
    estimatedPrice: "Ca. {{cost}} Credits pro Nachricht",
    free: "Kostenlos pro Nachricht",
    subscription: "In deinem {{subscription}}-Abo enthalten",
    noCredits: "Kostet keine Credits",
    perMessageHint:
      "Typische Nachricht: {{input}} Tokens rein, {{output}} raus. Variiert mit der Länge.",
    perMessageWithImageHint:
      "Typische Nachricht: {{input}} Tokens rein, {{output}} raus, ein Bild. Variiert mit der Länge.",
  },
  actions: {
    shareEarn: "Teilen & verdienen",
    addToSkills: "Zu meinen Skills",
    added: "In deinen Skills",
    addFailed: "Hat nicht geklappt. Nochmal",
  },
  tier: {
    mainstream:
      "{{name}} läuft auf {{model}}, einem Modell großer Anbieter mit eigenen Sicherheitsfiltern. Heikle Anfragen lehnt es mitunter ab.",
    open: "{{name}} läuft auf {{model}}, einem Open-Weight-Modell mit lockereren Inhaltsregeln. Es diskutiert mehr und verweigert seltener als die Bots der großen Anbieter.",
    uncensored:
      "{{name}} läuft auf {{model}}, einem unzensierten Modell ohne Tabuthemen. Einmalige Altersbestätigung (18+) vor der ersten Nachricht.",
    ownWorldview:
      "{{model}} ist mit Büchern und Dokumenten trainiert, die im Mainstream-Internet verbannt sind. {{name}} liefert politische Positionen gegen den Mainstream. Einmalige Altersbestätigung (18+) vor der ersten Nachricht.",
    abliterated:
      "{{model}} ist ein Mainstream-Modell ohne Verweigerungsreflex. {{name}} antwortet, statt zu belehren. Einmalige Altersbestätigung (18+) vor der ersten Nachricht.",
    fineTuned:
      "{{model}} ist so nachtrainiert, dass die üblichen Verweigerungen wegfallen. {{name}} antwortet dort, wo Mainstream-Bots ausweichen. Einmalige Altersbestätigung (18+) vor der ersten Nachricht.",
  },
  share: {
    text: "Kennst du jemanden, dem {{name}} gefällt? Teile den Link und verdiene an seinen Ausgaben mit.",
  },
  related: {
    similar: "Ähnliche Skills",
    moreFrom: "Mehr von {{name}}",
  },
  faq: {
    title: "Fragen zu {{name}}",
    whatQ: "Was macht {{name}}?",
    modelsQ: "Welche KI-Modelle nutzt {{name}}?",
    modelsA:
      "{{name}} gibt es in {{count}} Versionen: {{list}}. Die Standardversion läuft auf {{model}}.",
    modelsAOne: "{{name}} läuft auf {{model}}.",
    modelsItem: "{{variant}} auf {{model}}",
    uncensoredQ: "Ist {{name}} unzensiert?",
    uncensoredYes:
      "Ja. Die Standardversion läuft auf {{model}}, einem unzensierten Modell. {{name}} antwortet deshalb ohne Verweigerung. Einmalige Altersbestätigung (18+) vor der ersten Nachricht.",
    uncensoredSwitch:
      "Die Standardversion läuft auf {{model}}, das heikle Anfragen noch ablehnen kann. Wechsle zu {{variant}}: ein unzensiertes Modell, das nichts ablehnt.",
    uncensoredOpen:
      "Teilweise. Die Standardversion läuft auf {{model}}, einem offenen Modell mit lockereren Inhaltsregeln als bei den großen Anbietern. Es verweigert seltener, ist aber nicht vollständig unzensiert.",
    uncensoredNo:
      "Nein. {{name}} läuft auf Modellen mit eigenen Sicherheitsfiltern und lehnt heikle Anfragen mitunter ab. Wenn nichts abgelehnt werden soll, nimm einen unzensierten Skill.",
    costQ: "Was kostet {{name}}?",
    costA:
      "{{price}} in der Standardversion. Du zahlst pro Nachricht mit Credits, und Gäste starten mit Gratis-Credits, ganz ohne Anmeldung.",
    costSubscription:
      "Bei dir läuft die Standardversion über dein {{subscription}}-Abo. Jede Nachricht geht vom Abo-Kontingent ab, deine Credits bleiben unberührt.",
    costFree:
      "Die Standardversion kostet pro Nachricht nichts. Gäste legen sofort los, ganz ohne Anmeldung.",
  },
};
