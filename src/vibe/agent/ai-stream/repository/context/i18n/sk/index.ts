import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  switchModel:
    "Tvoja správa spolu s miestom na odpoveď potrebuje približne {{needed}} tokenov. {{model}} prečíta najviac {{window}}, preto sme ju neodoslali a nič sme ti nestrhli. {{models}} ju prečíta celú: prepni model a pošli ju znova, alebo správu skráť.",
  splitText:
    "Táto správa má približne {{needed}} tokenov. Najväčší model, ktorý môžeš použiť, prečíta {{maxWindow}}, preto sme ju neodoslali a nič sme ti nestrhli. Rozdeľ text na menšie časti a posielaj ich postupne.",
  removeAttachment:
    "Správa aj s prílohami má spolu približne {{needed}} tokenov. Najväčší model, ktorý môžeš použiť, prečíta {{maxWindow}}, preto sme nič neodoslali a nič sme ti nestrhli. Odstráň prílohu alebo pošli len časť, ktorú potrebuješ.",
  switchModelFile:
    "Samotný súbor {{file}} má približne {{fileTokens}} tokenov ({{fileChars}} znakov). {{model}} prečíta najviac {{window}}, preto sme správu neodoslali a nič sme ti nestrhli. {{models}} prečíta celý súbor: prepni model a pošli ju znova, alebo prilož len časť, ktorú potrebuješ.",
  removeAttachmentFile:
    "Samotný súbor {{file}} má približne {{fileTokens}} tokenov ({{fileChars}} znakov). Najväčší model, ktorý môžeš použiť, prečíta {{maxWindow}}, preto sme správu neodoslali a nič sme ti nestrhli. Prilož len časť, ktorú potrebuješ, napríklad jednu kapitolu, jeden hárok alebo rozsah riadkov.",
};
