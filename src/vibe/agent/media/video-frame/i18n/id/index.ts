import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    frame: "Frame",
    image: "Gambar",
  },
  post: {
    title: "Simpan frame dari video",
    titleShort: "Frame video",
    dynamicTitleAt: "Frame di {{timestamp}}",
    dynamicTitleFirst: "Frame pertama",
    description:
      "Simpan satu frame video sebagai gambar, misalnya untuk memulai klip berikutnya. Gratis.",
    aiDescription:
      "Menyimpan satu frame video sebagai gambar: frame terakhir (default), frame pertama, atau frame pada waktu tertentu. Frame terakhir jadi frame awal klip generate_video berikutnya, sehingga klip tersambung menjadi adegan yang lebih panjang. Kirim videoUrl: videoUrl persis dari klip yang dibuat di sini atau diunggah pengguna ini (atau tautan https publik; file orang lain ditolak). Opsional position (last, first, timestamp), timestamp (detik atau m:ss, mis. 14.9 atau 0:14.9) dan format (webp default, jpeg, png tanpa kehilangan kualitas). Gratis, tanpa AI. Mengembalikan imageUrl (bisa dipakai sebagai frameReferences [{url, role: first}] di generate_video), timestampSeconds, videoDurationSeconds, width dan height. Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file.",
    videoUrl: {
      label: "Video",
      description:
        "Tautan ke videomu: klip yang kamu buat atau unggah di chat atau studio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    position: {
      label: "Frame",
      description:
        "Frame terakhir membuka klip berikutnya. Frame pertama menunjukkan awal. Waktu mengambil frame pada detik yang kamu isi.",
      options: {
        last: "Frame terakhir",
        first: "Frame pertama",
        timestamp: "Pada waktu tertentu",
      },
    },
    timestamp: {
      label: "Waktu",
      description: "Detik atau menit:detik, mis. 14,9 atau 0:14,9.",
      placeholder: "0:14.9",
    },
    format: {
      label: "Format gambar",
      description:
        "WebP berukuran kecil. PNG menjaga setiap piksel. JPEG bisa dibuka di mana saja.",
      options: {
        webp: "WebP (lebih kecil)",
        png: "PNG (tanpa kehilangan kualitas)",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Simpan frame",
      loadingText: "Menyimpan frame...",
    },
    response: {
      imageUrl: "Gambar frame",
      timestampSeconds: "Diambil pada (detik)",
      videoDurationSeconds: "Durasi video (detik)",
      width: "Lebar",
      height: "Tinggi",
    },
    errors: {
      validation_failed: {
        title: "Periksa isianmu",
        description: "Isi tautan video dan waktu yang valid.",
      },
      network_error: {
        title: "Kesalahan jaringan",
        description: "Server tidak bisa dihubungi.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menyimpan frame video.",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Kamu tidak punya izin memakai alat ini.",
      },
      not_found: {
        title: "Video tidak ditemukan",
        description: "Video tidak ada atau bukan milikmu.",
      },
      server_error: {
        title: "Kesalahan server",
        description: "Terjadi masalah saat menyimpan frame.",
      },
      unknown_error: {
        title: "Kesalahan tidak dikenal",
        description: "Frame tidak bisa disimpan.",
      },
      unsaved_changes: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahanmu dulu.",
      },
      conflict: {
        title: "Konflik",
        description: "Permintaan lain mengubah ini pada saat yang sama.",
      },
      videoUnavailable:
        "Video tidak bisa dibuka. Pakai videoUrl persis dari klip yang dibuat atau diunggah di sini.",
      notVideo:
        "File ini bukan video yang bisa dibaca alat ini. Pakai klip MP4.",
      badTimestamp:
        "{{timestamp}} bukan waktu yang valid. Pakai detik atau menit:detik, mis. 14,9 atau 0:14,9.",
      timestampMissing:
        "Isi waktu, mis. 0:14,9, atau pilih frame pertama atau terakhir.",
      pastEnd:
        "{{timestamp}} ada setelah akhir video. Durasi video {{duration}}.",
      tooLarge: "Video lebih besar dari {{limit}} MB.",
      ffmpegMissing:
        "Ekspor frame belum disiapkan di server ini (ffmpeg tidak ada).",
      extractFailed: "Frame tidak bisa dibaca dari video ini. Coba lagi.",
      storeFailed: "Frame tidak bisa disimpan. Coba lagi.",
    },
    success: {
      title: "Frame tersimpan",
      description: "Frame tersimpan sebagai gambar.",
    },
  },
  widget: {
    saveFrame: "Simpan frame",
    saveFrameHint:
      "Simpan frame terakhir, frame pertama atau frame pada waktu tertentu sebagai gambar",
    takenAt: "Pada {{timestamp}} dari {{duration}}",
    size: "{{width}} x {{height}}",
    free: "Gratis",
    download: "Unduh",
    extracting: "Membaca frame...",
    useAsStart: "Mulai klip baru dengannya",
  },
};
