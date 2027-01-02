import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    concat: "Spájanie",
    ai: "AI",
  },
  post: {
    title: "Spojiť zvukové klipy",
    titleShort: "Spojiť audio",
    dynamicTitle: "Spojiť {{count}} klipov",
    description:
      "Spoj viac MP3 klipov do jedného súboru, napríklad pre audioknihu alebo dlhý príbeh. Zadarmo.",
    aiDescription:
      "Spojí 2 až 50 klipov MP3 do jedného súboru MP3 v zadanom poradí. Hodí sa na spojenie viacerých častí prevodu textu na reč do jednej audioknihy alebo príbehu. Zadaj audioUrls: presné hodnoty audioUrl klipov vytvorených tu alebo nahraných týmto používateľom (alebo verejný odkaz https; cudzie súbory sa odmietnu). Všetky klipy musia mať rovnakú vzorkovaciu frekvenciu a počet kanálov; klipy rovnakého hlasu ich majú vždy. Zadarmo. Vracia audioUrl, durationSeconds a clipCount. Cesty k súborom kopíruj znak po znaku z imageUrl, videoUrl, audioUrl alebo fileUrl, ktorú si dostal; ID súboru nikdy nepíš ani neskladaj z pamäti.",
    form: {
      title: "Spojiť audio",
      description: "Vlož odkazy na klipy v poradí prehrávania",
    },
    audioUrls: {
      label: "Klipy v poradí prehrávania",
      description:
        "Jeden odkaz MP3 na riadok, prvý klip hore. Iba tvoje klipy: súbory vytvorené alebo nahrané v tvojich chatoch či v štúdiu. Funguje aj verejný odkaz https.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    backButton: {
      label: "Späť",
    },
    submitButton: {
      label: "Spojiť klipy",
      loadingText: "Spájam...",
    },
    response: {
      audioUrl: "Spojený súbor",
      durationSeconds: "Dĺžka v sekundách",
      clipCount: "Spojené klipy",
    },
    errors: {
      validation_failed: {
        title: "Skontroluj klipy",
        description: "Zadaj 2 až 50 odkazov na klipy.",
      },
      network_error: {
        title: "Chyba siete",
        description: "Server je nedostupný.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihlás sa, aby si mohol spájať zvukové klipy.",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Na tento nástroj nemáš oprávnenie.",
      },
      not_found: {
        title: "Klip sa nenašiel",
        description: "Jeden z klipov neexistuje alebo nie je tvoj.",
      },
      server_error: {
        title: "Chyba servera",
        description: "Pri spájaní klipov sa niečo pokazilo.",
      },
      unknown_error: {
        title: "Neznáma chyba",
        description: "Klipy sa nepodarilo spojiť.",
      },
      unsaved_changes: {
        title: "Neuložené zmeny",
        description: "Najprv ulož zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Iná požiadavka to zmenila v rovnakom čase.",
      },
      clipUnavailable:
        "Klip {{position}} sa nedá otvoriť. Použi presnú audioUrl klipu, ktorý si tu vytvoril alebo nahral.",
      notMp3:
        "Klip {{position}} nie je súbor MP3. Spájať sa dajú iba klipy MP3.",
      formatMismatch:
        "Klip {{position}} má {{found}}, klip 1 má {{expected}}. Spájaj iba klipy v rovnakom formáte, napríklad z rovnakého hlasu.",
      tooLong:
        "Spojený súbor by mal {{minutes}} minút. Limit je {{limit}} minút.",
      tooLarge:
        "Klipy majú spolu viac ako {{limit}} MB. Spoj naraz menej klipov.",
      storeFailed: "Spojený súbor sa nepodarilo uložiť. Skús to znova.",
    },
    success: {
      title: "Audio spojené",
      description: "Tvoje klipy sú teraz jeden súbor.",
    },
  },
  widget: {
    format: "{{rate}} Hz, {{channels}}",
    mono: "mono",
    stereo: "stereo",
    clips: "Klipy: {{count}}",
    duration: "{{minutes}}:{{seconds}}",
    free: "Zadarmo",
    download: "Stiahnuť",
    joining: "Spájam tvoje klipy...",
  },
};
