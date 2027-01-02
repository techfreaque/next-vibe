import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Zvuk",
    trim: "Strihanie",
    ai: "AI",
  },
  post: {
    title: "Orezať zvuk",
    titleShort: "Orezať zvuk",
    dynamicTitle: "Orezať {{start}} až {{end}}",
    description:
      "Vystrihni z nahrávky časť, ktorú potrebuješ, alebo ju preveď do MP3. Zadarmo.",
    aiDescription:
      "Oreže zvukový súbor na časový úsek cez startMs a endMs (milisekundy od začiatku; 90 s = 90000). Súbory AAC (.m4a) a MP3 strihá kopírovaním streamu bez straty kvality, s presnosťou na jeden zvukový rámec (asi 25 ms); iné kodeky, reencode=true alebo zmena formátu prekódujú s presnosťou na vzorku do AAC .m4a alebo MP3 s 192 kb/s. Nastav format na mp3, keď výsledok pôjde do concat_audio (spája len MP3). Odovzdaj inputAudioUrl: presnú audioUrl súboru vytvoreného alebo nahraného tu (alebo verejný https odkaz; cudzie súbory sa odmietnu). Funguje aj video: oreže sa jeho zvuková stopa. Ak chceš stopu orezať, zadaj startMs (predvolene 0), endMs (predvolene koniec súboru) alebo oba údaje. Ak chceš previesť celú stopu, vyber mp3 alebo m4a v poli format a oba časy nechaj prázdne. Najviac 2 hodiny. Zadarmo, bez AI. Vracia audioUrl, durationSeconds, durationMs, trimmedStartMs, trimmedEndMs, codec a reencoded. Cesty k súborom kopíruj znak po znaku z imageUrl, videoUrl, audioUrl alebo fileUrl, ktorú si dostal; ID súboru nikdy nepíš ani neskladaj z pamäti.",
    inputAudioUrl: {
      label: "Zvuk",
      description:
        "Odkaz na tvoj zvukový súbor: reč, hudba alebo zvuková stopa z chatov či štúdia.",
      placeholder: "/api/sk-SK/vibe/agent/chat/threads/files/...mp3",
    },
    startMs: {
      label: "Začiatok (ms)",
      description:
        "Začiatok v milisekundách (napr. 12500 pre 12,5 s). Nechaj prázdne pre 0.",
    },
    endMs: {
      label: "Koniec (ms)",
      description:
        "Koniec v milisekundách (napr. 95000 pre 1:35). Nechaj prázdne až do konca.",
    },
    format: {
      label: "Formát zvuku",
      description: "Ponechaj pôvodný kodek, alebo vždy zapíš MP3 či M4A (AAC).",
      options: {
        auto: "Pôvodný (AAC alebo MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    reencode: {
      label: "Strih presne na vzorku",
      description:
        "Prekódovať, aby strih padol presne na milisekundu, nie na najbližší zvukový rámec.",
    },
    backButton: {
      label: "Späť",
    },
    submitButton: {
      label: "Orezať zvuk",
      loadingText: "Orezávam...",
    },
    response: {
      audioUrl: "Orezaný zvuk",
      durationSeconds: "Dĺžka v sekundách",
      durationMs: "Dĺžka v milisekundách",
      trimmedStartMs: "Začiatok (ms)",
      trimmedEndMs: "Koniec (ms)",
      codec: "Kodek",
      reencoded: "Prekódované",
    },
    errors: {
      validation_failed: {
        title: "Skontroluj úsek",
        description: "Zadaj odkaz na zvuk a platné hodnoty startMs / endMs.",
      },
      network_error: {
        title: "Chyba siete",
        description: "Server je nedostupný.",
      },
      unauthorized: {
        title: "Treba sa prihlásiť",
        description: "Prihlás sa, aby si mohol orezávať zvuk.",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Na tento nástroj nemáš oprávnenie.",
      },
      not_found: {
        title: "Zvuk sa nenašiel",
        description: "Zvukový súbor neexistuje alebo nie je tvoj.",
      },
      server_error: {
        title: "Chyba servera",
        description: "Pri orezávaní zvuku sa niečo pokazilo.",
      },
      unknown_error: {
        title: "Neznáma chyba",
        description: "Zvuk sa nepodarilo orezať.",
      },
      unsaved_changes: {
        title: "Neuložené zmeny",
        description: "Najprv ulož svoje zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Iná požiadavka toto zmenila v rovnakom čase.",
      },
      audioUnavailable:
        "Zvukový súbor sa nepodarilo otvoriť. Použi presnú audioUrl súboru, ktorý si tu vytvoril alebo nahral.",
      notAudio:
        "V tomto súbore nie je zvuk, ktorý nástroj vie prečítať. Použi MP3, M4A, WAV alebo video so zvukom.",
      boundsMissing:
        "Zadaj startMs alebo endMs, ak chceš vystrihnúť úsek. Ak chceš konvertovať celú zvukovú stopu, nastav format na mp3 alebo m4a.",
      endBeforeStart: "endMs musí byť väčšie ako startMs.",
      startPastEnd:
        "Začiatok {{start}} je na konci zvuku alebo za ním ({{duration}}).",
      endPastEnd: "Koniec {{end}} je za koncom zvuku ({{duration}}).",
      tooLong:
        "Orezaný zvuk by mal {{minutes}} minút. Limit je {{limit}} minút.",
      tooLarge: "Súbor má viac ako {{limit}} MB.",
      ffmpegMissing:
        "Orezávanie zvuku na tomto serveri ešte nie je nastavené (chýba ffmpeg).",
      trimFailed: "Zvuk sa nepodarilo orezať. Skús to znova.",
      storeFailed: "Orezaný zvuk sa nepodarilo uložiť. Skús to znova.",
    },
    success: {
      title: "Zvuk orezaný",
      description: "Tvoj orezaný zvuk je hotový.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Zadarmo",
    download: "Stiahnuť",
    trimming: "Orezávam tvoj zvuk...",
    copied: "Kópia streamu, bez straty kvality",
    reencoded: "Prekódované presne na vzorku",
  },
};
