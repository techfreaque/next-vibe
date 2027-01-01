import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Udostępnij jako obraz",
  hint: "Dotknij wiadomości, żeby ją pominąć albo przywrócić. Obraz powstaje na Twoim urządzeniu, nic nie jest wysyłane.",
  preview: "Podgląd obrazu",
  above: "Więcej powyżej",
  below: "Więcej poniżej",
  loading: "Wczytuję…",
  you: "Ty",
  onlyAttachment: "Załącznik",
  quick: {
    answer: "Ta odpowiedź",
    screen: "To, co widzę",
    all: "Wszystkie wczytane ({{count}})",
  },
  none: "Wybierz przynajmniej jedną wiadomość.",
  making: "Tworzę obraz…",
  one: "Gotowe. Wszystko, co wybrane, jest na obrazie.",
  several:
    "Za długie na jeden obraz, więc obrazów będzie {{count}}. Podział wypada między wiadomościami, nigdy w środku. Kopiować można tylko jeden obraz.",
  small:
    "Jedna wiadomość jest dłuższa, niż może być obraz. Jest cała, ale mniejszym drukiem.",
  long: "Gotowe. Komunikatory zmniejszają tak długie obrazy. Wyślij go jako plik, a pozostanie ostry.",
  dark: "Ciemny obraz",
  attachments: "Pokaż załączone zdjęcie",
  referral: "Pokaż Twój link polecający",
  thread: "Pokaż link do tego czatu",
  share: "Udostępnij",
  save: "Zapisz",
  copy: "Kopiuj",
  copied: "Skopiowano",
  retry: "Spróbuj ponownie",
  failed: {
    make: "Nie udało się utworzyć obrazu.",
    copy: "Przeglądarka nie pozwoliła na kopiowanie. Zapisz obraz na urządzeniu.",
    share: "Menu udostępniania się nie otworzyło. Zapisz obraz na urządzeniu.",
  },
};
