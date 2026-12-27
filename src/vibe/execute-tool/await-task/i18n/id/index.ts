import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    awaitTask: "Tunggu tugas",
  },
  post: {
    title: "Tunggu tugas",
    titleShort: "Tunggu tugas",
    description:
      "Tunggu tugas yang sudah dikirim ke latar belakang. Jika tugas sudah selesai, hasil langsung tersedia. Jika belum, stream AI dijeda sampai tugas selesai.",
    fields: {
      taskId: {
        label: "ID tugas",
        description:
          "ID tugas yang dikembalikan oleh execute-tool (mode detach atau wakeUp).",
      },
      status: {
        title: "Status",
        description: "Status tugas saat ini.",
      },
      result: {
        title: "Hasil",
        description: "Keluaran alat (tersedia setelah tugas selesai).",
      },
      waiting: {
        title: "Menunggu",
        description: "Bernilai true ketika stream dijeda untuk menunggu tugas.",
      },
      originalToolName: {
        title: "Alat",
        description: "Alat yang dijalankan di latar belakang.",
      },
      originalArgs: {
        title: "Argumen",
        description:
          "Argumen masukan untuk alat yang dijalankan di latar belakang.",
      },
    },
    dynamicTitle: "Tunggu: {{toolName}}",
    widget: {
      noToolName: "Nama alat tidak tersedia.",
      resolving: "Mencari alat…",
      unknownTool: "Alat tidak dikenal: {{toolName}}",
    },
    status: {
      waiting: "Menunggu",
      complete: "Selesai",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "taskId tidak valid",
      },
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Gagal mendaftarkan pemantau penyelesaian tugas",
      },
      ownRun: {
        title:
          "Tugas ini adalah proses yang sedang kamu kerjakan. Tugas selesai saat kamu memberi jawaban akhir, jadi tidak ada yang perlu ditunggu. Selesaikan pekerjaanmu lalu jawab.",
      },
      notOwner: {
        title:
          "Tugas ini milik pengguna atau proses lain. Kamu hanya bisa menunggu tugasmu sendiri.",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk menunggu tugas ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tugas tidak ditemukan",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik status tugas",
      },
    },
    success: {
      title: "Selesai",
      description: "Tugas selesai",
    },
  },
};
