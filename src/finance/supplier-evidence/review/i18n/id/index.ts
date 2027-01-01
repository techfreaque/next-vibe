import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  UBL_XML: "File e-faktur",
  EMAIL_ATTACHMENT: "Lampiran email",
  PDF_UPLOAD: "Unggahan PDF",
  PHOTO_UPLOAD: "Unggahan foto",
  MANUAL_INTAKE: "Diisi manual",

  PENDING_REVIEW: "Perlu dicek",
  NEEDS_CLARIFICATION: "Ada pertanyaan",
  APPROVED_TO_DRAFT: "Tagihan dibuat",
  REJECTED: "Ditolak",

  INVOICE: "Faktur",
  CREDIT_NOTE: "Nota kredit",
  RECEIPT: "Tanda terima",

  approve_to_draft: "Buat draf tagihan",
  reject: "Tolak",
  save_corrections: "Simpan perubahan",

  tags: {
    finance: "Keuangan",
    suppliers: "Pemasok",
    review: "Tinjauan dokumen",
    ubl: "Faktur UBL",
  },

  provenance: {
    ubl_xml: "Dari faktur elektronik",
    vendor_directory_match: "Dari kontak Anda",
    manual_correction: "Diperbaiki manual",
    extracted_unverified: "Dibaca otomatis",
    missing: "Tidak ada",
  },

  reasons: {
    missing_supplier_name: "Nama pemasok tidak ada",
    missing_document_number: "Nomor dokumen tidak ada",
    missing_issue_date: "Tanggal terbit tidak ada",
    missing_total_amount: "Total jumlah tidak ada",
    missing_currency: "Mata uang tidak ada",
    missing_lines: "Item baris tidak ada",
    line_sum_mismatch: "Jumlah baris tidak sama dengan nilai bersih",
    tax_total_mismatch: "Nilai bersih ditambah pajak tidak sama dengan total",
    payable_total_mismatch: "Jumlah yang harus dibayar bukan totalnya",
    tax_subtotal_mismatch: "Jumlah pajak tidak cocok",
    line_price_mismatch: "Jumlah × harga tidak cocok dengan baris",
    buyer_vat_mismatch: "Nomor pajak di dokumen bukan milik Anda",
    unresolved_supplier: "Pemasok belum ada di kontak Anda",
    possible_duplicate: "Mungkin sudah ada di tagihan Anda",
    low_extraction_confidence: "Beberapa kolom sulit dibaca",
    invalid_date: "Tanggal dokumen tidak valid",
    invalid_amount: "Jumlah moneter tidak valid",
  },

  fields: {
    companyId: "Perusahaan",
    status: "Status",
    sourceChannel: "Diterima lewat",
    documentType: "Jenis dokumen",
    sourceFilename: "Nama file",
    sourceMimeType: "Tipe MIME",
    ublXml: "Isi file XML",
    ublXmlPlaceholder: "Tempel XML di sini",
    supplierName: "Nama pemasok",
    supplierVatNumber: "Nomor PPN pemasok",
    supplierRegistrationNumber: "ID registrasi pemasok",
    supplierIban: "IBAN pemasok",
    matchedVendorId: "Pemasok cocok",
    documentNumber: "Nomor dokumen",
    issueDate: "Tanggal terbit",
    dueDate: "Tanggal jatuh tempo",
    currency: "Mata uang",
    subtotal: "Nilai bersih",
    taxAmount: "Pajak",
    totalAmount: "Total",
    extractedLines: "Baris",
    rawConfidenceHints: "Tingkat keyakinan tiap kolom",
    forceDuplicate: "Tambahkan meskipun sudah ada",
    reviewId: "Dokumen",
    action: "Keputusan",
    expectedRevision: "Versi",
    correctionReason: "Alasan perubahan",
    resolutionNote: "Catatan",
    search: "Cari",
    limit: "Batas",
    problems: "Yang perlu dicek",
    datePlaceholder: "2026-12-31",
    lineDescription: "Barang",
    quantity: "Jumlah",
    unitPrice: "Harga satuan",
  },

  list: {
    page: "Halaman",
    title: "Dokumen pemasok yang perlu dicek",
    titleShort: "Perlu dicek",
    anyStatus: "Semua status",
    anyChannel: "Semua sumber",
    searchPlaceholder: "Pemasok, nomor, berkas, atau nominal",
    description:
      "Faktur dan struk pemasok yang perlu dicek sebentar sebelum menjadi tagihan.",
    emptyTitle: "Tidak ada yang perlu dicek",
    emptyDescription:
      "Dokumen pemasok baru masuk ke sini. Cek, lalu jadikan tagihan dengan satu klik.",
    success: {
      title: "Kotak tinjauan dimuat",
      description: "Item tinjauan dokumen pemasok berhasil dimuat.",
    },
  },

  intake: {
    fromMail: "Dari lampiran email",
    title: "Tambah faktur elektronik",
    titleShort: "Tambah e-faktur",
    description:
      "Pilih faktur elektronik dari pemasok Anda. Anda memeriksanya sebelum menjadi tagihan.",
    chooseFile: "Pilih faktur elektronik",
    replaceFile: "Pilih file lain",
    fileHint:
      "XML (XRechnung, Peppol) atau PDF ZUGFeRD. Bisa juga diseret ke sini.",
    more: "Tidak ada file? Ketik datanya",
    submit: "Baca dokumen",
    submitting: "Membaca dokumen...",
    back: "Kembali ke daftar",
    openReview: "Periksa sekarang",
    reusedNotice: "File ini sudah Anda tambahkan. Ini dokumennya.",
    success: {
      title: "Dokumen ditambahkan",
      description: "Periksa sekarang, atau nanti di “Perlu ditinjau”.",
    },
  },

  resolve: {
    documentTitle: "Dokumen pemasok",
    documentTitleShort: "Dokumen",
    documentDescription:
      "Tagihan atau struk dari pemasok, seperti yang kami baca.",
    title: "Periksa dokumen",
    titleShort: "Periksa",
    description: "Perbaiki yang salah, lalu jadikan draf tagihan.",
    back: "Kembali ke daftar",
    problems: "Mohon diperiksa",
    duplicate: "Tagihan ini mungkin sudah Anda miliki.",
    openDuplicate: "Buka tagihan yang lain",
    creditNoteTitle: "Ini nota kredit, bukan tagihan yang harus dibayar.",
    creditNoteHint:
      "Catat sebagai nota kredit, lalu tolak di sini dengan catatan singkat.",
    recordCreditNote: "Catat nota kredit",
    linesSection: "Baris",
    noLines:
      "Tidak ada baris yang terbaca. Tagihan akan berisi satu baris dengan totalnya.",
    more: "Lebih lanjut tentang pemasok",
    noteHint: "Wajib jika Anda menolak.",
    approveButton: "Buat draf tagihan",
    saveCorrectionsButton: "Simpan perubahan",
    rejectButton: "Tolak",
    openCreatedBill: "Buka tagihan",
    draftCreatedBanner:
      "Draf tagihan sudah siap. Belum ada yang dibukukan sampai Anda menyetujuinya.",
    rejectedBanner: "Ditolak. Tidak ada tagihan yang dibuat.",
    correctionsSavedBanner: "Perubahan disimpan.",
    fieldConfidenceSection: "Cara dokumen ini dibaca",
    confidenceLabel: "Yakin {{percent}}%",
    originalPayloadSection: "File asli",
    correctionsSection: "Perubahan",
    success: {
      title: "Selesai",
      description: "Dokumen sudah diperbarui.",
    },
  },

  errors: {
    validation: {
      title: "Validasi gagal",
      description: "Periksa bidang dokumen yang dikirim dan coba lagi.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Tidak dapat menghubungi server.",
    },
    unauthorized: {
      title: "Autentikasi diperlukan",
      description: "Silakan masuk untuk melanjutkan.",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda tidak dapat melihat dokumen perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Dokumen ini sudah tidak ada.",
    },
    server: {
      title: "Kesalahan server",
      description: "Dokumen tidak dapat diproses. Silakan coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Anda memiliki perubahan tinjauan yang belum disimpan.",
    },
    conflict: {
      title: "Konflik",
      description: "Seseorang mengubah dokumen ini. Silakan buka lagi.",
    },
    invalidXml:
      "Berkas ini bukan faktur elektronik yang bisa dibaca. Minta pemasok mengirimnya lagi. ({{detail}})",
    unreadableFile:
      "Berkas ini tidak bisa dibaca. Pilih berkas XML atau PDF maksimal 2 MB.",
    noInvoiceData:
      "Berkas ini tidak berisi data faktur elektronik, hanya gambar atau teks. Minta pemasok mengirim XRechnung atau ZUGFeRD, atau tambahkan di faktur pemasok.",
    missingPayload: "Pilih file atau ketik datanya.",
    missingResolutionNote: "Tulis singkat alasan Anda menolak.",
    missingApprovalFields:
      "Untuk membuat tagihan perlu pemasok, tanggal terbit, mata uang, dan total di atas nol.",
    invalidCurrency: "Mata uang {{currency}} belum didukung.",
    revisionMismatch: "Seseorang mengubah dokumen ini. Silakan buka lagi.",
    alreadyResolved: "Dokumen ini sudah selesai.",
  },
};
