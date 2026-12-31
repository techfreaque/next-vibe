import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    registerTotals: "Penjualan per mata uang",
  },
  category: "Penjualan",
  tags: {
    sales: "penjualan",
    register: "buku penjualan",
  },
  enums: {
    channel: {
      website: "Situs web",
      pos: "Kasir toko",
      invoice: "Faktur",
    },
    kind: {
      sale: "Penjualan",
      refund: "Pengembalian dana",
    },
  },
  list: {
    title: "Semua penjualan",
    titleShort: "Semua penjualan",
    description:
      "Setiap penjualan dan pengembalian dana dalam satu daftar: pembayaran di situs, faktur, dan kasir toko, bertanggal hari uang diterima.",
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang penjualannya ingin Anda lihat.",
      },
      search: {
        label: "Cari",
        description: "Nomor atau nama pelanggan.",
        placeholder: "Nomor atau pelanggan",
      },
      channel: {
        label: "Kanal",
        description: "Tempat penjualan terjadi.",
        placeholder: "Semua kanal",
      },
      kind: {
        label: "Jenis",
        description: "Penjualan atau pengembalian dana.",
        placeholder: "Penjualan dan pengembalian",
      },
      from: { label: "Dari", description: "Hari pertama (tanggal faktur)." },
      to: { label: "Sampai", description: "Hari terakhir (tanggal faktur)." },
      page: { label: "Halaman", description: "Nomor halaman." },
      pageSize: { label: "Per halaman", description: "Baris per halaman." },
    },
    response: {
      total: "Jumlah penjualan",
      currentPage: "Halaman",
      pageSizeApplied: "Per halaman",
      pageCount: "Halaman",
      selectedCompanyId: "Perusahaan",
      sales: "Penjualan",
      id: "ID",
      source: "Dokumen",
      day: "Tanggal",
      number: "Nomor",
      customerName: "Pelanggan",
      channel: "Kanal",
      provider: "Penyedia pembayaran",
      kind: "Jenis",
      currency: "Mata uang",
      amount: "Jumlah",
      pageTotals: "Total di halaman ini",
      totals: "Total per mata uang",
    },
    widget: {
      loading: "Memuat penjualan...",
      empty: "Tidak ada penjualan pada periode ini.",
      emptyHint:
        "Pembayaran di situs, faktur, dan penjualan kasir muncul di sini pada hari pembayaran.",
      noMatch: "Tidak ada penjualan yang cocok dengan filter ini.",
      count: "{{shown}} dari {{total}} penjualan",
      previous: "Sebelumnya",
      next: "Berikutnya",
      pageOf: "Halaman {{page}} dari {{pages}}",
      noCustomer: "Tanpa pelanggan",
      presetThisYear: "Tahun ini",
      presetRefunds: "Pengembalian",
      presetWebsite: "Situs web",
      all: "Semua",
    },
    errors: {
      validation: {
        title: "Periksa input Anda",
        description: "Nilai filter tidak valid.",
      },
      unauthorized: {
        title: "Masuk dulu",
        description: "Masuk untuk melihat penjualan Anda.",
      },
      forbidden: {
        title: "Tidak ada akses ke perusahaan ini",
        description: "Anda bukan anggota perusahaan ini.",
      },
      conflict: {
        title: "Data berubah",
        description: "Ada yang berubah saat memuat. Muat ulang daftar.",
      },
      server: {
        title: "Penjualan tidak termuat",
        description: "Server gagal memuat penjualan. Coba lagi.",
      },
      unknown: {
        title: "Terjadi kesalahan",
        description: "Penjualan tidak dapat dimuat. Coba lagi.",
      },
      network: {
        title: "Tidak ada koneksi",
        description: "Periksa koneksi internet Anda dan coba lagi.",
      },
      notFound: {
        title: "Perusahaan tidak ditemukan",
        description: "Perusahaan ini tidak ada atau sudah dihapus.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan Anda dulu.",
      },
    },
    success: {
      title: "Penjualan dimuat",
      description: "Semua penjualan dan pengembalian dana pada periode ini.",
    },
  },
};
