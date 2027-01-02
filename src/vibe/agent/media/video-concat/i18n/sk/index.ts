import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    concat: "Spájanie",
    ai: "AI",
  },
  post: {
    title: "Spojiť videoklipy",
    titleShort: "Spojiť videá",
    dynamicTitle: "Spojiť klipy ({{count}})",
    description:
      "Spoj svoje klipy do jedného videa, ak chceš, aj s prechodmi. Zadarmo.",
    aiDescription:
      "Spojí 1 až 20 videoklipov do jedného súboru MP4 v zadanom poradí alebo prekóduje jeden klip na menšiu veľkosť. Odovzdaj videoUrls: presné hodnoty videoUrl klipov vytvorených tu alebo nahraných týmto používateľom (alebo verejný https odkaz; cudzie súbory sa odmietnu). Kompatibilné MP4 klipy sa spoja bez straty kvality; rôznorodé klipy, prechody alebo požiadavky na prekódovanie sa zakódujú do H.264 CFR + stereo AAC 48 kHz s faststart. Voliteľné parametre transition (predvolené none, crossfade, fadeToBlack) a transitionDuration (0,1 až 5 sekúnd, predvolene 0,5) pridajú plynulé obrazové aj zvukové prechody medzi klipmi a spustia prekódovanie. Voliteľné parametre quality (compact pre statický obraz alebo najmenší súbor, predvolený balanced, high), crf (0-51) a fps (5-60) spustia prekódovanie. Spolu najviac 30 minút. Zadarmo. Vracia videoUrl, durationSeconds, clipCount a reencoded. Cesty k súborom kopíruj znak po znaku z imageUrl, videoUrl, audioUrl alebo fileUrl, ktorú si dostal; ID súboru nikdy nepíš ani neskladaj z pamäti.",
    videoUrls: {
      label: "Klipy v poradí prehrávania",
      description:
        "Jeden odkaz na video na riadok, prvý klip hore. Tvoje klipy z chatov alebo štúdia, alebo verejné https odkazy.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    reencode: {
      label: "Prekódovať video",
      description:
        "Obnoví časové značky a vytvorí MP4 v H.264. Jeden klip sa vždy prekóduje.",
    },
    quality: {
      label: "Profil kvality",
      description:
        "Voliteľné. compact vytvára malé súbory pre videá so statickým obrázkom alebo hovoreným slovom (10 fps, ladenie pre statický obraz, zvuk 128k). balanced (predvolený) sa hodí pre bežné klipy (zvuk 128k). high zachováva maximum detailov (zvuk 192k). Zvolením profilu sa video prekóduje.",
      options: {
        compact: "Kompaktný (najmenší súbor, statický obraz)",
        balanced: "Vyvážený (bežné video, predvolený)",
        high: "Vysoký (maximum detailov, zvuk 192k)",
      },
    },
    crf: {
      label: "Kvalita videa (CRF)",
      description:
        "Voliteľná hodnota od 0 (bezstratovo) po 51 (najmenšia veľkosť). Predvolene podľa profilu (30 pre compact, 23 pre balanced, 18 pre high). Po zadaní hodnoty sa video prekóduje.",
    },
    fps: {
      label: "Snímky za sekundu (FPS)",
      description:
        "Voliteľná konštantná snímková frekvencia od 5 do 60. Predvolene sa použije frekvencia prvého klipu (alebo 10 fps pri compact). Po zadaní hodnoty sa video prekóduje.",
    },
    transition: {
      label: "Prechod medzi klipmi",
      description:
        "Voliteľné. none (predvolené) urobí ostrý strih medzi klipmi. crossfade plynulo prelnie jeden klip do ďalšieho. fadeToBlack zatmí do čiernej a znova rozjasní. Každý prechod video prekóduje.",
      options: {
        none: "Žiadny (ostrý strih, predvolené)",
        crossfade: "Prelínanie (Crossfade)",
        fadeToBlack: "Zatmenie do čiernej",
      },
    },
    transitionDuration: {
      label: "Trvanie prechodu (sekundy)",
      description:
        "Voliteľná dĺžka každého prechodu od 0,1 do 5 sekúnd (predvolene 0,5). Pri veľmi krátkych klipoch sa automaticky skráti, aby sa prechody neprekrývali.",
    },
    backButton: {
      label: "Späť",
    },
    submitButton: {
      label: "Spojiť klipy",
      loadingText: "Spájam...",
    },
    response: {
      videoUrl: "Hotový súbor",
      durationSeconds: "Dĺžka v sekundách",
      clipCount: "Spojené klipy",
      reencoded: "Prekódované",
    },
    errors: {
      validation_failed: {
        title: "Skontroluj klipy",
        description: "Zadaj 1 až 20 odkazov na klipy.",
      },
      network_error: {
        title: "Chyba siete",
        description: "Server je nedostupný.",
      },
      unauthorized: {
        title: "Treba sa prihlásiť",
        description: "Prihlás sa, aby si mohol spájať videoklipy.",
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
        "Klip {{position}} sa nepodarilo otvoriť. Použi presnú videoUrl klipu, ktorý si tu vytvoril alebo nahral.",
      notVideo:
        "Klip {{position}} nie je video, ktoré tento nástroj vie prečítať. Použi klipy MP4.",
      stillImage:
        "Klip {{position}} je statický obrázok, nie video. Najprv z každého obrázka sprav klip cez image_audio_to_video a potom klipy spoj.",
      tooLong:
        "Spojené video by malo {{minutes}} minút. Limit je {{limit}} minút.",
      tooLarge:
        "Klipy majú spolu viac ako {{limit}} MB. Spájaj menej klipov naraz.",
      ffmpegMissing:
        "Spájanie videí na tomto serveri ešte nie je nastavené (chýba ffmpeg).",
      joinFailed:
        "Klipy sa nepodarilo spojiť. Skús to znova alebo spoj menej klipov.",
      storeFailed: "Spojené video sa nepodarilo uložiť. Skús to znova.",
    },
    success: {
      title: "Video spojené",
      description: "Z tvojich klipov je teraz jedno video.",
    },
  },
  widget: {
    clips: "Klipy: {{count}}",
    duration: "{{minutes}}:{{seconds}}",
    free: "Zadarmo",
    download: "Stiahnuť",
    joining: "Spájam tvoje klipy...",
    copied: "Spojené bez prekódovania",
    reencoded: "Prekódované do H.264 + AAC",
  },
};
