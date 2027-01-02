import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    audio: "Audio",
    ai: "AI",
  },
  post: {
    title: "Gambar + Audio jadi Video",
    titleShort: "Gambar + Audio",
    description:
      "Ubah gambar dan rekaman jadi video, untuk lagu, podcast, atau buku audio. Gratis.",
    aiDescription:
      "Mengubah satu gambar dan satu file audio menjadi video MP4: gambar tetap tampil selama audio berputar. Tanpa model video, tanpa biaya: file hanya digabungkan. Cocok untuk bab buku audio, podcast, atau lagu dengan sampul. Berikan imageUrl dan audioUrl: URL persis dari gambar dan file audio yang dibuat di sini atau diunggah pengguna ini (atau tautan https publik; file milik orang lain ditolak). Secara bawaan memakai prasetel ringkas untuk gambar diam (10 fps konstan, keyframe tertutup tiap 5 detik, AAC stereo 48 kHz 128 kbps, faststart) agar ukuran file kecil dan lancar diputar di ponsel. Opsi quality (compact, balanced, high), crf (0-51), dan fps (5-60) mengatur keseimbangan ukuran dan ketajaman. Maksimal 2 jam; gambar besar diperkecil ke 1920 px. Gratis. Mengembalikan videoUrl, durationSeconds, width, dan height. Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file.",
    imageUrl: {
      label: "Gambar",
      description:
        "Tautan gambar yang akan ditampilkan. Hanya gambarmu sendiri: dibuat atau diunggah di chat-mu atau di studio. Tautan https publik juga bisa.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Tautan trek suara. Durasi video persis sama dengan audio ini. Tautan https publik juga bisa.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    quality: {
      label: "Prasetel kualitas",
      description:
        "Opsional. compact (bawaan) menghasilkan file kecil untuk gambar diam (10 fps, audio 128k). balanced memakai 12 fps dan audio 160k. high memakai 25 fps dan audio 192k.",
      options: {
        compact: "Ringkas (file terkecil, bawaan)",
        balanced: "Seimbang (gambar lebih tajam, audio 160k)",
        high: "Tinggi (25 fps, audio 192k)",
      },
    },
    crf: {
      label: "Kualitas video (CRF)",
      description:
        "Nilai opsional dari 0 (tanpa rugi) sampai 51 (ukuran terkecil). Nilai bawaan mengikuti prasetel (30 untuk compact, 26 untuk balanced, 22 untuk high).",
    },
    fps: {
      label: "Frame per detik (FPS)",
      description:
        "Laju frame konstan opsional dari 5 sampai 60. Nilai bawaan mengikuti prasetel (10 untuk compact, 12 untuk balanced, 25 untuk high).",
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Buat video",
      loadingText: "Membuat video...",
    },
    response: {
      videoUrl: "Video",
      durationSeconds: "Durasi dalam detik",
      width: "Lebar",
      height: "Tinggi",
    },
    errors: {
      validation_failed: {
        title: "Periksa file-mu",
        description: "Berikan satu tautan gambar dan satu tautan audio.",
      },
      network_error: {
        title: "Kesalahan jaringan",
        description: "Server tidak bisa dihubungi.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk membuat video.",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Kamu tidak punya izin memakai alat ini.",
      },
      not_found: {
        title: "File tidak ditemukan",
        description: "Gambar atau audionya tidak ada atau bukan milikmu.",
      },
      server_error: {
        title: "Kesalahan server",
        description: "Ada yang rusak saat membuat video.",
      },
      unknown_error: {
        title: "Kesalahan tak dikenal",
        description: "Video tidak bisa dibuat.",
      },
      unsaved_changes: {
        title: "Perubahan belum disimpan",
        description: "Simpan dulu perubahanmu.",
      },
      conflict: {
        title: "Konflik",
        description: "Permintaan lain mengubah ini pada saat yang sama.",
      },
      imageUnavailable:
        "Gambar tidak bisa dibuka. Pakai URL persis dari gambar yang kamu buat atau unggah di sini.",
      audioUnavailable:
        "Audio tidak bisa dibuka. Pakai URL persis dari file audio yang kamu buat atau unggah di sini.",
      notImage: "File gambar bukan gambar diam. Pakai PNG, JPEG, atau WebP.",
      notAudio: "File audio tidak punya trek suara yang bisa dibaca alat ini.",
      imageTooLarge: "Gambar lebih besar dari {{limit}} MB.",
      audioTooLarge: "Audio lebih besar dari {{limit}} MB.",
      tooLong:
        "Audionya berdurasi {{minutes}} menit. Batasnya {{limit}} menit.",
      ffmpegMissing:
        "Pembuatan video belum disiapkan di server ini (ffmpeg belum ada).",
      muxFailed: "Video tidak bisa dibuat. Coba lagi.",
      storeFailed: "Video tidak bisa disimpan. Coba lagi.",
    },
    success: {
      title: "Video siap",
      description: "Gambar dan audiomu sekarang jadi satu video.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Gratis",
    download: "Unduh",
    working: "Membuat videomu...",
  },
};
