import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Tagihan dalam daftar ini",
  },
  duplicates: {
    scheduled: "Pemeriksaan terjadwal",
    current: "Kecocokan saat ini",
    lastScheduled: "Pemeriksaan terjadwal terakhir {{when}}",
    moreScheduled: "Buka kecocokan saat ini untuk melihat daftar lengkap.",
    scheduleDescription:
      "Periksa tagihan pemasok untuk mencari tanda tagihan ganda.",
    companiesReviewed: "Perusahaan yang diperiksa",

    report: "Periksa tagihan ganda",
    backToBills: "Kembali ke daftar tagihan",
    chooseCompany: "Pilih perusahaan yang tagihannya ingin Anda periksa.",
    matches: "Tagihan yang cocok",
    empty: "Tidak ada tanda tagihan ganda.",
    exact: "Cocok persis",
    possible: "Kemungkinan tagihan ganda",
    sameOriginal: "Dokumen asli yang identik di arsip",
    sameReference: "Pemasok dan nomor faktur sama",
    similarReference: "Nomor faktur mirip",
    sameAmountAndDate: "Jumlah sama dan tanggal berdekatan",
    noReference: "Tanpa nomor faktur",
    reversed: "Jurnal sudah dibalik",
    archived: "Dokumen asli diarsipkan",
    source: {
      manual: "Entri manual",
      mailbox: "Kotak masuk",
      imported: "Impor akuntansi",
      bank: "Rekening koran",
      purchaseOrder: "Pesanan pembelian",
      supplierEvidence: "Bukti dari pemasok",
    },
    postedConflict:
      "Tagihan yang sama sudah dibukukan. Buka pemeriksaan tagihan ganda untuk membandingkan dokumennya.",
    previous: "Halaman sebelumnya",
    next: "Halaman berikutnya",
  },
  collection: {
    total: "Total",
    dateFrom: "Tanggal tagihan mulai",
    dateTo: "Tanggal tagihan sampai",
    unpaid: "Belum dibayar",
    needsReview: "Perlu diperiksa",
    dueWeek: "Jatuh tempo 7 hari",
  },
  tags: {
    payment: "pembayaran",
    bill: "tagihan",
    ap: "utang-usaha",
  },
  get: {
    title: "Tagihan pemasok",
    titleShort: "Tagihan pemasok",
    description:
      "Cari utang usaha berdasarkan nomor tagihan, nama pemasok, atau ID tagihan. Saring hasil menurut perusahaan atau status.",
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa parameter filter",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk melihat tagihan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda bukan anggota perusahaan ini",
      },
      conflict: { title: "Konflik", description: "Konflik data" },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat tagihan",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Periksa koneksi Anda",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Perusahaan tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Tagihan berhasil dimuat",
      description: "Daftar tagihan pemasok tersedia",
    },
    response: {
      totalCount: "Total",
      id: "ID",
      supplierName: "Pemasok",
      billNumber: "Nomor tagihan",
      billDate: "Tanggal tagihan",
      dueDate: "Jatuh tempo",
      currency: "Mata uang",
      billTotal: "Total awal tagihan",
      actualCost: "Biaya setelah nota kredit",
      openAmount: "Belum dibayar",
      openShort: "{{amount}} terbuka",
      status: "Status",
      createdAt: "Dibuat",
    },
  },
  companyId: {
    label: "Perusahaan",
    description: "Saring menurut perusahaan",
    placeholder: "UUID perusahaan",
  },
  search: {
    label: "Cari dokumen",
    description: "Nomor tagihan, pemasok, atau jumlah",
    placeholder: "No., pemasok, jumlah",
  },
  status: {
    label: "Status",
    description: "Saring menurut status tagihan",
    placeholder: "Semua status",
  },
  page: { label: "Halaman", description: "Nomor halaman" },
  pageSize: { label: "Per halaman", description: "Hasil per halaman" },
  enums: {
    billStatus: {
      AWAITING_BANK: "Sudah dibayar, menunggu mutasi bank",
      DRAFT: "Draf",
      RECEIVED: "Diterima",
      APPROVED: "Disetujui",
      PAID: "Lunas",
      DISPUTED: "Dalam sengketa",
      VOIDED: "Dibatalkan",
    },
  },
  widget: {
    incomingBills: "Faktur yang diterima lewat email",
    filters: "Filter",
    pageCount: "Jumlah halaman",
    back: "Kembali",
    title: "Tagihan pemasok",
    newBill: "Catat tagihan",
    loading: "Memuat tagihan...",
    empty: {
      title: "Tidak ada tagihan pemasok",
      hint: "Catat tagihan saat menerima faktur dari pemasok.",
      cta: "Catat tagihan",
    },
    company: {
      select: "Pilih perusahaan",
      selected: "Perusahaan dipilih",
    },
    due: "Jatuh tempo",
    overdue: "Lewat jatuh tempo",
    notApproved: "Belum disetujui",
    view: "Lihat",
  },
};
