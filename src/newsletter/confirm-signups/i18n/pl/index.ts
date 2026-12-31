import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Potwierdź newsletter z rejestracji",
  description:
    "Potwierdza newsletter osobom, które zaznaczyły go przy rejestracji i potwierdziły adres, ale nigdy nie kliknęły linku z maila. Niczego nie wysyła.",
  failed:
    "Przebieg przerwał błąd. Uruchom go ponownie: to, co gotowe, zostaje.",
  otherRun: "Inny przebieg jeszcze trwa. Poczekaj, aż się skończy.",
  complete: "Gotowe.",
  dryRun: "Tylko podgląd",
  dryRunHelp: "Liczy osoby i niczego nie zmienia.",
  undoRun: "Cofnij przebieg",
  undoRunHelp:
    "Wklej nazwę przebiegu, aby jego osoby znów były niepotwierdzone.",
  limit: "Najwyżej",
  limitHelp: "Tyle osób potwierdzi ten przebieg.",
  run: "Przebieg",
  found: "Znalezione osoby",
  changed: "Zmienione osoby",
  heldWave: "Pominięte: automatyczne rejestracje",
  heldBanned: "Pominięte: zablokowane konta",
  heldSuppressed: "Pominięte: wypisani, skargi lub blokady",
  heldUndeliverable: "Pominięte: adres niedostarczalny",
  heldOtherAddress: "Pominięte: inny adres niż w koncie",
};
