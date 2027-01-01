import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Terjadwal",
      held: "Ditahan",
      inBatch: "Dalam batch pembayaran",
      awaitingBank: "Sudah dibayar, menunggu mutasi bank",
    },
    dateSource: {
      dueDate: "Jatuh tempo",
      discount: "Batas diskon",
      manual: "Diatur manual",
      billDate: "Tanggal tagihan",
    },
  },
  tags: {
    bills: "tagihan pemasok",
    paymentPlan: "rencana pembayaran",
  },
  plan: {
    payDue: "Bayar tagihan jatuh tempo",
    noDueDate: "Tanggal jatuh tempo belum dicatat",
    batchAmountHint:
      "Jumlah ini berasal dari rencana saat ini. Buka kelompok pembayaran untuk melihat jumlah yang tersimpan.",
    title: "Rencana pembayaran",
    titleShort: "Rencana pembayaran",
    description:
      "Kapan dan berapa setiap tagihan pemasok yang terbuka dibayar. Tagihan dengan diskon dibayar di hari terakhir diskon, sisanya saat jatuh tempo.",
    success: "Rencana pembayaran dimuat",
    release: "Buat batch pembayaran",
    batches: "Batch pembayaran",
    empty: "Tidak ada yang perlu dibayar",
    emptyMessage:
      "Tidak ada tagihan pemasok yang diterima atau disetujui yang masih terbuka.",
    addIban: "Tambah rekening bank",
  },
  schedule: {
    title: "Ubah pembayaran",
    titleShort: "Ubah",
    description:
      "Geser tanggal bayar, bayar sebagian, atau tahan tagihan. Kolom kosong tidak berubah.",
    success: "Tersimpan",
    submit: "Simpan",
  },
  release: {
    noPayingAccountHint: "Isi IBAN sekali. Setiap batch akan memakainya.",
    noPayingAccount: "Perusahaan Anda belum punya rekening untuk membayar",
    paidEarly: "Direncanakan {{date}}, dengan batch ini keluar lebih awal",
    plannedFor: "Direncanakan {{date}}",
    nothing: "Tidak ada tagihan yang bisa dibayar sampai hari ini",
    nothingHint:
      "Tagihan harus sudah disetujui dan dijadwalkan sampai hari ini, dan pemasoknya punya rekening bank.",
  },
  sums: {
    open: "Utang Anda ke pemasok",
    due: "Dari itu, siap dibayar s.d. {{date}} dan belum masuk batch",
    inBatch: "Di antaranya sudah masuk pembayaran massal",
    held: "Di antaranya ditahan",
    awaitingBank: "Di antaranya lunas menurut bukti, mutasi bank belum ada",
    later: "Di antaranya dijadwalkan nanti",
    discounts: "Diskon yang kamu hemat",
    overdue: "Lewat jatuh tempo, sudah termasuk di atas",
    openShort: "Utang Anda ke pemasok: {{amount}}",
    blocked: "Ada yang harus diselesaikan dulu",
    asOf: "Per {{date}}",
  },
  fields: {
    acceptWarning: "Peringatan yang sudah benar",
    acceptWarningHint:
      "Mencatat bahwa Anda sudah memeriksa peringatan tagihan ini dan memang benar.",
    payingAccount: "Dibayar dari rekening",
    untilDay: "Hingga {{date}}",
    companyId: "Perusahaan",
    until: "Rencanakan sampai",
    untilHint:
      "Menampilkan tagihan yang harus dibayar sampai hari ini. Kosong berarti empat minggu ke depan.",
    totals: "Total",
    days: "Tagihan yang ditampilkan per tanggal bayar",
    bills: "Tagihan",
    billId: "Tagihan",
    plannedDate: "Bayar pada",
    plannedDateHint: "Hari pembayaran dikirim.",
    datePlaceholder: "2026-12-31",
    plannedAmount: "Jumlah yang dibayar",
    plannedAmountHint:
      "Untuk pembayaran sebagian. Kosong membayar sisa terbuka.",
    onHold: "Tahan",
    onHoldHint:
      "Tagihan yang ditahan tidak masuk batch apa pun sampai Anda melepasnya.",
    holdReason: "Alasan",
    note: "Catatan",
    reset: "Kembali otomatis",
    resetHint:
      "Menghapus perubahan Anda; rencana kembali memakai jatuh tempo atau batas diskon.",
    currency: "Mata uang",
    batchNumber: "Batch pembayaran",
    billCount: "Tagihan",
    executionDate: "Tanggal eksekusi",
    isOverdue: "Lewat jatuh tempo",
    isOverdueHint:
      "Semua tagihan terbuka yang lewat jatuh tempo, juga yang ada di batch atau ditahan.",
    amount: "Jumlah",
    supplier: "Pemasok",
    billNumber: "Nomor tagihan",
    dueDate: "Jatuh tempo",
    open: "Sisa tagihan",
    dateSource: "Kenapa hari ini",
    status: "Status",
    blocked: "Selesaikan dulu",
    blockedHint:
      "Tagihan yang baru bisa dibayar setelah ada yang diselesaikan: belum disetujui, atau rekening atau jumlahnya salah. Tagihan yang ditahan atau sudah ada di proses pembayaran tidak dihitung.",
    changedRunHint: "Batch yang sedang diubah: tagihannya dianggap bebas.",
  },
  errors: {
    validation: {
      title: "Periksa isian",
      description: "Ada kolom yang kosong atau tidak valid.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Server tidak bisa dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melanjutkan.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description:
        "Untuk mengubah rencana pembayaran Anda perlu peran akuntan, admin, atau pemilik di perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Tagihan atau perusahaan ini tidak ada.",
    },
    server: {
      title: "Terjadi kesalahan",
      description: "Perubahan tidak tersimpan. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi sesuatu yang tidak terduga. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan.",
    },
    conflict: {
      title: "Belum bisa sekarang",
      description:
        "Data sudah berubah atau statusnya tidak sesuai. Muat ulang lalu coba lagi.",
    },
    untilInPast: "Akhir rencana sudah lewat.",
    billNotFound: "Tagihan ini tidak ada.",
    billNotOpen:
      "Tagihan ini sudah dibayar, dibatalkan, atau masih draf, jadi tidak ada di rencana.",
    billInBatch:
      "Tagihan ini sudah ada di batch {{batchNumber}}. Keluarkan dulu untuk mengubahnya.",
    dateInPast: "Tanggal bayar sudah lewat.",
    amountAboveOpen: "Jumlahnya lebih besar dari sisa terbuka ({{open}}).",
  },
  account: {
    title: "Rekening pemasok",
    titleShort: "Rekening",
    description:
      "Pembayaran Anda ke pemasok ini masuk ke rekening ini. Berlaku untuk semua tagihannya.",
    iban: "IBAN pemasok",
    ibanHint: "Tercantum di tagihan pemasok.",
    bic: "BIC (opsional)",
    bicHint: "Tidak perlu untuk rekening di Eropa.",
    confirmShared: "Ya, kedua pemasok memakai rekening ini",
    confirmSharedHint:
      "Misalnya dua perusahaan satu grup. Kami tidak akan bertanya lagi.",
    sharedRefused:
      "{{names}} memakai rekening yang sama. Perbaiki IBAN atau konfirmasi di bawah bahwa rekeningnya sama.",
    otherWrong: "Salah di {{names}}? Perbaiki di kontak itu.",
    save: "Simpan rekening",
    success: "Rekening disimpan",
    badIban: "IBAN ini tidak valid. Periksa salah ketik.",
    badBic: "BIC ini tidak valid. Kosongkan jika ragu.",
  },
};
