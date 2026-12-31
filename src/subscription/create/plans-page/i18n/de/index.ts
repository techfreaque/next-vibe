import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Wie viel brauchst du?",
  subtitle:
    "Jedes Abo enthält alle {{count}} Chat-Modelle, dazu Bilder, Videos und Musik. Nur die Menge ist anders.",
  creditsMonthly: "{{credits}} Credits im Monat",
  forWhom: {
    starter: "Für ein paar Chats in der Woche",
    plus: "Für jeden Tag",
    pro: "Für lange Chats, Bilder und Videos jeden Tag",
    ultra: "Für den ganzen Arbeitstag",
  },
  usageHint:
    "Du hast in den letzten 30 Tagen {{count}} Credits verbraucht. Dafür reicht {{plan}}.",
  perMonth: "im Monat",
  perYear: "im Jahr",
  perMonthPrice: "{{price}} im Monat",
  paysNow: "Zurzeit zahlst du {{price}}",
  yearly: "Jährlich: {{price}} statt {{regular}}",
  buyMonth: "{{plan}} für {{price}} im Monat",
  buyYear: "{{plan}} für {{price}} im Jahr",
  opening: "Zahlungsseite wird geöffnet",
  next: "Weiter geht es auf der Zahlungsseite von Whop. Visa, Mastercard und mehr.",
  nextGuest:
    "Weiter: Gratis-Konto anlegen, dann zur Zahlungsseite von Whop. Deine Auswahl bleibt.",
  renewsMonth:
    "Verlängert sich monatlich, bis du kündigst. Unter 18 nur mit Zustimmung deiner Eltern oder gesetzlichen Vertreter.",
  renewsYear:
    "Verlängert sich jährlich, bis du kündigst. Unter 18 nur mit Zustimmung deiner Eltern oder gesetzlichen Vertreter.",
  crypto: "Mit Krypto zahlen",
  upi: "Mit UPI oder Krypto zahlen",
  login: "Anmelden",
  startFree: "Gratis starten mit {{credits}} Credits",
  upgradeMonth: "Zu {{plan}} für {{price}} im Monat",
  upgradeYear: "Zu {{plan}} für {{price}} im Jahr",
  switchOn: "Am {{date}} zu {{plan}} wechseln",
  switchYear: "{{plan}} jährlich zahlen: {{price}}",
  switchMonth: "{{plan}} monatlich zahlen: {{price}}",
  afterPaidOnce: "Wechseln kannst du, sobald die Laufzeit endet.",
  yourPlan: "Dein Abo",
  yourPlanUntil: "Dein Abo bis {{date}}",
  startsOn: "Ab {{date}}",
  packNote: "Zusätzlich zu deinem Abo. Sie verfallen nie.",
  packBuy: "{{credits}} Credits für {{price}} kaufen",
  packBuyShort: "Für {{price}} kaufen",
  tryAgain: "Nochmal versuchen",
  cryptoFrom: "Mit Krypto geht es ab {{credits}} Credits.",
  method: "Wie möchtest du zahlen?",
  cryptoPacks: "{{credits}} Credits für {{price}} mit Krypto zahlen",
  cryptoPlan: "Mit Krypto zahlen: {{plan}} für {{price}}",
  cryptoPlanMin:
    "Krypto-Zahlungen gehen ab {{price}}. Nimm ein größeres Abo oder zahl für ein Jahr.",
  changeNeedsCard:
    "Ein Abo-Wechsel geht nur per Karte. Credit-Pakete kannst du auch mit Krypto kaufen.",
  member: {
    endsOn: "{{plan}} endet am {{date}}",
    keep: "{{plan}} behalten",
    cantKeep:
      "Diese Kündigung lässt sich nicht zurücknehmen. Sobald {{plan}} beendet ist, kannst du es unter Abos wieder holen.",
    cantKeepHere:
      "Das lässt sich nicht zurücknehmen. Sobald {{plan}} beendet ist, kannst du es hier wieder holen.",
    keepNote:
      "Behältst du es, zahlst du heute nichts. Dann verlängert es sich am {{date}}.",
    keepNotePrice:
      "Behältst du es, zahlst du heute nichts und am {{date}} wieder {{price}}.",
    kept: "{{plan}} läuft weiter und verlängert sich am {{date}}.",
    keepFailed:
      "Das hat nicht geklappt. {{plan}} endet weiterhin am genannten Tag. Versuch es noch einmal.",
    endedOn: "{{plan}} ist am {{date}} abgelaufen",
    endedNote:
      "Übrige Abo-Credits sind damit verfallen. Credits aus Paketen und deine Gratis-Credits kannst du weiter nutzen.",
    again: "{{plan}} wieder holen",
    failed: "Letzte Zahlung fehlgeschlagen",
    cancelTitle: "{{plan}} kündigen?",
    cancelBody:
      "{{plan}} und die Credits daraus hast du noch bis {{date}}. Danach wird nichts mehr abgebucht.",
  },
  faq: {
    title: "Bevor du zahlst",
    unusedQ: "Was passiert mit Credits, die übrig bleiben?",
    unusedA:
      "Abo-Credits enden mit dem bezahlten Monat. Paket-Credits verfallen nie.",
    runOutQ: "Und wenn es nicht reicht?",
    runOutA:
      "Kauf {{packCredits}} Credits für {{packPrice}} dazu, so oft du willst. Dafür brauchst du ein laufendes Abo.",
    cancelQ: "Wie kündige ich?",
    cancelA:
      "Im Tab Übersicht auf „Abo kündigen“ tippen und bestätigen. Das Abo läuft, bis der bezahlte Monat oder das bezahlte Jahr endet.",
    addsQ: "Was kann ein Abo, was das Gratis-Konto nicht kann?",
    addsA:
      "Mehr Credits, die nur dir gehören. Gratis-Nutzer teilen sich einen Topf, und der ist irgendwann leer. Dazu API-Schlüssel für eigene Apps und Pakete, die nie verfallen. Die Modelle sind dieselben.",
    chatsQ: "Wer bekommt meine Chats?",
    chatsA:
      "Der Anbieter des Modells, das du wählst, bekommt, was er für die Antwort braucht. Dort gelten seine Bedingungen. Deine Mailadresse und Konto-ID gehen nicht mit. Wir trainieren keine KI mit deinen Chats und verkaufen sie nicht.",
    payCryptoA:
      "Mit Krypto über NOWPayments. Für dein Konto ist die Kartenzahlung gesperrt.",
    freeQ: "Was bleibt gratis?",
    freeA:
      "{{freeCreditsSignedIn}} Credits im Monat mit Konto, {{freeCreditsMax}} mit Newsletter.",
  },
  links: {
    prices: "Preis jedes Modells",
  },
};
