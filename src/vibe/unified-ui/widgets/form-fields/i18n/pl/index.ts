import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  month: "Miesiąc",
  year: "Rok",
  numberFormat: "Wpisz liczbę w takim formacie: {{example}}.",
  choosePercent: "Jaki procent masz na myśli?",
  percentEntry: "Wpisz 19, aby podać 19%.",
  jsonSyntax: "Wpisz poprawny JSON.",
  companyCurrency: "Waluta firmy",
  ibanWrong:
    "W tym numerze IBAN jest literówka. Przepisz go z wyciągu lub faktury, na przykład {{example}}.",
  emailWrong: "Adres e-mail wygląda tak: {{example}}.",
  phoneNoNumber: "Numer telefonu składa się z cyfr, na przykład {{example}}.",
  phoneOdd: "Sprawdź numer. Numer telefonu wygląda tak: {{example}}.",
  postcodeOdd:
    "Kody pocztowe ({{country}}) wyglądają tak: {{example}}. Sprawdź, zapisać i tak możesz.",
  vatWrong: "To nie jest numer VAT UE. Wygląda tak: {{example}}.",
  vatOdd: "Numery VAT ({{country}}) wyglądają tak: {{example}}. Sprawdź numer.",
  vatNoPrefix:
    "Numer VAT UE zaczyna się od liter kraju, na przykład {{example}}. Zwykły numer podatkowy to coś innego.",
  taxIdName: "Numer podatkowy (Tax ID)",
  taxIdHelp: "Tak jak w dokumentach, na przykład EIN.",
  secondTaxIdHelp: "Drugi numer podatkowy, jeśli istnieje.",
  zipCode: "Kod pocztowy (ZIP)",
  stateName: "Stan",
};
