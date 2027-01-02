import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    audio: "Audio",
    ai: "AI",
  },
  post: {
    title: "Video + Audio",
    titleShort: "Video + Audio",
    description:
      "Pridaj k videu hudbu alebo hlas, alebo vymeň jeho zvuk. Zadarmo.",
    aiDescription:
      "Spojí videoklip a zvukovú stopu do jedného súboru MP4 (H.264 + 48 kHz stereo AAC s faststart). Pridaj hudbu alebo hlas k nemým klipom, prípadne nahraď alebo zmiešaj pôvodný zvuk videa. Zadaj inputVideoUrl a audioUrl vlastných súborov. Možnosti: audioMode (replace/mix), audioVolume (0-4), videoAudioVolume (0-4), audioFit (trim/loop). Max. 30 minút. Zadarmo, bez AI. Cesty k súborom kopíruj znak po znaku z imageUrl, videoUrl, audioUrl alebo fileUrl, ktorú si dostal; ID súboru nikdy nepíš ani neskladaj z pamäti.",
    inputVideoUrl: {
      label: "Video",
      description:
        "Odkaz na tvoj videoklip: súbor vytvorený alebo nahraný v chatoch alebo štúdiu.",
      placeholder: "/api/sk-SK/vibe/agent/chat/threads/files/...mp4",
    },
    audioUrl: {
      label: "Audio",
      description: "Odkaz na zvukovú stopu (hudba, hlas alebo zvukový efekt).",
      placeholder: "/api/sk-SK/vibe/agent/chat/threads/files/...mp3",
    },
    audioMode: {
      label: "Režim zvuku",
      description:
        "Nahradiť odstráni existujúci zvuk videa. Zmiešať spojí nový zvuk s pôvodným zvukom videa.",
      options: {
        replace: "Nahradiť zvuk videa (predvolené)",
        mix: "Zmiešať s pôvodným zvukom videa",
      },
    },
    audioFit: {
      label: "Prispôsobiť zvuk videu",
      description:
        "Orezať skráti dlhší zvuk (alebo doplní tichom). Opakovať v slučke opakuje kratší zvuk až do konca videa.",
      options: {
        trim: "Orezať / doplniť na dĺžku videa (predvolené)",
        loop: "Opakovať zvuk po celé video",
      },
    },
    audioVolume: {
      label: "Hlasitosť pridaného zvuku",
      description:
        "Násobiteľ hlasitosti pre pridanú zvukovú stopu (0 až 4, predvolene 1.0, napr. 0.3 pre hudbu na pozadí).",
    },
    videoAudioVolume: {
      label: "Hlasitosť pôvodného zvuku",
      description:
        "Násobiteľ hlasitosti pre pôvodný zvuk videa pri miešaní (0 až 4, predvolene 1.0).",
    },
    backButton: {
      label: "Späť",
    },
    submitButton: {
      label: "Spojiť video a zvuk",
      loadingText: "Spájam...",
    },
    response: {
      videoUrl: "Spojené video",
      durationSeconds: "Dĺžka v sekundách",
      width: "Šírka",
      height: "Výška",
      appliedAudioMode: "Režim zvuku",
      mixedExistingAudio: "Zmiešané s pôvodným zvukom",
      reencodedVideo: "Video prekódované",
    },
    errors: {
      validation_failed: {
        title: "Skontroluj súbory",
        description: "Zadaj odkaz na video, odkaz na zvuk a platné možnosti.",
      },
      network_error: {
        title: "Chyba siete",
        description: "Nepodarilo sa spojiť so serverom.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihlás sa, aby si mohol spájať video a zvuk.",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Nemáš oprávnenie používať tento nástroj.",
      },
      not_found: {
        title: "Súbor sa nenašiel",
        description: "Video alebo zvuk neexistuje alebo ti nepatrí.",
      },
      server_error: {
        title: "Chyba servera",
        description: "Pri spájaní videa a zvuku sa niečo pokazilo.",
      },
      unknown_error: {
        title: "Neznáma chyba",
        description: "Video a zvuk sa nepodarilo spojiť.",
      },
      unsaved_changes: {
        title: "Neuložené zmeny",
        description: "Najprv ulož svoje zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Iná požiadavka toto zmenila v rovnakom čase.",
      },
      videoUnavailable:
        "Video sa nepodarilo otvoriť. Použi presnú URL videa vytvoreného alebo nahraného tu.",
      audioUnavailable:
        "Zvuk sa nepodarilo otvoriť. Použi presnú URL zvukového súboru vytvoreného alebo nahraného tu.",
      notVideo: "Videosúbor nie je čitateľné video. Použi klip MP4.",
      notAudio: "Zvukový súbor nemá čitateľnú zvukovú stopu.",
      videoTooLarge: "Video je väčšie ako {{limit}} MB.",
      audioTooLarge: "Zvuk je väčší ako {{limit}} MB.",
      tooLong: "Video má {{minutes}} minút. Limit je {{limit}} minút.",
      ffmpegMissing:
        "Spájanie videa a zvuku ešte nie je na tomto serveri nastavené (chýba ffmpeg).",
      muxFailed: "Video a zvuk sa nepodarilo spojiť. Skús to znova.",
      storeFailed: "Spojené video sa nepodarilo uložiť. Skús to znova.",
    },
    success: {
      title: "Video je pripravené",
      description: "Tvoje video a zvuk sú teraz spojené.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Zadarmo",
    download: "Stiahnuť",
    working: "Spájam video a zvuk...",
    replaced: "Zvuková stopa pridaná (AAC)",
    mixed: "Zmiešané s pôvodným zvukom (AAC)",
  },
};
