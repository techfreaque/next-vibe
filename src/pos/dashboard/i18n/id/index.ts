import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "POS",
    dashboard: "dasbor",
  },
  get: {
    title: "Kasir dan penjualan harian",
    titleShort: "Ringkasan",
    description:
      "Buka atau tutup kasir, periksa sif, dan lihat penjualan serta pengembalian dana per mata uang.",
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan yang data pembayarannya ingin ditampilkan",
    },
    period: "Periode",
    noCompany:
      "Anda belum tergabung di perusahaan mana pun. Buat perusahaan atau minta undangan.",
    noTills: {
      title: "Belum ada kasir",
      message: "Tambahkan kasir untuk mulai melayani penjualan di konter.",
    },
    actions: {
      salesHistory: "Penjualan dan struk",
      newTill: "Kasir baru",
      createTill: "Tambah kasir",
    },
    links: {
      sales: "Penjualan dan struk",
      tills: "Kelola kasir",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gangguan koneksi jaringan",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Perlu autentikasi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Hanya anggota perusahaan ini yang dapat mengaksesnya",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Perusahaan tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
    },
    success: {
      title: "Berhasil",
      description: "Data dasbor dimuat",
    },
  },
};
