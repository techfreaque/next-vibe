import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    audio: "Audio",
    ai: "AI",
  },
  post: {
    title: "Ambil Audio dari Video",
    titleShort: "Ambil Audio",
    dynamicTitle: "Ambil audio sebagai {{format}}",
    description: "Simpan suara dari video sebagai file audio. Gratis.",
    aiDescription:
      "Menyimpan trek suara video sebagai file audio. Trek AAC (.m4a) atau MP3 (.mp3) disalin apa adanya tanpa penurunan kualitas; codec lain di-encode ulang ke AAC .m4a 192 kbps. Atur format ke mp3 jika file akan masuk ke concat_audio (hanya menggabungkan MP3), atau m4a agar selalu AAC. Berikan inputVideoUrl: URL persis video yang dibuat atau diunggah di sini (atau tautan https publik; file milik orang lain ditolak). Jika video tidak punya trek suara, alat ini memberi pesan yang jelas. Hingga 2 jam audio dan 500 MB video. Gratis, tanpa AI. Mengembalikan audioUrl, durationSeconds, codec, sourceCodec, dan reencoded. Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file.",
    inputVideoUrl: {
      label: "Video",
      description:
        "Tautan ke video Anda: klip yang Anda buat atau unggah di chat atau studio.",
      placeholder: "/api/id-ID/vibe/agent/chat/threads/files/...mp4",
    },
    format: {
      label: "Format audio",
      description:
        "Pertahankan trek asli, atau selalu tulis MP3 atau M4A (AAC).",
      options: {
        auto: "Pertahankan asli (AAC atau MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Ambil audio",
      loadingText: "Mengambil...",
    },
    response: {
      audioUrl: "File audio",
      durationSeconds: "Durasi dalam detik",
      codec: "Codec",
      sourceCodec: "Codec sumber",
      reencoded: "Di-encode ulang",
    },
    errors: {
      validation_failed: {
        title: "Periksa tautan video",
        description: "Berikan tautan video yang Anda buat atau unggah di sini.",
      },
      network_error: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat menghubungi server.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk mengambil audio.",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Anda tidak punya izin memakai alat ini.",
      },
      not_found: {
        title: "Video tidak ditemukan",
        description: "Video tidak ada atau bukan milik Anda.",
      },
      server_error: {
        title: "Kesalahan server",
        description: "Terjadi masalah saat mengambil audio.",
      },
      unknown_error: {
        title: "Kesalahan tidak dikenal",
        description: "Audio tidak dapat diambil.",
      },
      unsaved_changes: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan Anda terlebih dahulu.",
      },
      conflict: {
        title: "Konflik",
        description: "Permintaan lain mengubah ini pada waktu yang sama.",
      },
      videoUnavailable:
        "Video tidak bisa dibuka. Gunakan videoUrl persis dari klip yang Anda buat atau unggah di sini.",
      notVideo:
        "File ini bukan video yang bisa dibaca alat ini. Gunakan MP4 atau klip video lain.",
      noAudioTrack:
        "Video ini tidak punya trek suara, jadi tidak ada audio yang bisa diambil.",
      tooLong: "Trek suaranya {{minutes}} menit. Batasnya {{limit}} menit.",
      tooLarge: "Ukuran video lebih dari {{limit}} MB.",
      ffmpegMissing:
        "Pengambilan audio belum disiapkan di server ini (ffmpeg tidak ada).",
      extractFailed: "Audio tidak dapat diambil. Coba lagi.",
      storeFailed: "File audio tidak dapat disimpan. Coba lagi.",
    },
    success: {
      title: "Audio diambil",
      description: "File audio Anda sudah siap.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    free: "Gratis",
    download: "Unduh",
    extracting: "Mengambil trek suara...",
    copied: "Trek asli, tanpa penurunan kualitas",
    reencoded: "Di-encode ulang dari {{codec}}",
  },
};
