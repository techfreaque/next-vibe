import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pembayaran", bill: "tagihan", ap: "utang usaha" },
  get: {
    title: "Rincian tagihan",
    titleShort: "Rincian tagihan",
    description: "Tampilkan tagihan pemasok beserta semua itemnya",
    billId: {
      label: "ID tagihan",
      description: "Tagihan yang ingin ditampilkan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID tagihan tidak valid",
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
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Periksa koneksi Anda",
      },
      notFound: {
        title: "Tagihan tidak ditemukan",
        description: "Tagihan ini tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Tagihan dimuat",
      description: "Rincian tagihan berhasil dimuat",
    },
    response: {
      id: "ID",
      companyId: "ID perusahaan",
      supplierName: "Pemasok",
      supplierVatNumber: "Nomor PPN pemasok",
      billNumber: "Nomor tagihan",
      billDate: "Tanggal tagihan",
      dueDate: "Tanggal jatuh tempo",
      currency: "Mata uang",
      subtotal: "Subtotal",
      taxAmount: "Pajak",
      total: "Total",
      status: "Status",
      notes: "Catatan",
      journalEntryId: "Jurnal",
      paidAt: "Waktu pembayaran",
      amountPaid: "Sudah dibayar",
      openAmount: "Masih terbuka",
      createdAt: "Dibuat",
      updatedAt: "Diperbarui",
      lines: "Rincian item",
      lineId: "ID baris",
      lineDescription: "Deskripsi",
      quantity: "Jml.",
      unitPrice: "Harga satuan",
      expectedVendorTierUnitPrice:
        "Harga satuan pada tingkat kuantitas pemasok saat ini",
      taxRate: "Tarif pajak",
      lineTaxAmount: "Pajak",
      lineTotal: "Total",
    },
  },
  enums: {
    existingBooking: {
      LINKED: "Bukti untuk pembayaran tercatat",
      ON_APPROVAL: "Pembayaran sudah dicatat",
      CHOOSE: "Pilih pembayaran",
    },
    billStatus: {
      DRAFT: "Draf",
      RECEIVED: "Diterima",
      APPROVED: "Disetujui",
      PAID: "Lunas",
      DISPUTED: "Disengketakan",
      VOIDED: "Dibatalkan",
    },
  },
  widget: {
    existingBooking: {
      linked:
        "Dibayar {{date}} ({{amount}}). Pembayaran bank itu sudah dicatat, jadi faktur ini menjadi buktinya. Tidak ada yang dicatat dua kali.",
      onApproval:
        "Dibayar {{date}} ({{amount}}) dan sudah dicatat dari bank. Saat disetujui, faktur dilampirkan ke jurnal itu, bukan dicatat lagi.",
      choose:
        "Beberapa pembayaran tercatat cocok, yang terdekat {{date}} ({{amount}}). Pilih yang benar saat menyetujui.",
      journal: "Jurnal: {{numbers}}",
    },
    vendorTierDifference:
      "Harga satuan pada tagihan ({{bill}}) berbeda dari harga pada tingkat kuantitas pemasok saat ini ({{tier}}).",
    lineReviewRequired:
      "Jumlah semua item berbeda dari total tagihan yang tercatat. Periksa dokumen asli pemasok sebelum mengedit atau menyetujui tagihan.",
    removeAction: "Hapus",
    removeLine: "Hapus {{description}}",
    grossTotal: "Total bruto",
    taxPending:
      "Pajak dari pemasok belum diketahui. Konfirmasi nominal pada dokumen sebelum menerima atau membukukan tagihan ini.",
    confirmSupplierTax: "Konfirmasi pajak pemasok",
    bankDocumentMissing:
      "Dokumen pemasok belum tersedia. Tautkan di sini, atau konfirmasi biaya bruto dari bukti bank saat menyetujui tagihan.",
    bankDocumentTaxReview:
      "Dokumen pemasok ditautkan setelah pembukuan. Tinjau perubahan klasifikasi pajak atau akun secara terpisah. Jurnal awal tetap berlaku.",
    linkBankDocument: "Tautkan dokumen pemasok",
    inputVat: "Pengkreditan PPN masukan",
    taxIncludedCost: "PPN termasuk dalam biaya",
    reverseCharge: "PPN terutang dengan mekanisme pungut sendiri",

    markReceived: "Tandai sudah diterima",
    back: "Kembali",
    submit: "Cari tagihan",
    billNumber: "Tagihan",
    supplier: "Pemasok",
    overdue: "Lewat jatuh tempo",
    billDate: "Tanggal tagihan",
    dueDate: "Jatuh tempo",
    paidAt: "Lunas",
    journalEntry: "Jurnal",
    lineItems: "Rincian item",
    description: "Deskripsi",
    qty: "Jml.",
    unitPrice: "Harga satuan",
    tax: "Pajak",
    total: "Total",
    subtotal: "Subtotal",
    approveBill: "Setujui tagihan",
    payBill: "Bayar tagihan",
    addLine: "Tambah item",
    accountingEvidence: "Jurnal akuntansi",
    approvalJournal: "Persetujuan tagihan",
    settlementJournal: "Pembukuan pembayaran",
    payments: "Pembayaran",
    reversePayment: "Batalkan pembayaran",
    paymentReversed: "dibalik",
    applyAdvance: "Terapkan uang muka",
    voidBill: "Batalkan tagihan",
    approveConfirmTitle: "Setujui tagihan ini?",
    approveConfirmDescription:
      "Status tagihan akan berubah. Setelah disetujui, jurnal akan dibukukan. Tindakan ini tidak dapat dibatalkan.",
    approveConfirmProceed: "Ya, setujui",
    approveConfirmCancel: "Batal",
    status: {
      draft: "Draf",
      received: "Diterima",
      approved: "Disetujui",
      paid: "Lunas",
      disputed: "Disengketakan",
      voided: "Dibatalkan",
    },
  },
};
