import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  switchModel:
    "Deine Nachricht braucht samt Platz für die Antwort rund {{needed}} Tokens. {{model}} verarbeitet höchstens {{window}}, deshalb wurde sie nicht gesendet und dir nichts berechnet. {{models}} liest sie vollständig: Wechsle das Modell und sende sie erneut, oder kürze die Nachricht.",
  splitText:
    "Diese Nachricht umfasst rund {{needed}} Tokens. Das größte Modell, das dir zur Verfügung steht, verarbeitet {{maxWindow}}. Deshalb wurde sie nicht gesendet und dir nichts berechnet. Teile den Text in kleinere Abschnitte und schick sie nacheinander.",
  removeAttachment:
    "Nachricht und Anhänge umfassen zusammen rund {{needed}} Tokens. Das größte Modell, das dir zur Verfügung steht, verarbeitet {{maxWindow}}. Deshalb wurde nichts gesendet und dir nichts berechnet. Entferne den Anhang oder schick nur den Teil, den du brauchst.",
  switchModelFile:
    "Allein {{file}} umfasst rund {{fileTokens}} Tokens ({{fileChars}} Zeichen). {{model}} verarbeitet höchstens {{window}}, deshalb wurde deine Nachricht nicht gesendet und dir nichts berechnet. {{models}} liest die Datei vollständig: Wechsle das Modell und sende erneut, oder hänge nur den Teil an, den du brauchst.",
  removeAttachmentFile:
    "Allein {{file}} umfasst rund {{fileTokens}} Tokens ({{fileChars}} Zeichen). Das größte Modell, das dir zur Verfügung steht, verarbeitet {{maxWindow}}. Deshalb wurde deine Nachricht nicht gesendet und dir nichts berechnet. Hänge nur den Teil an, den du brauchst, etwa ein einzelnes Kapitel, ein Tabellenblatt oder einen Zeilenbereich.",
};
