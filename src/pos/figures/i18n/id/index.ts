import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "POS",
  },
  get: {
    title: "Angka kasir",
    titleShort: "Angka",
    description:
      "Penjualan, pengembalian dana dan kasir yang terbuka, sebagai angka untuk dasbor.",
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang data pembayarannya ingin ditampilkan",
      },
      range: "Periode",
      figures: "Hanya angka ini",
    },
    figures: {
      grossSales: {
        label: "Penjualan kasir sebelum pengembalian dana",
      },
      netSales: {
        label: "Penjualan kasir setelah pengembalian dana",
        description:
          "Penjualan selesai dikurangi pengembalian dana pada periode yang sama",
      },
      refunds: {
        label: "Pengembalian dana di kasir",
      },
      openTills: {
        label: "Kasir terbuka",
      },
      tills: {
        label: "Kasir",
      },
    },
    sales: {
      one: "1 penjualan",
      many: "{{count}} penjualan",
    },
    refunds: {
      one: "1 pengembalian dana",
      many: "{{count}} pengembalian dana",
    },
    tillsActive: "{{active}} aktif dari {{total}}",
    columns: {
      till: "Kasir",
      location: "Lokasi",
      currency: "Mata uang",
      expectedCash: "Uang tunai yang seharusnya ada di laci",
      status: "Status",
    },
    states: {
      selling: "Sedang melayani",
      ready: "Siap",
      inactive: "Nonaktif",
    },
    actions: {
      openRegister: "Mulai menjual",
      reviewShift: "Periksa uang tunai",
      closeTill: "Hitung uang tunai",
      openTill: "Buka kasir",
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
