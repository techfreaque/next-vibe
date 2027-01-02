import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    concat: "Gabung",
    ai: "AI",
  },
  post: {
    title: "Gabungkan Klip Video",
    titleShort: "Gabungkan Video",
    dynamicTitle: "Gabungkan {{count}} klip",
    description:
      "Gabungkan klip Anda jadi satu video, dengan transisi jika mau. Gratis.",
    aiDescription:
      "Menggabungkan 1 sampai 20 klip video menjadi satu file MP4 sesuai urutan, atau mengenkode ulang satu klip untuk memperkecil ukurannya. Berikan videoUrls: nilai videoUrl persis dari klip yang dibuat di sini atau diunggah pengguna ini (atau tautan https publik; file milik orang lain ditolak). Klip MP4 yang cocok digabung tanpa turun kualitas; klip campuran, transisi, atau permintaan enkode ulang diubah ke H.264 CFR + AAC stereo 48 kHz dengan faststart. Opsi transition (none bawaan, crossfade, fadeToBlack) dan transitionDuration (0,1 sampai 5 detik, bawaan 0,5) menambahkan transisi video dan audio yang mulus antarklip serta memicu enkode ulang. Opsi quality (compact untuk gambar diam atau file terkecil, balanced bawaan, high), crf (0-51), dan fps (5-60) memicu enkode ulang. Total maksimal 30 menit. Gratis. Mengembalikan videoUrl, durationSeconds, clipCount, dan reencoded. Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file.",
    videoUrls: {
      label: "Klip sesuai urutan putar",
      description:
        "Satu tautan video per baris, klip pertama paling atas. Klipmu sendiri dari chat atau studio, atau tautan https publik.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    reencode: {
      label: "Enkode ulang video",
      description:
        "Buat ulang penanda waktu dan hasilkan MP4 dengan H.264. Jika hanya ada satu klip, klip selalu dienkode ulang.",
    },
    quality: {
      label: "Prasetel kualitas",
      description:
        "Opsional. compact menargetkan file kecil untuk video gambar diam atau narasi (10 fps, setelan gambar diam, audio 128k). balanced (bawaan) cocok untuk klip umum (audio 128k). high menjaga detail maksimal (audio 192k). Memilih nilai akan mengenkode ulang video.",
      options: {
        compact: "Ringkas (file terkecil, setelan gambar diam)",
        balanced: "Seimbang (video umum, bawaan)",
        high: "Tinggi (detail maksimal, audio 192k)",
      },
    },
    crf: {
      label: "Kualitas video (CRF)",
      description:
        "Nilai opsional dari 0 (tanpa rugi) sampai 51 (ukuran terkecil). Nilai bawaan mengikuti prasetel (30 untuk compact, 23 untuk balanced, 18 untuk high). Mengisi nilai ini akan mengenkode ulang video.",
    },
    fps: {
      label: "Frame per detik (FPS)",
      description:
        "Laju frame konstan opsional dari 5 sampai 60. Bawaannya mengikuti klip pertama (atau 10 fps untuk compact). Mengisi nilai ini akan mengenkode ulang video.",
    },
    transition: {
      label: "Transisi antarklip",
      description:
        "Opsional. none (bawaan) memotong langsung antarklip. crossfade memadukan satu klip ke klip berikutnya. fadeToBlack memudar ke hitam lalu muncul kembali. Memilih transisi akan mengenkode ulang video.",
      options: {
        none: "Tanpa transisi (potongan langsung, bawaan)",
        crossfade: "Crossfade",
        fadeToBlack: "Pudar ke hitam (Fade to black)",
      },
    },
    transitionDuration: {
      label: "Durasi transisi (detik)",
      description:
        "Durasi opsional setiap transisi dari 0,1 sampai 5 detik (bawaan 0,5). Dipendekkan otomatis untuk klip yang sangat singkat agar transisi tidak saling tumpang tindih.",
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Gabungkan klip",
      loadingText: "Menggabungkan...",
    },
    response: {
      videoUrl: "File gabungan",
      durationSeconds: "Durasi dalam detik",
      clipCount: "Klip digabung",
      reencoded: "Di-encode ulang",
    },
    errors: {
      validation_failed: {
        title: "Periksa klipmu",
        description: "Berikan 1 sampai 20 tautan klip.",
      },
      network_error: {
        title: "Kesalahan jaringan",
        description: "Server tidak bisa dihubungi.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menggabungkan klip video.",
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
        title: "Kesalahan tak dikenal",
        description: "Klip tidak bisa digabungkan.",
      },
      unsaved_changes: {
        title: "Perubahan belum disimpan",
        description: "Simpan dulu perubahanmu.",
      },
      conflict: {
        title: "Konflik",
        description: "Permintaan lain mengubah ini pada saat yang sama.",
      },
      clipUnavailable:
        "Klip {{position}} tidak bisa dibuka. Pakai videoUrl persis dari klip yang kamu buat atau unggah di sini.",
      notVideo:
        "Klip {{position}} bukan file video yang bisa dibaca alat ini. Pakai klip MP4.",
      stillImage:
        "Klip {{position}} adalah gambar diam, bukan video. Ubah dulu setiap gambar menjadi klip dengan image_audio_to_video, lalu gabungkan klipnya.",
      tooLong:
        "Video gabungan akan berdurasi {{minutes}} menit. Batasnya {{limit}} menit.",
      tooLarge:
        "Total klip lebih dari {{limit}} MB. Gabungkan lebih sedikit klip sekaligus.",
      ffmpegMissing:
        "Penggabungan video belum disiapkan di server ini (ffmpeg belum ada).",
      joinFailed:
        "Klip tidak bisa digabungkan. Coba lagi, atau gabungkan lebih sedikit klip.",
      storeFailed: "Video gabungan tidak bisa disimpan. Coba lagi.",
    },
    success: {
      title: "Video tergabung",
      description: "Klip-klipmu sekarang jadi satu video.",
    },
  },
  widget: {
    clips: "{{count}} klip",
    duration: "{{minutes}}:{{seconds}}",
    free: "Gratis",
    download: "Unduh",
    joining: "Menggabungkan klip-klipmu...",
    copied: "Digabung tanpa encode ulang",
    reencoded: "Di-encode ulang ke H.264 + AAC",
  },
};
