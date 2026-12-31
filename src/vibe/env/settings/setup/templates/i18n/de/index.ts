import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  step: {
    title: "Was willst du betreiben?",
    body: "Nimm, was am besten passt, gern auch mehreres. Im nächsten Schritt kannst du alles ändern.",
    search:
      "Sag es mit deinen Worten, zum Beispiel: Bäckerei mit zwei Filialen",
    noMatch: "Dazu passt nichts. Hier ist alles:",
    firstDayLabel: "Am ersten Tag:",
    picked: "Schaltet ein: {{names}}",
    pickedNothing: "Schaltet nichts ein. Du wählst im nächsten Schritt.",
    needs: "{{name}} kommt dazu, weil {{by}} es braucht.",
    continueLabel: "Weiter",
    self: "Module selbst auswählen",
  },
  privateAi: {
    name: "Eigene KI",
    sentence: "Dein Team bekommt einen eigenen KI-Chat, auf deinem Server.",
    firstDay: "Fragen zu deinen eigenen Dateien stellen.",
    words:
      "chat, chatgpt, assistent, team, wissen, dateien, privat, firmen-ki, ki",
  },
  freelancer: {
    name: "Selbstständig",
    sentence: "Du arbeitest für Kunden und machst den Papierkram selbst.",
    firstDay: "Deine erste Rechnung schreiben.",
    words:
      "freiberufler, freelancer, selbstständig, selbständig, rechnung, rechnungen, kunden, designer, fotograf, texter, coach, übersetzer",
  },
  shop: {
    name: "Laden oder Café",
    sentence: "Du verkaufst über die Theke.",
    firstDay: "Einen Artikel anlegen, die Kasse öffnen, verkaufen.",
    words:
      "laden, geschäft, bäckerei, café, cafe, restaurant, gaststätte, bar, kiosk, kasse, theke, lager, friseur, filiale, filialen",
  },
  wholeCompany: {
    name: "Ganze Firma",
    sentence:
      "Verkauf, Einkauf, Lager, Projekte, Personal und Buchhaltung an einem Ort.",
    firstDay: "Eine Rechnung schreiben und in der Buchhaltung wiederfinden.",
    words:
      "firma, betrieb, unternehmen, erp, alles, buchhaltung, personal, mitarbeiter, lager, gmbh",
  },
  developer: {
    name: "Entwickler",
    sentence: "Du baust deine eigene App. Nur die KI ist an.",
    firstDay: "Ein Werkzeug bauen lassen: Es wird Seite, Befehl und API.",
    words:
      "entwickler, entwickeln, code, programmieren, app, api, software, bauen, framework",
  },
  empty: {
    name: "Leer",
    sentence: "Du weißt, was du willst. Alles ist aus.",
    firstDay: "Das erste Modul einschalten.",
    words: "leer, nichts, eigenes, minimal, selbst",
  },
};
