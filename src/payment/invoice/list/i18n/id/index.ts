import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Faktur dalam daftar ini",
  },
  unpaid: "Masih harus dibayar",
  category: "Penagihan",
  tags: {
    payment: "pembayaran",
    invoice: "faktur",
  },
  get: {
    title: "Faktur pelanggan",
    titleShort: "Faktur pelanggan",
    description:
      "Cari faktur berdasarkan nomor dokumen, ID faktur, atau ID pelanggan. Saring hasilnya menurut perusahaan atau status.",
    form: {
      title: "Filter faktur",
      description: "Saring daftar faktur",
    },
    response: {
      customerName: "Pelanggan",
      total: "Total",
      invoices: "Faktur",
      id: "ID faktur",
      invoiceSequenceNumber: "Nomor faktur",
      customerId: "ID pelanggan",
      currency: "Mata uang",
      status: "Status",
      amount: "Jumlah",
      invoiceDate: "Tanggal faktur",
      dueDate: "Tanggal jatuh tempo",
      notes: "Catatan",
      lineCount: "Jumlah item",
      amountPaid: "Jumlah yang sudah dibayar",
      amountDue: "Sisa yang harus dibayar",
      isOverdue: "Lewat jatuh tempo",
      createdAt: "Waktu dibuat",
      updatedAt: "Waktu diperbarui",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Perlu autentikasi",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter filter tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Hanya anggota perusahaan ini yang dapat mengaksesnya",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Perusahaan tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Daftar faktur berhasil dimuat",
    },
  },
  enums: {
    invoiceStatus: {
      draft: "Draf",
      open: "Terbuka",
      paid: "Lunas",
      void: "Dibatalkan",
      uncollectible: "Tidak tertagih",
    },
  },
  companyId: {
    label: "ID perusahaan",
    description: "Tampilkan faktur dari perusahaan ini saja",
    placeholder: "Masukkan ID perusahaan",
  },
  search: {
    label: "Cari dokumen",
    description: "Nomor faktur, pelanggan, atau jumlah",
    placeholder: "No., pelanggan, jumlah",
  },
  status: {
    label: "Status",
    description:
      "Saring berdasarkan status faktur, atau tampilkan faktur lewat jatuh tempo yang belum lunas.",
    placeholder: "Semua status",
  },
  partnerId: {
    label: "Kontak pelanggan",
    description: "Tampilkan hanya dokumen pelanggan ini.",
  },
  customerId: {
    label: "ID pelanggan",
    description: "Saring berdasarkan pelanggan",
    placeholder: "Masukkan ID pelanggan",
  },
  page: {
    label: "Halaman",
    description: "Nomor halaman",
  },
  pageSize: {
    label: "Jumlah per halaman",
    description: "Hasil per halaman",
  },
  widget: {
    creditNote: "Nota kredit",
    creditable: "Pilih faktur untuk dikreditkan",
    noCreditable: "Tidak ada faktur dengan nilai yang masih bisa dikreditkan.",
    filters: "Filter",
    partlyPaid: "Dibayar sebagian",
    pageCount: "Total halaman",
    title: "Faktur pelanggan",
    newInvoice: "Buat faktur",
    loading: "Memuat faktur...",
    noInvoices: "Belum ada faktur.",
    noInvoicesHint: "Buat faktur pertama Anda.",
    overdue: "Lewat jatuh tempo",
    due: "Jatuh tempo",
    lines: "item",
    line: "item",
    view: "Lihat",
    back: "Kembali",
    empty: {
      title: "Belum ada faktur.",
      hint: "Buat faktur pertama Anda.",
      cta: "Buat faktur",
    },
    status: {
      draft: "Draf",
      open: "Terbuka",
      paid: "Lunas",
      void: "Dibatalkan",
      uncollectible: "Tidak tertagih",
    },
  },
};
