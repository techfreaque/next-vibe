import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  unit: {
    answer: "Kredyty za odpowiedź",
    picture: "Kredyty za obraz",
    clip: "Kredyty za utwór",
    video: "Kredyty za film",
    voice: "Kredyty za czytanie na głos",
    sound: "Kredyty za spisanie nagrania",
  },
  example: {
    chat: "Twoja następna wiadomość tutaj",
    short: "Krótkie pytanie",
    long: "Odpowiedź w długim czacie",
    tools: "Zadanie z wyszukiwaniem lub plikami",
    fixed: "Każda odpowiedź, krótka czy długa",
    fixedTools: "Odpowiedź z jednym wyszukiwaniem",
    picture: "Jeden obraz",
    pictures: "Dziesięć obrazów",
    clip: "Jeden utwór",
    clips: "Pięć utworów",
    seconds: "{{count}} s filmu",
    message: "Krótka wiadomość",
    minuteSpeech: "Minuta mowy",
    minuteSound: "Minuta nagrania",
    minutesSound: "Dziesięć minut nagrania",
  },
  note: {
    answerCached:
      "Długie czaty kosztują więcej, bo model przed każdą odpowiedzią czyta wszystko od nowa. To, co już czytał, kosztuje o {{percent}} mniej.",
    answer:
      "Długie czaty kosztują więcej, bo model przed każdą odpowiedzią czyta wszystko od nowa.",
    fixed:
      "Długość nie ma znaczenia. Każde wyszukiwanie lub plik to kolejny krok i kosztuje drugie tyle.",
    picture: "Płacisz za obraz. Długość tekstu nie ma znaczenia.",
    clip: "Płacisz za utwór. Długość tekstu nie ma znaczenia.",
    video: "Płacisz za sekundę. Wyższa rozdzielczość może kosztować więcej.",
    voice: "Płacisz za każdy przeczytany znak.",
    sound: "Płacisz za sekundę nagrania.",
    soundVaries:
      "Ostateczna cena może się trochę różnić: liczymy tyle, ile poda dostawca.",
    free: "Ten model jest darmowy. Nie zużywa kredytów.",
    unknown: "Nie znamy ceny tego modelu.",
  },
  rates: {
    title: "Za 1 milion tokenów (750 000 słów)",
    reads: "Czytanie",
    cached: "Ponowne czytanie",
    stores: "Zapis do ponownego czytania",
    writes: "Pisanie",
    draws: "Rysowanie",
    characters: "1000 znaków",
  },
  unknown: "Cena nieznana",
};
