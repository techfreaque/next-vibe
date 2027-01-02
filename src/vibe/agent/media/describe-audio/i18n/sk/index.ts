import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Zvuk",
    analysis: "Analýza",
    ai: "AI",
  },
  post: {
    title: "Popísať zvuk",
    titleShort: "Popísať zvuk",
    dynamicTitle: "Počúvam: {{filename}}",
    description: "Zisti, čo sa v nahrávke hovorí alebo hrá a či znie čisto.",
    aiDescription:
      "Vypočuje si zvukový súbor AI modelom, ktorý rozumie zvuku, a vráti písomný popis: čo zaznie, hlasy, hudba, zvuky, k tomu kontrolu kvality (zdusený alebo matný zvuk, skreslenie, šum, artefakty, kliknutia, odseknuté slová) s časovými značkami a verdiktom v jednej vete. Použi ho na kontrolu klipov z prevodu textu na reč predtým, než ich spojíš cez concat_audio. Odovzdaj fileUrl: presnú audioUrl súboru vytvoreného alebo nahraného tu, alebo priamy HTTP(S) odkaz na zvuk. V context napíš, na čo sa zamerať. Účtuje sa podľa ceny tokenov modelu. Cesty k súborom kopíruj znak po znaku z imageUrl, videoUrl, audioUrl alebo fileUrl, ktorú si dostal; ID súboru nikdy nepíš ani neskladaj z pamäti. Prijíma iba fileUrl a context: pole model neexistuje a volanie nemôže vybrať iný model.",
    fileUrl: {
      label: "URL zvuku",
      description:
        "Zvukový súbor: audioUrl alebo cesta prílohy z tohto chatu, alebo priamy odkaz na zvukový súbor. Stránka s prehrávačom (Spotify, SoundCloud, YouTube) nie je súbor.",
    },
    context: {
      label: "Na čo sa zamerať",
      description:
        "Voliteľné: nasmeruj kontrolu, napríklad na konkrétny problém",
      placeholder: "Skontroluj, či hlas neznie zdusene...",
    },
    submitButton: {
      label: "Popísať zvuk",
      loadingText: "Počúvam...",
    },
    response: {
      text: "Popis",
      model: "Použitý model",
      creditCost: "Použité kredity",
    },
    errors: {
      authenticatedAudioLink:
        "Nahrajte zvuk sem a použite odkaz na nahratý súbor alebo zadajte priamy odkaz na zvuk, ktorý sa otvorí bez prihlásenia.",
      validation_failed: {
        title: "Skontroluj odkaz",
        description: "Zadaj platný odkaz na zvuk",
      },
      network_error: {
        title: "Chyba siete",
        description: "Zvukový model je nedostupný",
      },
      unauthorized: {
        title: "Treba sa prihlásiť",
        description: "Prihlás sa, aby si mohol použiť tento nástroj",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Na tento nástroj nemáš oprávnenie",
      },
      not_found: {
        title: "Zvuk sa nenašiel",
        description: "Zvukový súbor sa nenašiel alebo nie je tvoj",
      },
      server_error: {
        title: "Chyba servera",
        description: "Pri počúvaní sa niečo pokazilo",
      },
      unknown_error: {
        title: "Neznáma chyba",
        description: "Zvuk sa nepodarilo popísať",
      },
      unsaved_changes: {
        title: "Neuložené zmeny",
        description: "Najprv ulož zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Iná požiadavka to zmenila v rovnakom čase",
      },
      noVisionModel: "Pre tento účet nie je nastavený žiadny zvukový model",
      audioPayloadTooLarge:
        "Zvukový súbor je pre model {{model}} príliš veľký. Nahraj menší súbor alebo použi kratšiu ukážku.",
      descriptionFailed: "Zvuk sa nepodarilo popísať: {{error}}",
      contentRefused:
        "{{model}} odmietol opísať túto zvukovú nahrávku. Tieto modely ju dokážu opísať: {{models}}. Požiadaj používateľa, aby jeden z nich nastavil ako model pre zvuk, a skús to znova.",
      pickedModelUnavailable:
        "Tvoj model pre zvuk {{model}} tu teraz nebeží. Zvuk opíšu tieto modely: {{models}}. Vyber si jeden a skús to znova.",
      insufficientCredits:
        "Nedostatok kreditov. Zostatok: {{balance}}, potrebné: {{minimum}}",
      balanceCheckFailed: "Zostatok kreditov sa nepodarilo overiť",
      creditsFailed: "Kredity sa nepodarilo strhnúť",
    },
    success: {
      title: "Zvuk popísaný",
      description: "Toto model počul",
    },
  },
};
