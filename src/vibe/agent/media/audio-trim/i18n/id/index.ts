import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    trim: "Potong",
    ai: "AI",
  },
  post: {
    title: "Potong Audio",
    titleShort: "Potong Audio",
    dynamicTitle: "Potong {{start}} sampai {{end}}",
    description:
      "Potong rekaman ke bagian yang Anda butuhkan, atau ubah ke MP3. Gratis.",
    aiDescription:
      "Memotong file audio ke rentang waktu dengan startMs dan endMs (milidetik dari awal; 90 detik = 90000). File AAC (.m4a) dan MP3 dipotong dengan salin stream tanpa penurunan kualitas, akurat hingga satu frame audio (sekitar 25 ms); codec lain, reencode=true, atau perubahan format di-encode ulang akurat per sampel ke AAC .m4a atau MP3 192 kbps. Atur format ke mp3 jika hasilnya masuk ke concat_audio (hanya menggabungkan MP3). Berikan inputAudioUrl: audioUrl persis dari file yang dibuat atau diunggah di sini (atau tautan https publik; file milik orang lain ditolak). Video juga bisa: trek suaranya yang dipotong. Untuk memotong, isi startMs (default 0), endMs (default akhir file), atau keduanya. Untuk mengonversi seluruh trek, pilih mp3 atau m4a di format dan kosongkan kedua waktu. Maksimal 2 jam. Gratis, tanpa AI. Mengembalikan audioUrl, durationSeconds, durationMs, trimmedStartMs, trimmedEndMs, codec, dan reencoded. Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file.",
    inputAudioUrl: {
      label: "Audio",
      description:
        "Tautan ke file audio Anda: suara, musik, atau trek suara dari chat atau studio.",
      placeholder: "/api/id-ID/vibe/agent/chat/threads/files/...mp3",
    },
    startMs: {
      label: "Awal (ms)",
      description:
        "Awal dalam milidetik (mis. 12500 untuk 12,5 detik). Kosongkan untuk mulai dari 0.",
    },
    endMs: {
      label: "Akhir (ms)",
      description:
        "Akhir dalam milidetik (mis. 95000 untuk 1:35). Kosongkan untuk sampai akhir.",
    },
    format: {
      label: "Format audio",
      description:
        "Pertahankan codec asli, atau selalu tulis MP3 atau M4A (AAC).",
      options: {
        auto: "Pertahankan asli (AAC atau MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    reencode: {
      label: "Potongan akurat per sampel",
      description:
        "Encode ulang agar potongan jatuh tepat di milidetik itu, bukan di frame audio terdekat.",
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Potong audio",
      loadingText: "Memotong...",
    },
    response: {
      audioUrl: "Audio terpotong",
      durationSeconds: "Durasi dalam detik",
      durationMs: "Durasi dalam milidetik",
      trimmedStartMs: "Awal (ms)",
      trimmedEndMs: "Akhir (ms)",
      codec: "Codec",
      reencoded: "Di-encode ulang",
    },
    errors: {
      validation_failed: {
        title: "Periksa rentang potong",
        description:
          "Berikan tautan audio dan nilai startMs / endMs yang valid.",
      },
      network_error: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat menghubungi server.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk memotong audio.",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Anda tidak punya izin memakai alat ini.",
      },
      not_found: {
        title: "Audio tidak ditemukan",
        description: "File audio tidak ada atau bukan milik Anda.",
      },
      server_error: {
        title: "Kesalahan server",
        description: "Terjadi masalah saat memotong audio.",
      },
      unknown_error: {
        title: "Kesalahan tidak dikenal",
        description: "Audio tidak dapat dipotong.",
      },
      unsaved_changes: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan Anda terlebih dahulu.",
      },
      conflict: {
        title: "Konflik",
        description: "Permintaan lain mengubah ini pada waktu yang sama.",
      },
      audioUnavailable:
        "File audio tidak bisa dibuka. Gunakan audioUrl persis dari file yang Anda buat atau unggah di sini.",
      notAudio:
        "File ini tidak berisi suara yang bisa dibaca alat ini. Gunakan MP3, M4A, WAV, atau video bersuara.",
      boundsMissing:
        "Isi startMs atau endMs untuk memotong bagian tertentu. Untuk mengonversi seluruh trek, pilih mp3 atau m4a pada format.",
      endBeforeStart: "endMs harus lebih besar dari startMs.",
      startPastEnd:
        "Awal {{start}} berada di akhir audio atau sesudahnya ({{duration}}).",
      endPastEnd: "Akhir {{end}} melewati akhir audio ({{duration}}).",
      tooLong:
        "Audio hasil potongan akan berdurasi {{minutes}} menit. Batasnya {{limit}} menit.",
      tooLarge: "Ukuran file lebih dari {{limit}} MB.",
      ffmpegMissing:
        "Pemotongan audio belum disiapkan di server ini (ffmpeg tidak ada).",
      trimFailed: "Audio tidak dapat dipotong. Coba lagi.",
      storeFailed: "Audio terpotong tidak dapat disimpan. Coba lagi.",
    },
    success: {
      title: "Audio terpotong",
      description: "Audio terpotong Anda sudah siap.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Gratis",
    download: "Unduh",
    trimming: "Memotong audio Anda...",
    copied: "Salin stream, tanpa penurunan kualitas",
    reencoded: "Di-encode ulang akurat per sampel",
  },
};
