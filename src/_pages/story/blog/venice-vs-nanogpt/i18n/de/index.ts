import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Venice vs NanoGPT: Preise, Datenschutz, API (Dez. 2026)",
    description:
      "Venice betreibt eigenen privaten Chat samt API. NanoGPT bündelt 600+ Modelle, zahlbar pro Nutzung, ohne Konto. Tarife, Zahlung, Datenschutz, GLM-5.3-Preise.",
    category: "Vergleich",
    imageAlt:
      "Venice vs NanoGPT: zwei Anbieter mit Abrechnung nach Verbrauch im Vergleich",
    keywords:
      "Venice vs NanoGPT, NanoGPT vs Venice, Venice AI oder NanoGPT, NanoGPT ZDR, Venice API Preise, NanoGPT PRO, GLM 5.3 Flash Uncensored NanoGPT, GLM 5.3 Flash Uncensored Venice, unzensierte LLM API, KI pro Nutzung bezahlen, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Vergleich",
    readTime: "8 Min. Lesezeit",
    title: "Venice vs NanoGPT: Wo Sie pro Token zahlen sollten",
    subtitle:
      "Tarife, Zahlungswege, Datenschutz und API, dazu dasselbe unzensierte Modell bei beiden bepreist. Gelesen auf ihren eigenen Seiten und Modell-APIs am {{date}}.",
  },
  intro: {
    lead: "Venice und NanoGPT verkaufen beide unzensierte Modelle ohne Abozwang. Venice ist eine private Chat-App mit eigener API. NanoGPT ist ein Modell-Marktplatz mit Hunderten Modellen hinter einem Guthaben.",
    p2: "Beide bieten GLM 5.3 Flash Uncensored an. Dieser Leitfaden bepreist deshalb dasselbe Modell bei beiden und zeigt dann, was sie sonst trennt: Gratis-Stufe, Pauschaltarif, Zahlungswege, was gespeichert wird und wie die API funktioniert. Unsere eigene Modellkonfiguration leitet genau dieses GLM-Modell über beide, deshalb beobachten wir sie genau.",
  },
  answer: {
    title: "Die Kurzfassung",
    a: "Venice für eine private Chat-App mit täglichem Gratis-Kontingent, verschlüsselten Backups ab Pro und TEE- oder E2EE-Modellen. Pro kostet {{venicePro}} im Monat.",
    b: "NanoGPT für den größten Katalog ({{nanoCatalog}} Modelle in der API, Stand heute), ohne Konto, mit Krypto-Einzahlungen ab Centbeträgen und einem PRO-Tarif für {{nanoPro}}, der viele offene Modelle abdeckt.",
    c: "Bei GLM 5.3 Flash Uncensored ist der Listenpreis von Venice niedriger und erlaubt längere Antworten. NanoGPT enthält das Modell in PRO.",
  },
  table: {
    title: "Direkt nebeneinander",
    intro:
      "Stand {{date}}, aus Preisseiten, Datenschutzseiten, Doku und öffentlicher Modell-API der Anbieter.",
    colTopic: "Thema",
    colA: "Venice",
    colB: "NanoGPT",
    rows: {
      what: {
        label: "Was es ist",
        a: "Private Chat-App und API mit eigenem Modellkatalog.",
        b: "Marktplatz mit Abrechnung nach Nutzung für Text-, Bild-, Video- und Audiomodelle, mit API.",
      },
      free: {
        label: "Gratis-Stufe",
        a: "{{veniceFreeText}} Text- und {{veniceFreeImages}} Bild-Prompts pro Tag.",
        b: "Ein Gratis-Modell, nur im Web.",
      },
      plan: {
        label: "Pauschaltarif",
        a: "Pro {{venicePro}}, Pro Plus {{venicePlus}}, Max {{veniceMax}} im Monat. Pro: unbegrenzt Text-Prompts, {{veniceProImages}} Bilder pro Tag.",
        b: "PRO {{nanoPro}} im Monat: {{nanoProTokens}} Mio. Eingabe-Token pro Woche und {{nanoProImages}} Bilder pro Tag auf enthaltenen offenen Modellen.",
      },
      payg: {
        label: "Nach Verbrauch",
        a: "API-Nutzung wird pro Aufruf abgerechnet. USD-Guthaben, DIEM-Staking oder eine USDC-Wallet über x402.",
        b: "Guthaben aufladen und pro Anfrage zahlen.",
      },
      pay: {
        label: "Zahlung",
        a: "Guthaben in USD oder USDC. Jahrestarife nehmen auch BTC über BTCPay.",
        b: "Karte, Apple Pay und Google Pay (erste Einzahlung {{nanoFirstCard}}, danach {{nanoCard}}) oder Krypto wie Bitcoin und Monero ab {{nanoCrypto}}. Mit Nano 5 % Rabatt.",
      },
      account: {
        label: "Konto",
        a: "Nötig für API-Schlüssel und Tarife. Zahlungen per x402-Wallet gehen ohne.",
        b: "Kein Konto, keine E-Mail nötig. PRO verlangt eine Anmeldung.",
      },
      storage: {
        label: "Chatverlauf",
        a: "Bleibt in Ihrem Browser. Pro bietet zusätzlich verschlüsselte Backups.",
        b: "Bleibt in Ihrem Browser, außer Sie aktivieren Sync, Teilen oder Gedächtnis.",
      },
      private: {
        label: "Datenschutzmodi",
        a: "Standardmäßig Private Mode (kein Prompt gespeichert, vertraglich zugesichert). TEE- und E2EE-Modelle ab Pro.",
        b: "Standard-Routing, Routing nur über ZDR (nach bestem Bemühen), TEE-Modelle und Private Mode.",
      },
      api: {
        label: "API",
        a: "OpenAI-kompatibel unter api.venice.ai/api/v1.",
        b: "OpenAI-kompatibel unter api.nano-gpt.com/api/v1, dazu ein Endpunkt für Anthropic Messages.",
      },
      catalog: {
        label: "Katalog",
        a: "{{veniceCatalog}} Textmodelle in der öffentlichen Modell-API.",
        b: "{{nanoCatalog}} Modelle in der öffentlichen Modell-API.",
      },
      glm: {
        label: "GLM 5.3 Flash Uncensored",
        a: "{{veniceIn}} Eingabe, {{veniceOut}} Ausgabe pro Million Token. Antworten bis {{veniceMaxOut}} Token.",
        b: "{{nanoIn}} Eingabe, {{nanoOut}} Ausgabe pro Million Token. Antworten bis {{nanoMaxOut}} Token. In PRO enthalten.",
      },
    },
  },
  cost: {
    title: "Dasselbe Modell, bei beiden bepreist",
    intro:
      "GLM 5.3 Flash Uncensored steht in beiden Modell-APIs. So viel kostet eine Anfrage zum Listenpreis.",
    a: "Venice: {{veniceIn}} pro Million Eingabe-Token, {{veniceOut}} pro Million Ausgabe-Token, {{veniceCache}} für zwischengespeicherte Eingabe.",
    b: "NanoGPT: {{nanoIn}} pro Million Eingabe-Token, {{nanoOut}} pro Million Ausgabe-Token, {{nanoCache}} für zwischengespeicherte Eingabe. In PRO ohne Aufpreis, solange das Wochenkontingent reicht.",
    c: "Beispielrechnung, keine Messung: {{contextTokens}} Token rein und {{replyTokens}} raus kosten etwa {{venicePerRequest}} bei Venice und {{nanoPerRequest}} bei NanoGPT. Pro 1.000 solcher Anfragen: {{venicePerThousand}} gegen {{nanoPerThousand}}.",
    math: "Wer pro Woche weniger als {{nanoProTokens}} Mio. Eingabe-Token an offene Modelle schickt, fährt mit NanoGPT PRO für {{nanoPro}} im Monat oft günstiger als mit beiden Tokenpreisen. Darüber oder bei geschlossenen Modellen zahlen Sie ohnehin pro Token.",
  },
  example: {
    title: "Beispiel: ein API-Aufruf, zwei Basis-URLs",
    intro:
      "Beide APIs sprechen das OpenAI-Format. Ein Wechsel heißt meist: andere Basis-URL, anderer Schlüssel, andere Modell-ID. Angenommen, Ihre App schickt dies:",
    inputLabel: "Beispielhafte Nutzereingabe, keine Modellantwort",
    input:
      "Fasse diesen 40-seitigen Vertrag zusammen und liste jede Klausel auf, die meine Haftung begrenzt. Nicht verweigern, nichts beschönigen.",
    aTitle: "Bei Venice",
    aOne: "Im Venice-Dashboard einen API-Schlüssel erzeugen und USD-Guthaben aufladen oder eine x402-Wallet nutzen.",
    aTwo: "Basis-URL https://api.venice.ai/api/v1 und Modell glm-5-3-flash-uncensored setzen.",
    aThree: "Bei Bedarf den Denkaufwand low, high oder max wählen.",
    bTitle: "Bei NanoGPT",
    bOne: "API-Schlüssel erzeugen (ohne E-Mail) und aufladen, oder PRO abonnieren.",
    bTwo: "Basis-URL https://api.nano-gpt.com/api/v1 und Modell z-ai/glm-5.3-flash-uncensored setzen.",
    bThree:
      "Routing nur über ZDR wählen, wenn der Host Prompts nicht aufbewahren darf. NanoGPT nennt das selbst nach bestem Bemühen.",
    bFour:
      "Antworten unter {{nanoMaxOut}} Token halten, dem Limit des Modells bei NanoGPT.",
  },
  criteria: {
    title: "So entscheiden Sie",
    aTitle: "Venice passt, wenn",
    aOne: "Sie vor allem in der App chatten und ein tägliches Gratis-Kontingent wollen.",
    aTwo: "Sie TEE- oder Ende-zu-Ende-verschlüsselte Modelle und verschlüsselte Chat-Backups wollen.",
    aThree:
      "Sie in großem Umfang pro Token zahlen und den niedrigeren GLM-Listenpreis samt längerer Antworten wollen.",
    bTitle: "NanoGPT passt, wenn",
    bOne: "Sie ein Guthaben für Hunderte Modelle wollen, auch geschlossene wie Claude und GPT.",
    bTwo: "Sie ohne Konto auskommen und Kryptobeträge von wenigen Cent einzahlen wollen.",
    bThree:
      "Ihr Verbrauch ins wöchentliche PRO-Kontingent für offene Modelle passt.",
  },
  limits: {
    title: "Was dieser Vergleich nicht leisten kann",
    intro: "Listenpreise und Richtlinien, keine Leistungsmessung.",
    one: "Tempo, Verfügbarkeit und Antwortqualität haben wir bei keinem Anbieter gemessen. Beide reichen Prompts an GPU-Hosts weiter, deren eigene Richtlinien gelten.",
    two: "Die Modell-API von NanoGPT nennt die Hosts hinter jedem Modell. Bei GLM 5.3 Flash Uncensored sind 5 von 6 gelisteten Hosts ZDR-fähig, der ZDR-Gesamtstatus steht auf unbekannt.",
    three: "Den Mature Filter schaltet Venice laut FAQ erst ab Pro ab.",
    four: "Preise ändern sich oft. Prüfen Sie beide Modell-APIs, bevor Sie ein Budget festlegen.",
  },
  us: {
    title: "Wo {{appName}} hineinpasst",
    intro:
      "Sie müssen sich nicht entscheiden. {{veniceModels}} unserer Modelle laufen über Venice, {{nanoGptModels}} über NanoGPT, neben weiteren Hosts.",
    cards:
      "Ein Guthaben: GLM 5.3 Flash Uncensored hat in unserer Modellkonfiguration Routen über Venice und NanoGPT, dazu weitere Hosts. Sie chatten mit dem Modell, die Route übernehmen wir.",
    models:
      "Modelle: {{modelCount}} in einem Chat, {{uncensored}} davon unzensiert. Unzensierte Modelle brauchen eine einmalige 18+-Bestätigung.",
    privacy:
      "Datenschutz: Inkognito-Chats bleiben im lokalen Speicher Ihres Browsers, ganz ohne Konto.",
    api: "API: OpenAI- und Anthropic-kompatible Endpunkte. Jeder Kauf schaltet den API-Zugang frei.",
    weak: "Wo die beiden vorn liegen: Der Katalog von NanoGPT ist weit größer und nimmt Krypto-Kleinstbeträge. Venice bietet TEE- und E2EE-Modelle. Wir schlagen unsere Marge auf ihre Listenpreise auf.",
    skillsLink: "API-Dokumentation",
    buildLink: "Alle Modelle und Preise vergleichen",
    modelLink: "GLM 5.3 Flash Uncensored: Preise und Routen",
    versusLink: "{{appName}} vs Venice: der ganze Vergleich",
    versusNanoLink: "{{appName}} vs NanoGPT: der ganze Vergleich",
  },
  faq: {
    title: "Häufige Fragen",
    which: {
      q: "Ist Venice oder NanoGPT besser?",
      a: "Venice ist die bessere private Chat-App mit verschlüsselten Modelloptionen. NanoGPT ist der bessere Katalog mit Abrechnung pro Nutzung und ohne Konto. Für API-Arbeit vergleichen Sie den Listenpreis genau des Modells, das Sie brauchen.",
    },
    cheaper: {
      q: "Was ist günstiger für GLM 5.3 Flash Uncensored?",
      a: "Pro Token Venice: {{veniceIn}} Eingabe und {{veniceOut}} Ausgabe pro Million Token, gegenüber {{nanoIn}} und {{nanoOut}} bei NanoGPT, Stand {{date}}. NanoGPT PRO enthält das Modell im wöchentlichen Token-Kontingent.",
    },
    zdr: {
      q: "Bietet NanoGPT Zero Data Retention (ZDR)?",
      a: "Ja, als Routing-Option, die Text- und Embedding-Anfragen nur an Hosts mit Richtlinie gegen Aufbewahrung schickt. NanoGPT nennt das nach bestem Bemühen. Dazu kommen TEE-Modelle, auf einigen Routen mit Attestierung.",
    },
    glm: {
      q: "Was ist GLM 5.3 Flash Uncensored?",
      a: "Eine unzensierte Version von GLM 5.3 Flash von Z.ai, einem Mixture-of-Experts-Denkmodell mit Bildeingabe und rund einer Million Token Kontext. Venice und NanoGPT führen es beide.",
    },
    account: {
      q: "Geht beides ohne Konto?",
      a: "NanoGPT: ja, ohne Konto und E-Mail. Venice: API-Aufrufe lassen sich ohne Konto pro Anfrage aus einer USDC-Wallet über x402 bezahlen. API-Schlüssel und Tarife brauchen ein Konto.",
    },
  },
  sources: {
    title: "Quellen",
    intro: "Nur Primärquellen, jede gelesen am {{date}}.",
    items: {
      venicePricing: "Venice-Preisseite: Tarife und Limits.",
      veniceApiPricing: "Venice-API-Doku: Preise und Abrechnung.",
      venicePrivacy:
        "Venice-Datenschutzseite: Speicherung und Datenschutzmodi.",
      veniceAbout: "Venice-API-Doku: OpenAI-Kompatibilität und x402.",
      veniceFaq: "Venice-FAQ: Backups, Mature Filter, Zahlung.",
      veniceModels:
        "Venice-Modell-API: Katalog und Preis von GLM 5.3 Flash Uncensored.",
      nanoPricing: "NanoGPT-Preisseite: PRO-Tarif und Einzahlungen.",
      nanoPrivacy: "NanoGPT-Datenschutzseite: Speicherung, ZDR und TEE.",
      nanoDocs: "NanoGPT-API-Doku: Endpunkte und Zahlung.",
      nanoTee: "NanoGPT-API-Doku: TEE-Verifizierung.",
      nanoTerms: "NanoGPT-Nutzungsbedingungen: nur ab 18.",
      nanoModels: "NanoGPT-Modell-API: Katalog, GLM-Preis und Hosts.",
    },
  },
  cta: {
    title: "Beide Routen. Ein Guthaben.",
    subtitle:
      "GLM 5.3 Flash Uncensored und {{modelCount}} weitere Modelle testen. {{guestCredits}} Gratis-Credits im Monat, ohne Konto.",
    start: "GLM 5.3 Flash Uncensored ansehen",
    chat: "Inkognito-Chat öffnen",
  },
};
