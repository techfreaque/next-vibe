import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    unexpectedError: "Terjadi kesalahan tak terduga ({{error}}). Coba lagi.",
    modelNotResolved:
      "Model untuk utas ini tidak ditemukan, sehingga stream tidak bisa dilanjutkan.",
  },
  post: {
    title: "Lanjutkan utas",
    titleShort: "Lanjutkan utas",
    description:
      "Lanjutkan utas setelah tugas asinkron selesai (callbackMode=wait atau wakeUp). TaskCompletion.handle menjadwalkannya sebagai tugas cron satu kali. Cron pulse menjalankannya di instans yang sesuai.",
    fields: {
      threadId: {
        title: "ID utas",
        description: "UUID utas yang akan dilanjutkan.",
      },
      favoriteId: {
        title: "ID favorit",
        description: "Favorit tersimpan yang menjadi sumber model dan skill.",
      },
      modelId: {
        title: "ID model",
        description: "Model AI untuk giliran yang dilanjutkan.",
      },
      skillId: {
        title: "ID skill",
        description: "Skill atau persona untuk giliran yang dilanjutkan.",
      },
      callbackMode: {
        title: "Mode callback",
        description:
          "Pilih wait atau wakeUp untuk menentukan cara utas dilanjutkan.",
      },
      wakeUpToolMessageId: {
        title: "ID pesan alat",
        description:
          "ID pesan pemanggilan alat asli yang sudah dilengkapi hasilnya.",
      },
      wakeUpTaskId: {
        title: "ID tugas WakeUp",
        description:
          "Tugas cron wakeUp asal, yang dihapus setelah utas dilanjutkan.",
      },
      resumeTaskId: {
        title: "ID tugas pelanjutan",
        description:
          "Tugas cron untuk melanjutkan utas. Tugas ini dihapus setelah utas dilanjutkan.",
      },
      resumed: {
        title: "Dilanjutkan",
        description: "Menunjukkan apakah utas berhasil dilanjutkan.",
      },
      lastAiMessageId: {
        title: "ID pesan AI terakhir",
        description: "UUID pesan asisten terakhir yang dihasilkan.",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description:
          "Parameter tidak valid. threadId harus berupa UUID yang valid.",
      },
      unauthorized: {
        title: "Akses ditolak",
        description: "Perlu autentikasi.",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Utas atau model tidak ditemukan.",
      },
      internal: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal saat melanjutkan stream.",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan.",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga.",
      },
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Terjadi konflik dengan perubahan yang belum disimpan.",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik.",
      },
    },
    success: {
      title: "Utas dilanjutkan",
      description: "Utas AI berhasil dilanjutkan.",
    },
  },
};
