import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    trim: "Potong",
    ai: "AI",
  },
  post: {
    title: "Potong Video",
    titleShort: "Potong Video",
    dynamicTitle: "Potong {{start}} ke {{end}}",
    description: "Potong video ke bagian yang Anda butuhkan. Gratis.",
    aiDescription:
      "Memotong klip video dengan presisi milidetik menggunakan startMs dan endMs. Menyalin aliran tanpa re-encode hanya jika kedua titik potong tepat pada keyframe MP4 H.264 tanpa B-frame; jika tidak, melakukan re-encode akurat per frame ke CFR H.264 + AAC stereo 48 kHz dengan faststart. Masukkan inputVideoUrl milik Anda. Maks. 30 menit. Gratis, tanpa AI. Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file.",
    inputVideoUrl: {
      label: "Video",
      description:
        "Tautan video Anda: klip yang dibuat atau diunggah di obrolan atau studio Anda.",
      placeholder: "/api/id-ID/vibe/agent/chat/threads/files/...mp4",
    },
    startMs: {
      label: "Mulai (ms)",
      description:
        "Waktu mulai dalam milidetik (mis. 1250 untuk 1,25 dtk). Kosongkan untuk mulai dari 0 ms.",
    },
    endMs: {
      label: "Akhir (ms)",
      description:
        "Waktu akhir dalam milidetik (mis. 4500 untuk 4,5 dtk). Kosongkan untuk menjaga sampai akhir video.",
    },
    reencode: {
      label: "Paksa re-encode",
      description:
        "Selalu re-encode akurat per frame ke H.264 + AAC meskipun potongan jatuh di keyframe.",
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Potong video",
      loadingText: "Memotong...",
    },
    response: {
      videoUrl: "Video terpotong",
      durationSeconds: "Durasi dalam detik",
      durationMs: "Durasi dalam milidetik",
      trimmedStartMs: "Mulai (ms)",
      trimmedEndMs: "Akhir (ms)",
      width: "Lebar",
      height: "Tinggi",
      reencoded: "Di-re-encode",
    },
    errors: {
      validation_failed: {
        title: "Periksa rentang pemotongan",
        description:
          "Berikan tautan video dan nilai startMs / endMs yang valid.",
      },
      network_error: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat menghubungi server.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk memotong video.",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Anda tidak memiliki izin untuk menggunakan alat ini.",
      },
      not_found: {
        title: "Video tidak ditemukan",
        description: "Video tidak ada atau bukan milik Anda.",
      },
      server_error: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan saat memotong video.",
      },
      unknown_error: {
        title: "Kesalahan tidak diketahui",
        description: "Video tidak dapat dipotong.",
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
        "Video tidak dapat dibuka. Gunakan videoUrl persis dari klip yang Anda buat atau unggah di sini.",
      notVideo: "File ini bukan video yang dapat dibaca. Gunakan klip MP4.",
      boundsMissing:
        "Berikan setidaknya startMs atau endMs untuk menentukan rentang pemotongan.",
      endBeforeStart: "endMs harus lebih besar dari startMs.",
      startPastEnd:
        "Mulai {{start}} berada pada atau melewati akhir video ({{duration}}).",
      endPastEnd: "Akhir {{end}} melewati durasi video ({{duration}}).",
      tooLong:
        "Klip yang dipotong akan berdurasi {{minutes}} menit. Batasnya {{limit}} menit.",
      tooLarge: "Ukuran video melebihi {{limit}} MB.",
      ffmpegMissing:
        "Pemotongan video belum disiapkan di server ini (ffmpeg tidak tersedia).",
      trimFailed: "Video tidak dapat dipotong. Coba lagi.",
      storeFailed: "Video yang dipotong tidak dapat disimpan. Coba lagi.",
    },
    success: {
      title: "Video dipotong",
      description: "Klip terpotong Anda sudah siap.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Gratis",
    download: "Unduh",
    trimming: "Memotong video Anda...",
    copied: "Salinan aliran tepat",
    reencoded: "Re-encode akurat per frame",
  },
};
