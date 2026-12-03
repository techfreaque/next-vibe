import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengguna",

  post: {
    title: "Pengingat verifikasi email",
    titleShort: "Pengingat verifikasi",
    description:
      "Kirim satu pengingat ke akun yang belum mengonfirmasi email setelah 24 jam sejak mendaftar. Pengguna perlu mengonfirmasi email untuk mendapat kredit gratis.",
    tag: "Pengingat verifikasi",
    container: {
      title: "Pengingat verifikasi email",
      description:
        "Akun yang dibuat 24–25 jam lalu dan belum mengonfirmasi email",
    },
    fields: {
      batchSize: {
        label: "Batas per eksekusi",
        description: "Jumlah maksimum pengingat setiap kali tugas dijalankan",
      },
      dryRun: {
        label: "Simulasi",
        description: "Hitung jumlah penerima pengingat tanpa mengirim email",
      },
    },
    response: {
      candidates: "Akun yang belum terverifikasi dalam rentang ini",
      sent: "Pengingat terkirim",
      skipped: "Dilewati",
      failed: "Gagal",
    },
    errors: {
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Hanya admin yang dapat mengirim pengingat verifikasi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengirim pengingat verifikasi",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang penyebabnya belum diketahui",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Pengaturan pengingat tidak valid",
      },
    },
    success: {
      title: "Pengingat selesai diproses",
      description: "Pengingat verifikasi email selesai diproses",
    },
  },
  task: {
    name: "Pengingat verifikasi email",
    description:
      "Setiap jam, kirim satu pengingat ke akun yang belum mengonfirmasi email setelah 24 jam sejak mendaftar",
  },
};
