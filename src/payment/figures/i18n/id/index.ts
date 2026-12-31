import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pembayaran",
  },
  get: {
    title: "Angka penagihan",
    titleShort: "Angka",
    description:
      "Faktur terbuka dan lewat jatuh tempo, tagihan belum lunas, draf, dan penawaran terkirim, dalam angka untuk dasbor.",
    fields: {
      recurringSearch: "Cari faktur berulang",
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang data pembayarannya ingin ditampilkan",
      },
      range: "Periode",
      figures: "Hanya angka ini",
    },
    figures: {
      recurringMonthly: {
        label: "Berulang: jumlah per bulan",
        description:
          "Pemasukan sebulan dari faktur yang berjalan. Kuartal dan tahun dibagi rata.",
      },
      recurringRunning: "Berulang: berjalan",
      recurringDueSoon: "Berulang: jatuh tempo dalam 7 hari",
      recurringOverdue: "Berulang: pembayaran lewat jatuh tempo",
      openInvoices: {
        label: "Faktur terbuka",
      },
      overdueInvoices: {
        label: "Jatuh tempo dari pelanggan",
      },
      unpaidBills: {
        label: "Tagihan belum lunas",
      },
      billsToPay: {
        label: "Tagihan yang harus dibayar",
        description:
          "Tagihan pemasok yang disetujui dikurangi yang sudah dibayar",
      },
      draftInvoices: {
        label: "Draf faktur",
        note: "Belum terbit",
      },
      sentQuotes: {
        label: "Penawaran terkirim",
      },
      recentInvoices: {
        label: "Faktur terbaru",
      },
      recentQuotes: {
        label: "Penawaran terbaru",
      },
      billsReceived: {
        label: "Tagihan diterima",
      },
      billsSettled: {
        label: "Tagihan lunas",
      },
      recentBills: {
        label: "Tagihan pemasok terbaru",
      },
      customersOverLimit: {
        label: "Pelanggan melebihi batas",
        description: "Berutang lebih dari batas kredit yang ditetapkan",
      },
      lateInstalments: {
        label: "Cicilan terlambat",
        description: "Cicilan rencana pembayaran aktif yang lewat tanggal",
      },
      lateFeesApproved: "Denda keterlambatan disetujui",
      lateFeesWaived: "Denda keterlambatan tidak ditagih",
      lateFeeOverdueInvoices: "Faktur jatuh tempo",
      lateFeesToApprove: {
        label: "Denda menunggu persetujuan",
        description: "Dihitung untuk faktur lewat tempo dan belum diputuskan",
      },
    },
    documents: {
      one: "1 dokumen",
      many: "{{count}} dokumen",
    },
    drafts: {
      one: "1 draf",
      many: "{{count}} draf",
    },
    columns: {
      supplier: "Pemasok",
      date: "Tanggal",
      customer: "Pelanggan",
      number: "Nomor",
      due: "Jatuh tempo",
      validUntil: "Berlaku sampai",
      status: "Status",
      total: "Total",
      open: "Terbuka",
    },
    noCustomer: "Tanpa pelanggan",
    unnumbered: "Draf",
    actions: {
      send: "Kirim",
      makeInvoice: "Buat faktur",
    },
    links: {
      recurring: "Faktur berulang",
      invoices: "Semua faktur",
      quotes: "Penawaran harga",
      bills: "Tagihan pemasok",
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
