import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    streaming: "Streaming",
  },
  get: {
    title: "Lanjutkan balasan samaran",
    titleShort: "Lanjutkan balasan",
    description:
      "Ambil pesan samaran tertunda yang selesai saat koneksi terputus",
    container: {
      title: "Pengiriman tertunda",
      description: "Periksa balasan samaran yang belum terkirim di utas ini",
    },
    threadId: {
      label: "ID utas",
      description: "ID utas samaran yang akan dilanjutkan",
    },
    onlySettled: {
      label: "Hanya jawaban yang selesai",
      description:
        "Selama jawaban masih berjalan, kembalikan statusnya saja tanpa pesan",
    },
    response: {
      deliveryId: "ID pengiriman",
      streamingState: "Status streaming",
      messages: "Pesan terkirim",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data permintaan tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unauthorized: {
        title: "Tidak diizinkan",
        description: "Autentikasi diperlukan untuk melanjutkan balasan",
      },
      forbidden: {
        title: "Dilarang",
        description: "Anda hanya dapat melanjutkan utas samaran Anda sendiri",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada pengiriman tertunda yang ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengambil pengiriman tertunda",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Anda memiliki perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat melanjutkan",
      },
    },
    success: {
      title: "Pengiriman diambil",
      description: "Status balasan samaran tertunda berhasil diambil",
    },
  },
  post: {
    title: "Konfirmasi pengiriman samaran",
    titleShort: "Konfirmasi pengiriman",
    description: "Konfirmasi penerimaan balasan samaran dan hapus dari server",
    container: {
      title: "Konfirmasi pengiriman",
      description:
        "Hapus balasan samaran yang sudah diterima setelah disimpan lokal",
    },
    threadId: {
      label: "ID utas",
      description: "ID utas samaran",
    },
    deliveryId: {
      label: "ID pengiriman",
      description: "ID pengiriman opsional untuk dikonfirmasi",
    },
    response: {
      acknowledged: "Apakah pengiriman tertunda telah dihapus",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data konfirmasi tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unauthorized: {
        title: "Tidak diizinkan",
        description: "Autentikasi diperlukan untuk mengonfirmasi pengiriman",
      },
      forbidden: {
        title: "Dilarang",
        description:
          "Anda hanya dapat mengonfirmasi pengiriman samaran Anda sendiri",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada pengiriman tertunda yang ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengonfirmasi pengiriman",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Anda memiliki perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengonfirmasi",
      },
    },
    success: {
      title: "Pengiriman dikonfirmasi",
      description: "Penerimaan balasan samaran telah dikonfirmasi",
    },
  },
};
