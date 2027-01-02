import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    frame: "Snímka",
    image: "Obrázok",
  },
  post: {
    title: "Uložiť snímku z videa",
    titleShort: "Snímka z videa",
    dynamicTitleAt: "Snímka v čase {{timestamp}}",
    dynamicTitleFirst: "Prvá snímka",
    description:
      "Ulož jednu snímku z videa ako obrázok, napríklad na začiatok ďalšieho klipu. Zadarmo.",
    aiDescription:
      "Uloží jednu snímku videa ako obrázok: poslednú (predvolene), prvú alebo snímku v zadanom čase. Posledná snímka poslúži ako úvodná snímka ďalšieho klipu generate_video, takže klipy spojíš do dlhšej scény. Odovzdaj videoUrl: presnú videoUrl klipu vytvoreného tu alebo nahraného týmto používateľom (alebo verejný https odkaz; cudzie súbory sa odmietnu). Voliteľne position (last, first, timestamp), timestamp (sekundy alebo m:ss, napr. 14.9 alebo 0:14.9) a format (webp predvolene, jpeg, png bezstratovo). Zadarmo, bez AI. Vráti imageUrl (použiteľné ako frameReferences [{url, role: first}] v generate_video), timestampSeconds, videoDurationSeconds, width a height. Cesty k súborom kopíruj znak po znaku z imageUrl, videoUrl, audioUrl alebo fileUrl, ktorú si dostal; ID súboru nikdy nepíš ani neskladaj z pamäti.",
    videoUrl: {
      label: "Video",
      description:
        "Odkaz na tvoje video: klip vytvorený alebo nahraný v tvojich chatoch alebo v štúdiu.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    position: {
      label: "Snímka",
      description:
        "Posledná snímka otvorí ďalší klip. Prvá ukáže začiatok. Čas vezme snímku v zadanom momente.",
      options: {
        last: "Posledná snímka",
        first: "Prvá snímka",
        timestamp: "V zadanom čase",
      },
    },
    timestamp: {
      label: "Čas",
      description: "Sekundy alebo minúty:sekundy, napr. 14,9 alebo 0:14,9.",
      placeholder: "0:14.9",
    },
    format: {
      label: "Formát obrázka",
      description:
        "WebP je malý. PNG zachová každý pixel. JPEG otvoríte všade.",
      options: {
        webp: "WebP (menší)",
        png: "PNG (bezstratový)",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Späť",
    },
    submitButton: {
      label: "Uložiť snímku",
      loadingText: "Ukladám snímku...",
    },
    response: {
      imageUrl: "Obrázok snímky",
      timestampSeconds: "Čas snímky (sekundy)",
      videoDurationSeconds: "Dĺžka videa (sekundy)",
      width: "Šírka",
      height: "Výška",
    },
    errors: {
      validation_failed: {
        title: "Skontroluj údaje",
        description: "Zadaj odkaz na video a platný čas.",
      },
      network_error: {
        title: "Chyba siete",
        description: "Server je nedostupný.",
      },
      unauthorized: {
        title: "Potrebné prihlásenie",
        description: "Prihlás sa, aby si mohol ukladať snímky.",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Na tento nástroj nemáš oprávnenie.",
      },
      not_found: {
        title: "Video sa nenašlo",
        description: "Video neexistuje alebo nie je tvoje.",
      },
      server_error: {
        title: "Chyba servera",
        description: "Pri ukladaní snímky sa niečo pokazilo.",
      },
      unknown_error: {
        title: "Neznáma chyba",
        description: "Snímku sa nepodarilo uložiť.",
      },
      unsaved_changes: {
        title: "Neuložené zmeny",
        description: "Najprv ulož zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Iná požiadavka to zmenila v rovnakom čase.",
      },
      videoUnavailable:
        "Video sa nepodarilo otvoriť. Použi presnú videoUrl klipu vytvoreného alebo nahraného tu.",
      notVideo:
        "Tento súbor nie je video, ktoré tento nástroj prečíta. Použi klip MP4.",
      badTimestamp:
        "{{timestamp}} nie je platný čas. Zadaj sekundy alebo minúty:sekundy, napr. 14,9 alebo 0:14,9.",
      timestampMissing:
        "Zadaj čas, napr. 0:14,9, alebo vyber prvú či poslednú snímku.",
      pastEnd: "{{timestamp}} je za koncom videa. Video trvá {{duration}}.",
      tooLarge: "Video má viac ako {{limit}} MB.",
      ffmpegMissing:
        "Export snímok na tomto serveri ešte nie je nastavený (chýba ffmpeg).",
      extractFailed:
        "Snímku sa z tohto videa nepodarilo prečítať. Skús to znova.",
      storeFailed: "Snímku sa nepodarilo uložiť. Skús to znova.",
    },
    success: {
      title: "Snímka uložená",
      description: "Snímka je uložená ako obrázok.",
    },
  },
  widget: {
    saveFrame: "Uložiť snímku",
    saveFrameHint:
      "Ulož poslednú, prvú snímku alebo snímku v zadanom čase ako obrázok",
    takenAt: "Čas {{timestamp}} z {{duration}}",
    size: "{{width}} x {{height}}",
    free: "Zadarmo",
    download: "Stiahnuť",
    extracting: "Čítam snímku...",
    useAsStart: "Začať ňou nový klip",
  },
};
