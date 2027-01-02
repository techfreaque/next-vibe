import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    audio: "Audio",
    ai: "AI",
  },
  post: {
    title: "Obrázok + zvuk na video",
    titleShort: "Obrázok + zvuk",
    description:
      "Urob z obrázka a nahrávky video, k piesni, podcastu alebo audioknihe. Zadarmo.",
    aiDescription:
      "Z jedného obrázka a jedného zvukového súboru urobí video MP4: obrázok zostane na obrazovke počas celého zvuku. Žiadny videomodel, žiadne náklady: súbory sa len skombinujú. Hodí sa na kapitoly audiokníh, podcasty alebo pesničky s obalom. Odovzdaj imageUrl a audioUrl: presné URL obrázka a zvukového súboru vytvorených tu alebo nahraných týmto používateľom (alebo verejný odkaz https; cudzie súbory sa odmietnu). Predvolene používa kompaktný profil pre statický obrázok (konštantných 10 fps, uzavreté kľúčové snímky každých 5 s, stereo AAC 48 kHz pri 128 kbps, faststart), aby boli súbory malé a plynulo sa prehrávali na mobile. Voliteľné parametre quality (compact, balanced, high), crf (0-51) a fps (5-60) umožňujú upraviť veľkosť a ostrosť. Najviac 2 hodiny; veľké obrázky sa zmenšia na 1920 px. Zadarmo. Vracia videoUrl, durationSeconds, width a height. Cesty k súborom kopíruj znak po znaku z imageUrl, videoUrl, audioUrl alebo fileUrl, ktorú si dostal; ID súboru nikdy nepíš ani neskladaj z pamäti.",
    imageUrl: {
      label: "Obrázok",
      description:
        "Odkaz na obrázok, ktorý sa má zobraziť. Len tvoje obrázky: vytvorené alebo nahrané v tvojich chatoch alebo v štúdiu. Funguje aj verejný odkaz https.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    audioUrl: {
      label: "Zvuk",
      description:
        "Odkaz na zvukovú stopu. Video trvá presne tak dlho ako tento zvuk. Funguje aj verejný odkaz https.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    quality: {
      label: "Profil kvality",
      description:
        "Voliteľné. compact (predvolený) vytvára malé súbory pre statické obrázky (10 fps, zvuk 128k). balanced používa 12 fps a zvuk 160k. high používa 25 fps a zvuk 192k.",
      options: {
        compact: "Kompaktný (najmenší súbor, predvolený)",
        balanced: "Vyvážený (ostrejší obraz, zvuk 160k)",
        high: "Vysoký (25 fps, zvuk 192k)",
      },
    },
    crf: {
      label: "Kvalita videa (CRF)",
      description:
        "Voliteľná hodnota od 0 (bezstratovo) po 51 (najmenšia veľkosť). Predvolene podľa profilu (30 pre compact, 26 pre balanced, 22 pre high).",
    },
    fps: {
      label: "Snímky za sekundu (FPS)",
      description:
        "Voliteľná konštantná snímková frekvencia od 5 do 60. Predvolene podľa profilu (10 pre compact, 12 pre balanced, 25 pre high).",
    },
    backButton: {
      label: "Späť",
    },
    submitButton: {
      label: "Vytvoriť video",
      loadingText: "Vytváram video...",
    },
    response: {
      videoUrl: "Video",
      durationSeconds: "Dĺžka v sekundách",
      width: "Šírka",
      height: "Výška",
    },
    errors: {
      validation_failed: {
        title: "Skontroluj súbory",
        description: "Zadaj jeden odkaz na obrázok a jeden na zvuk.",
      },
      network_error: {
        title: "Chyba siete",
        description: "Server je nedostupný.",
      },
      unauthorized: {
        title: "Treba sa prihlásiť",
        description: "Prihlás sa, aby si mohol vytvoriť video.",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Na tento nástroj nemáš oprávnenie.",
      },
      not_found: {
        title: "Súbor sa nenašiel",
        description: "Obrázok alebo zvuk neexistuje alebo nie je tvoj.",
      },
      server_error: {
        title: "Chyba servera",
        description: "Pri vytváraní videa sa niečo pokazilo.",
      },
      unknown_error: {
        title: "Neznáma chyba",
        description: "Video sa nepodarilo vytvoriť.",
      },
      unsaved_changes: {
        title: "Neuložené zmeny",
        description: "Najprv ulož zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Iná požiadavka to zmenila v rovnakom čase.",
      },
      imageUnavailable:
        "Obrázok sa nepodarilo otvoriť. Použi presnú URL obrázka, ktorý si tu vytvoril alebo nahral.",
      audioUnavailable:
        "Zvuk sa nepodarilo otvoriť. Použi presnú URL zvukového súboru, ktorý si tu vytvoril alebo nahral.",
      notImage:
        "Súbor obrázka nie je statický obrázok. Použi PNG, JPEG alebo WebP.",
      notAudio: "Zvukový súbor nemá stopu, ktorú tento nástroj vie prečítať.",
      imageTooLarge: "Obrázok má viac ako {{limit}} MB.",
      audioTooLarge: "Zvuk má viac ako {{limit}} MB.",
      tooLong: "Zvuk trvá {{minutes}} minút. Limit je {{limit}} minút.",
      ffmpegMissing:
        "Vytváranie videí na tomto serveri ešte nie je nastavené (chýba ffmpeg).",
      muxFailed: "Video sa nepodarilo vytvoriť. Skús to znova.",
      storeFailed: "Video sa nepodarilo uložiť. Skús to znova.",
    },
    success: {
      title: "Video je hotové",
      description: "Z obrázka a zvuku je teraz jedno video.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Zadarmo",
    download: "Stiahnuť",
    working: "Vytváram tvoje video...",
  },
};
