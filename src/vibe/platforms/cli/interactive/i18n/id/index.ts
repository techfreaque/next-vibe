import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  capture: {
    title: "Ambil tampilan sesi interaktif",
    titleShort: "Ambil tampilan",
    description:
      "Baca tampilan terkini dari sesi interaktif vibe yang sedang berjalan",
    form: {
      fields: {
        pid: {
          label: "PID sesi",
          description:
            "PID sesi interaktif. Terdeteksi otomatis jika dikosongkan.",
        },
      },
    },
    response: {
      fields: {
        content: "Isi tampilan",
        logs: "Log kesalahan",
        pid: "PID sesi",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Perlu autentikasi",
      },
      server: {
        title: "Kesalahan server",
        description: "Kesalahan internal server",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ada sesi",
        description: "Tidak ada sesi interaktif yang aktif",
        noSession:
          "Tidak ada sesi interaktif yang berjalan. Mulai dengan: vibe <alias> -i --agent-control",
        deadSession: "Sesi dengan PID {{pid}} sudah berhenti.",
        frameNotFound:
          "Tampilan sesi {{pid}} belum tersedia. Tunggu sebentar, lalu coba lagi.",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik sesi",
      },
    },
    success: {
      title: "Tampilan diambil",
      description: "Tampilan terkini berhasil diambil",
    },
  },
  sendKeys: {
    title: "Kirim input tombol ke sesi interaktif",
    titleShort: "Kirim input tombol",
    description:
      "Kirim input tombol ke sesi interaktif vibe yang sedang berjalan, lalu tampilkan hasilnya",
    form: {
      fields: {
        keys: {
          label: "Tombol",
          description:
            "Tombol yang akan dikirim: Enter, Tab, Escape, Up, Down, Left, Right, Backspace, Space, atau teks apa adanya",
        },
        pid: {
          label: "PID sesi",
          description:
            "PID sesi interaktif. Terdeteksi otomatis jika dikosongkan.",
        },
        waitMs: {
          label: "Waktu tunggu (ms)",
          description:
            "Waktu tunggu dalam milidetik setelah mengirim input tombol, sebelum membaca tampilan. Bawaan: 500.",
        },
      },
    },
    response: {
      fields: {
        content: "Isi tampilan",
        logs: "Log kesalahan",
        pid: "PID sesi",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Perlu autentikasi",
      },
      server: {
        title: "Kesalahan server",
        description: "Kesalahan internal server",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ada sesi",
        description: "Tidak ada sesi interaktif yang aktif",
        noSession:
          "Tidak ada sesi interaktif yang berjalan. Mulai dengan: vibe <alias> -i --agent-control",
        deadSession: "Sesi dengan PID {{pid}} sudah berhenti.",
        keysNotFound:
          "Sesi {{pid}} belum bisa menerima input tombol. Tunggu sebentar, lalu coba lagi.",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik sesi",
      },
    },
    success: {
      title: "Input tombol terkirim",
      description: "Input tombol terkirim dan tampilan diperbarui",
    },
  },
};
