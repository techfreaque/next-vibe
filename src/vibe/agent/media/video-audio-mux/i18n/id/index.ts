import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    audio: "Audio",
    ai: "AI",
  },
  post: {
    title: "Video + Audio Mux",
    titleShort: "Video + Audio",
    description:
      "Tambahkan musik atau suara ke video, atau ganti suaranya. Gratis.",
    aiDescription:
      "Menggabungkan satu klip video dan satu trek audio menjadi satu MP4 (H.264 + AAC stereo 48 kHz dengan faststart). Gunakan untuk menambahkan musik atau narasi pada klip bisu, atau mengganti/mencampur audio video asli. Masukkan inputVideoUrl dan audioUrl milik Anda. Opsi: audioMode (replace/mix), audioVolume (0-4), videoAudioVolume (0-4), audioFit (trim/loop). Maks. 30 menit. Gratis, tanpa AI. Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file.",
    inputVideoUrl: {
      label: "Video",
      description:
        "Tautan klip video Anda: file yang dibuat atau diunggah di obrolan atau studio.",
      placeholder: "/api/id-ID/vibe/agent/chat/threads/files/...mp4",
    },
    audioUrl: {
      label: "Audio",
      description: "Tautan trek audio Anda (musik, narasi, atau efek suara).",
      placeholder: "/api/id-ID/vibe/agent/chat/threads/files/...mp3",
    },
    audioMode: {
      label: "Mode audio",
      description:
        "Ganti menghapus suara video yang ada. Campur memadukan audio baru dengan suara asli video.",
      options: {
        replace: "Ganti audio video (default)",
        mix: "Campur dengan audio video yang ada",
      },
    },
    audioFit: {
      label: "Sesuaikan audio ke video",
      description:
        "Potong memotong audio yang lebih panjang (atau menambah hening). Ulang memutar ulang audio pendek hingga video berakhir.",
      options: {
        trim: "Potong / isi sesuai durasi video (default)",
        loop: "Ulang audio untuk memenuhi video",
      },
    },
    audioVolume: {
      label: "Volume audio tambahan",
      description:
        "Pengali volume untuk trek audio yang ditambahkan (0 sampai 4, default 1.0, mis. 0.3 untuk musik latar).",
    },
    videoAudioVolume: {
      label: "Volume audio video asli",
      description:
        "Pengali volume untuk audio asli video saat mencampur (0 sampai 4, default 1.0).",
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Gabungkan video & audio",
      loadingText: "Menggabungkan...",
    },
    response: {
      videoUrl: "Video gabungan",
      durationSeconds: "Durasi dalam detik",
      width: "Lebar",
      height: "Tinggi",
      appliedAudioMode: "Mode audio",
      mixedExistingAudio: "Dicampur dengan audio asli",
      reencodedVideo: "Video di-re-encode",
    },
    errors: {
      validation_failed: {
        title: "Periksa file Anda",
        description:
          "Berikan satu tautan video, satu tautan audio, dan opsi yang valid.",
      },
      network_error: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat menghubungi server.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menggabungkan video dan audio.",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Anda tidak memiliki izin untuk menggunakan alat ini.",
      },
      not_found: {
        title: "File tidak ditemukan",
        description: "File video atau audio tidak ada atau bukan milik Anda.",
      },
      server_error: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan saat menggabungkan video dan audio.",
      },
      unknown_error: {
        title: "Kesalahan tidak diketahui",
        description: "Video dan audio tidak dapat digabungkan.",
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
        "Video tidak dapat dibuka. Gunakan URL persis dari video yang Anda buat atau unggah di sini.",
      audioUnavailable:
        "Audio tidak dapat dibuka. Gunakan URL persis dari file audio yang Anda buat atau unggah di sini.",
      notVideo: "File video bukan video yang dapat dibaca. Gunakan klip MP4.",
      notAudio: "File audio tidak memiliki trek suara yang dapat dibaca.",
      videoTooLarge: "Ukuran video melebihi {{limit}} MB.",
      audioTooLarge: "Ukuran audio melebihi {{limit}} MB.",
      tooLong: "Video berdurasi {{minutes}} menit. Batasnya {{limit}} menit.",
      ffmpegMissing:
        "Penggabungan video belum disiapkan di server ini (ffmpeg tidak tersedia).",
      muxFailed: "Video dan audio tidak dapat digabungkan. Coba lagi.",
      storeFailed: "Video gabungan tidak dapat disimpan. Coba lagi.",
    },
    success: {
      title: "Video siap",
      description: "Video dan audio Anda kini telah digabungkan.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Gratis",
    download: "Unduh",
    working: "Menggabungkan video dan audio...",
    replaced: "Trek audio ditambahkan (AAC)",
    mixed: "Dicampur dengan audio asli (AAC)",
  },
};
