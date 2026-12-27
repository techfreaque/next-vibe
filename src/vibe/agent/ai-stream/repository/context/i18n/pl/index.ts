import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  switchModel:
    "Twoja wiadomość razem z miejscem na odpowiedź potrzebuje około {{needed}} tokenów. {{model}} czyta najwyżej {{window}}, więc jej nie wysłaliśmy i nic nie pobraliśmy. {{models}} przeczyta ją w całości: zmień model i wyślij ją ponownie albo skróć wiadomość.",
  splitText:
    "Ta wiadomość ma około {{needed}} tokenów. Największy dostępny dla Ciebie model czyta {{maxWindow}}, więc jej nie wysłaliśmy i nic nie pobraliśmy. Podziel tekst na mniejsze części i wysyłaj je po kolei.",
  removeAttachment:
    "Wiadomość z załącznikami ma razem około {{needed}} tokenów. Największy dostępny dla Ciebie model czyta {{maxWindow}}, więc nic nie wysłaliśmy i nic nie pobraliśmy. Usuń załącznik albo wyślij tylko potrzebny fragment.",
  switchModelFile:
    "Sam plik {{file}} to około {{fileTokens}} tokenów ({{fileChars}} znaków). {{model}} czyta najwyżej {{window}}, więc nie wysłaliśmy wiadomości i nic nie pobraliśmy. {{models}} przeczyta całość: zmień model i wyślij jeszcze raz albo dołącz tylko potrzebny fragment.",
  removeAttachmentFile:
    "Sam plik {{file}} to około {{fileTokens}} tokenów ({{fileChars}} znaków). Największy dostępny dla Ciebie model czyta {{maxWindow}}, więc nie wysłaliśmy wiadomości i nic nie pobraliśmy. Dołącz tylko potrzebny fragment, na przykład jeden rozdział, jeden arkusz albo zakres wierszy.",
};
