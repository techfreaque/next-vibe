import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    trim: "Orezať",
    ai: "AI",
  },
  post: {
    title: "Orezať video",
    titleShort: "Orezať video",
    dynamicTitle: "Orezať {{start}} až {{end}}",
    description: "Vystrihni z videa časť, ktorú potrebuješ. Zadarmo.",
    aiDescription:
      "Oreže videoklip s presnosťou na milisekundy pomocou startMs a endMs. Skopíruje prúd bez prekódovania len vtedy, keď oba rezy padnú presne na kľúčové snímky H.264 MP4 bez B-snímok; inak prekóduje s presnosťou na snímku do CFR H.264 + 48 kHz stereo AAC s faststart. Zadaj inputVideoUrl svojho videa. Max. 30 minút. Zadarmo, bez AI. Cesty k súborom kopíruj znak po znaku z imageUrl, videoUrl, audioUrl alebo fileUrl, ktorú si dostal; ID súboru nikdy nepíš ani neskladaj z pamäti.",
    inputVideoUrl: {
      label: "Video",
      description:
        "Odkaz na tvoje video: klip vytvorený alebo nahraný v chatoch alebo štúdiu.",
      placeholder: "/api/sk-SK/vibe/agent/chat/threads/files/...mp4",
    },
    startMs: {
      label: "Začiatok (ms)",
      description:
        "Začiatočný čas v milisekundách (napr. 1250 pre 1,25 s). Nechaj prázdne pre 0 ms.",
    },
    endMs: {
      label: "Koniec (ms)",
      description:
        "Koncový čas v milisekundách (napr. 4500 pre 4,5 s). Nechaj prázdne pre ponechanie do konca videa.",
    },
    reencode: {
      label: "Vynútiť prekódovanie",
      description:
        "Vždy prekódovať presne na snímku do H.264 + AAC, aj na kľúčových snímkach.",
    },
    backButton: {
      label: "Späť",
    },
    submitButton: {
      label: "Orezať video",
      loadingText: "Orezávam...",
    },
    response: {
      videoUrl: "Orezané video",
      durationSeconds: "Dĺžka v sekundách",
      durationMs: "Dĺžka v milisekundách",
      trimmedStartMs: "Začiatok (ms)",
      trimmedEndMs: "Koniec (ms)",
      width: "Šírka",
      height: "Výška",
      reencoded: "Prekódované",
    },
    errors: {
      validation_failed: {
        title: "Skontroluj rozsah orezu",
        description: "Zadaj odkaz na video a platné hodnoty startMs / endMs.",
      },
      network_error: {
        title: "Chyba siete",
        description: "Nepodarilo sa spojiť so serverom.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihlás sa, aby si mohol orezávať videá.",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Nemáš oprávnenie používať tento nástroj.",
      },
      not_found: {
        title: "Video sa nenašlo",
        description: "Video neexistuje alebo ti nepatrí.",
      },
      server_error: {
        title: "Chyba servera",
        description: "Pri orezávaní videa sa niečo pokazilo.",
      },
      unknown_error: {
        title: "Neznáma chyba",
        description: "Video sa nepodarilo orezať.",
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
        "Video sa nepodarilo otvoriť. Použi presnú videoUrl klipu vytvoreného alebo nahraného tu.",
      notVideo: "Tento súbor nie je čitateľné video. Použi klip MP4.",
      boundsMissing:
        "Zadaj aspoň startMs alebo endMs na určenie rozsahu orezu.",
      endBeforeStart: "endMs musí byť väčšie ako startMs.",
      startPastEnd:
        "Začiatok {{start}} je na konci alebo za koncom videa ({{duration}}).",
      endPastEnd: "Koniec {{end}} je za koncom videa ({{duration}}).",
      tooLong:
        "Orezaný klip by mal {{minutes}} minút. Limit je {{limit}} minút.",
      tooLarge: "Video je väčšie ako {{limit}} MB.",
      ffmpegMissing:
        "Orezávanie videa ešte nie je na tomto serveri nastavené (chýba ffmpeg).",
      trimFailed: "Video sa nepodarilo orezať. Skús to znova.",
      storeFailed: "Orezané video sa nepodarilo uložiť. Skús to znova.",
    },
    success: {
      title: "Video orezané",
      description: "Tvoj orezaný klip je pripravený.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Zadarmo",
    download: "Stiahnuť",
    trimming: "Orezávam tvoje video...",
    copied: "Presná kópia prúdu",
    reencoded: "Prekódované s presnosťou na snímku",
  },
};
