import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    concat: "Gabung",
    ai: "AI",
  },
  post: {
    title: "Gabungkan klip audio",
    titleShort: "Gabung audio",
    dynamicTitle: "Gabungkan {{count}} klip",
    description:
      "Gabungkan beberapa klip MP3 jadi satu file, untuk buku audio atau cerita panjang. Gratis.",
    aiDescription:
      "Menggabungkan 2 sampai 50 klip MP3 menjadi satu file MP3 sesuai urutan yang diberikan. Cocok untuk menyatukan beberapa bagian text-to-speech menjadi satu buku audio atau cerita. Kirim audioUrls: nilai audioUrl persis dari klip yang dibuat di sini atau diunggah pengguna ini (atau tautan https publik; file milik orang lain ditolak). Semua klip harus punya sample rate dan jumlah kanal yang sama; klip dari suara yang sama selalu begitu. Gratis. Mengembalikan audioUrl, durationSeconds, dan clipCount. Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file.",
    form: {
      title: "Gabungkan audio",
      description: "Tempel tautan klip sesuai urutan putar",
    },
    audioUrls: {
      label: "Klip sesuai urutan putar",
      description:
        "Satu tautan MP3 per baris, klip pertama di atas. Hanya klip milikmu: file yang dibuat atau diunggah di chat atau studio-mu. Tautan https publik juga bisa.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Gabungkan klip",
      loadingText: "Menggabungkan...",
    },
    response: {
      audioUrl: "File gabungan",
      durationSeconds: "Durasi dalam detik",
      clipCount: "Klip digabung",
    },
    errors: {
      validation_failed: {
        title: "Periksa klip",
        description: "Berikan 2 sampai 50 tautan klip.",
      },
      network_error: {
        title: "Kesalahan jaringan",
        description: "Server tidak bisa dihubungi.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menggabungkan klip audio.",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Kamu tidak punya izin memakai alat ini.",
      },
      not_found: {
        title: "Klip tidak ditemukan",
        description: "Salah satu klip tidak ada atau bukan milikmu.",
      },
      server_error: {
        title: "Kesalahan server",
        description: "Ada yang rusak saat menggabungkan klip.",
      },
      unknown_error: {
        title: "Kesalahan tidak dikenal",
        description: "Klip tidak bisa digabungkan.",
      },
      unsaved_changes: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahanmu dulu.",
      },
      conflict: {
        title: "Konflik",
        description: "Permintaan lain mengubah ini pada saat yang sama.",
      },
      clipUnavailable:
        "Klip {{position}} tidak bisa dibuka. Pakai audioUrl persis dari klip yang kamu buat atau unggah di sini.",
      notMp3:
        "Klip {{position}} bukan file MP3. Hanya klip MP3 yang bisa digabungkan.",
      formatMismatch:
        "Klip {{position}} berformat {{found}}, klip 1 berformat {{expected}}. Gabungkan hanya klip dengan format sama, misalnya dari suara yang sama.",
      tooLong:
        "File gabungan akan berdurasi {{minutes}} menit. Batasnya {{limit}} menit.",
      tooLarge:
        "Total klip lebih dari {{limit}} MB. Gabungkan lebih sedikit klip sekaligus.",
      storeFailed: "File gabungan tidak bisa disimpan. Coba lagi.",
    },
    success: {
      title: "Audio digabung",
      description: "Klip-klipmu sekarang jadi satu file.",
    },
  },
  widget: {
    format: "{{rate}} Hz, {{channels}}",
    mono: "mono",
    stereo: "stereo",
    clips: "{{count}} klip",
    duration: "{{minutes}}:{{seconds}}",
    free: "Gratis",
    download: "Unduh",
    joining: "Menggabungkan klip-klipmu...",
  },
};
