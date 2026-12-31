import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  step: {
    title: "Co chcesz prowadzić?",
    body: "Wybierz to, co pasuje najlepiej, może być kilka naraz. W następnym kroku zmienisz wszystko.",
    search: "Napisz po swojemu, na przykład: piekarnia z dwoma sklepami",
    noMatch: "Nic nie pasuje. Oto wszystko:",
    firstDayLabel: "Pierwszego dnia:",
    picked: "Włącza: {{names}}",
    pickedNothing: "Nie włącza niczego. Wybierzesz w następnym kroku.",
    needs: "{{name}} dochodzi, bo wymaga tego {{by}}.",
    continueLabel: "Dalej",
    self: "Sam wybiorę moduły",
  },
  privateAi: {
    name: "Własne AI",
    sentence: "Twój zespół ma własny czat AI, na twoim serwerze.",
    firstDay: "Zapytaj o własne pliki.",
    words: "czat, chatgpt, asystent, zespół, pliki, prywatne, ai",
  },
  freelancer: {
    name: "Freelancer",
    sentence: "Pracujesz dla klientów i sam ogarniasz papiery.",
    firstDay: "Wystaw pierwszą fakturę.",
    words:
      "freelancer, działalność, faktura, faktury, klienci, grafik, fotograf, copywriter, coach, tłumacz",
  },
  shop: {
    name: "Sklep lub kawiarnia",
    sentence: "Sprzedajesz przy ladzie.",
    firstDay: "Dodaj produkt, otwórz kasę, sprzedaj go.",
    words:
      "sklep, piekarnia, kawiarnia, restauracja, bar, kiosk, kasa, lada, magazyn, fryzjer",
  },
  wholeCompany: {
    name: "Cała firma",
    sentence:
      "Sprzedaż, zakupy, magazyn, projekty, ludzie i księgowość w jednym miejscu.",
    firstDay: "Wystaw fakturę i znajdź ją w księgach.",
    words:
      "firma, przedsiębiorstwo, erp, wszystko, księgowość, pracownicy, kadry, magazyn",
  },
  developer: {
    name: "Programista",
    sentence: "Budujesz własną aplikację. Włączone jest tylko AI.",
    firstDay: "Zleć zbudowanie narzędzia: będzie stroną, komendą i API.",
    words:
      "programista, kod, programowanie, aplikacja, api, oprogramowanie, framework",
  },
  empty: {
    name: "Pusta",
    sentence: "Wiesz, czego chcesz. Wszystko jest wyłączone.",
    firstDay: "Włącz pierwszy moduł.",
    words: "pusta, nic, własne, minimum, zero",
  },
};
