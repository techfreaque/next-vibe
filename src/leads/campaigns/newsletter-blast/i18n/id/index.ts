import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Buletin",
  post: {
    title: "Kirim buletin massal",
    titleShort: "Kirim buletin",
    description:
      "Kirim satu edisi buletin hanya ke penerima yang sudah mengonfirmasi persetujuan. Simulasi menampilkan jumlah penerima per bahasa. Kirim sekarang langsung mengirim edisi ini saja.",
    container: {
      title: "Kirim buletin massal",
      description:
        "Khusus penerima yang sudah setuju. Hitung, masukkan ke antrean, lalu kirim.",
    },
    fields: {
      dryRun: {
        label: "Simulasi",
        description:
          "Hitung penerima yang sudah setuju untuk tiap bahasa. Simulasi tidak menyimpan data atau mengirim email.",
      },
      send: {
        label: "Kirim sekarang",
        description:
          "Langsung kirim buletin ini ke penerima yang sudah setuju. Kampanye lain tetap dalam antrean.",
      },
    },
    response: {
      audience: "Penerima yang sudah setuju",
      byLocale: "Penerima per bahasa",
      scheduled: "Baru masuk antrean",
      alreadyPending: "Sudah masuk antrean",
      cancelled: "Dibatalkan (belum setuju)",
      alreadySent: "Dilewati (sudah menerima)",
      duplicates: "Entri duplikat dibatalkan",
      errors: "Kesalahan",
      sent: "Terkirim",
      sendSkipped: "Dilewati saat pengiriman (sudah menerima)",
      sendFailed: "Gagal dikirim",
    },
    success: {
      title: "Buletin masuk antrean",
      description:
        "Penerima yang sudah setuju masuk antrean. Aktifkan Kirim sekarang agar buletin langsung dikirim dalam proses ini.",
    },
  },
  errors: {
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk untuk mengirim buletin massal.",
    },
    forbidden: {
      title: "Tindakan tidak diizinkan",
      description: "Hanya admin yang dapat mengirim buletin massal.",
    },
    server: {
      title: "Terjadi kesalahan",
      description: "Pengiriman buletin massal gagal dijalankan. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tidak diketahui",
      description: "Terjadi kesalahan tak terduga.",
    },
    validation: {
      title: "Masukan tidak valid",
      description: "Periksa permintaan lalu coba lagi.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya yang diminta tidak ditemukan.",
    },
    conflict: {
      title: "Konflik",
      description: "Tindakan ini tidak sesuai dengan status saat ini.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Terjadi kesalahan jaringan. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan.",
    },
  },
};
