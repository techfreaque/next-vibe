import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    audio: "Zvuk",
    ai: "AI",
  },
  post: {
    title: "Vytiahnuť zvuk z videa",
    titleShort: "Vytiahnuť zvuk",
    dynamicTitle: "Zvuk ako {{format}}",
    description: "Ulož zvuk z videa ako zvukový súbor. Zadarmo.",
    aiDescription:
      "Uloží zvukovú stopu videa ako zvukový súbor. Stopu AAC (.m4a) alebo MP3 (.mp3) skopíruje bez straty kvality; každý iný kodek prekóduje do AAC .m4a s 192 kb/s. Nastav format na mp3, keď súbor pôjde do concat_audio (spája len MP3), alebo na m4a, ak chceš vždy AAC. Odovzdaj inputVideoUrl: presnú URL videa vytvoreného alebo nahraného tu (alebo verejný https odkaz; cudzie súbory sa odmietnu). Ak video nemá zvukovú stopu, dostaneš jasnú správu. Do 2 hodín zvuku, 500 MB videa. Zadarmo, bez AI. Vracia audioUrl, durationSeconds, codec, sourceCodec a reencoded. Cesty k súborom kopíruj znak po znaku z imageUrl, videoUrl, audioUrl alebo fileUrl, ktorú si dostal; ID súboru nikdy nepíš ani neskladaj z pamäti.",
    inputVideoUrl: {
      label: "Video",
      description:
        "Odkaz na tvoje video: klip vytvorený alebo nahraný v chatoch alebo v štúdiu.",
      placeholder: "/api/sk-SK/vibe/agent/chat/threads/files/...mp4",
    },
    format: {
      label: "Formát zvuku",
      description: "Ponechaj pôvodnú stopu, alebo vždy zapíš MP3 či M4A (AAC).",
      options: {
        auto: "Pôvodný (AAC alebo MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    backButton: {
      label: "Späť",
    },
    submitButton: {
      label: "Vytiahnuť zvuk",
      loadingText: "Vyťahujem...",
    },
    response: {
      audioUrl: "Zvukový súbor",
      durationSeconds: "Dĺžka v sekundách",
      codec: "Kodek",
      sourceCodec: "Pôvodný kodek",
      reencoded: "Prekódované",
    },
    errors: {
      validation_failed: {
        title: "Skontroluj odkaz na video",
        description: "Zadaj odkaz na video, ktoré si tu vytvoril alebo nahral.",
      },
      network_error: {
        title: "Chyba siete",
        description: "Server je nedostupný.",
      },
      unauthorized: {
        title: "Treba sa prihlásiť",
        description: "Prihlás sa, aby si mohol vyťahovať zvuk.",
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
        description: "Pri vyťahovaní zvuku sa niečo pokazilo.",
      },
      unknown_error: {
        title: "Neznáma chyba",
        description: "Zvuk sa nepodarilo vytiahnuť.",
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
        "Video sa nepodarilo otvoriť. Použi presnú videoUrl klipu, ktorý si tu vytvoril alebo nahral.",
      notVideo:
        "Tento súbor nie je video, ktoré nástroj vie prečítať. Použi MP4 alebo iný videoklip.",
      noAudioTrack: "Toto video nemá zvukovú stopu, takže nie je čo vytiahnuť.",
      tooLong: "Zvuková stopa má {{minutes}} minút. Limit je {{limit}} minút.",
      tooLarge: "Video má viac ako {{limit}} MB.",
      ffmpegMissing:
        "Vyťahovanie zvuku na tomto serveri ešte nie je nastavené (chýba ffmpeg).",
      extractFailed: "Zvuk sa nepodarilo vytiahnuť. Skús to znova.",
      storeFailed: "Zvukový súbor sa nepodarilo uložiť. Skús to znova.",
    },
    success: {
      title: "Zvuk vytiahnutý",
      description: "Tvoj zvukový súbor je hotový.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    free: "Zadarmo",
    download: "Stiahnuť",
    extracting: "Vyťahujem zvukovú stopu...",
    copied: "Pôvodná stopa, bez straty kvality",
    reencoded: "Prekódované z {{codec}}",
  },
};
