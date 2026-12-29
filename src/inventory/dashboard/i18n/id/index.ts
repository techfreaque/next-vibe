import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "Inventaris",
    dashboard: "dasbor",
  },
  get: {
    title: "Ringkasan inventaris",
    titleShort: "Ringkasan",
    description:
      "Apa yang tersedia, apa yang menipis dan transfer mana yang sedang berjalan.",
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan yang data pembayarannya ingin ditampilkan",
    },
    period: "Periode",
    noCompany:
      "Anda belum tergabung di perusahaan mana pun. Buat perusahaan atau minta undangan.",
    noWarehouses: {
      title: "Belum ada gudang",
      message: "Buat gudang untuk mulai menerima dan memindahkan stok.",
    },
    actions: {
      createProduct: "Tambah produk",
      reorder: "Pesan ulang",
      newTransfer: "Transfer baru",
      receiveStock: "Terima stok",
      createWarehouse: "Buat gudang",
    },
    links: {
      stock: "Level stok",
      transfers: "Pemindahan",
      warehouses: "Gudang",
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
