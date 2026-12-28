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

  approve_to_draft: "Setujui ke draf tagihan",
  reject: "Tolak dokumen",
  save_corrections: "Simpan koreksi",

  tags: {
    finance: "Keuangan",
    suppliers: "Pemasok",
    review: "Tinjauan dokumen",
    ubl: "Faktur UBL",
  },

  provenance: {
    ubl_xml: "UBL XML",
    vendor_directory_match: "Direktori pemasok",
    manual_correction: "Koreksi manual",
    extracted_unverified: "Ekstraksi belum terverifikasi",
    missing: "Kosong",
  },

  reasons: {
    missing_supplier_name: "Nama pemasok tidak ada",
    missing_document_number: "Nomor dokumen tidak ada",
    missing_issue_date: "Tanggal terbit tidak ada",
    missing_total_amount: "Total jumlah tidak ada",
    missing_currency: "Mata uang tidak ada",
    missing_lines: "Item baris tidak ada",
    line_sum_mismatch: "Jumlah baris tidak cocok dengan subtotal",
    tax_total_mismatch: "Subtotal + pajak tidak cocok dengan total",
    payable_total_mismatch: "Ketidakcocokan jumlah yang harus dibayar",
    tax_subtotal_mismatch: "Ketidakcocokan subtotal pajak",
    line_price_mismatch: "Ketidakcocokan kuantitas × harga satuan",
    buyer_vat_mismatch: "ID PPN pembeli tidak cocok dengan perusahaan",
    unresolved_supplier: "Pemasok tidak cocok di direktori vendor",
    possible_duplicate: "Kemungkinan tagihan duplikat terdeteksi",
    low_extraction_confidence: "Tingkat keyakinan ekstraksi rendah",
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
    ublXml: "Payload XML UBL 2.1",
    ublXmlPlaceholder:
      "Tempel XML UBL 2.1 Invoice atau CreditNote atau unggah file .xml...",
    supplierName: "Nama pemasok",
    supplierVatNumber: "Nomor PPN pemasok",
    supplierRegistrationNumber: "ID registrasi pemasok",
    supplierIban: "IBAN pemasok",
    matchedVendorId: "Pemasok cocok",
    documentNumber: "Nomor dokumen",
    issueDate: "Tanggal terbit",
    dueDate: "Tanggal jatuh tempo",
    currency: "Mata uang",
    subtotal: "Subtotal (neto)",
    taxAmount: "Jumlah pajak",
    totalAmount: "Jumlah total (bruto)",
    extractedLines: "Item baris (JSON)",
    rawConfidenceHints: "Petunjuk keyakinan ekstraksi (JSON)",
    forceDuplicate: "Izinkan input duplikat",
    reviewId: "Item tinjauan",
    action: "Tindakan tinjauan",
    expectedRevision: "Revisi yang diharapkan",
    correctionReason: "Alasan koreksi",
    resolutionNote: "Catatan resolusi",
    search: "Cari",
    limit: "Batas",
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
    intakeAction: "Tambah dokumen",
    reviewAction: "Cek",
    openBill: "Buka draf tagihan",
    refresh: "Terapkan filter",
    selectCompany: "Pilih perusahaan untuk melihat dokumen yang perlu dicek.",
    emptyTitle: "Tidak ada yang perlu dicek",
    emptyDescription:
      "Dokumen pemasok baru masuk ke sini. Cek, lalu jadikan tagihan dengan satu klik.",
    loading: "Memuat kotak tinjauan...",
    confidenceLabel: "Keyakinan: {{percent}}%",
    duplicateAlert: "Kemungkinan duplikat dari {{count}} tagihan yang ada",
    revisionLabel: "Rev {{revision}}",
    sha256Label: "SHA-256: {{digest}}",
    stats: {
      pending: "Perlu dicek",
      clarification: "Ada pertanyaan",
      approved: "Tagihan dibuat",
      rejected: "Ditolak",
    },
    success: {
      title: "Kotak tinjauan dimuat",
      description: "Item tinjauan dokumen pemasok berhasil dimuat.",
    },
  },

  intake: {
    title: "Tambah dokumen pemasok",
    titleShort: "Tambah dokumen",
    description:
      "Masukkan faktur UBL 2.1 XML atau dokumen hasil ekstraksi yang belum pasti ke kotak tinjauan akuntan.",
    uploadXml: "Unggah file UBL .xml",
    uploadReady: "{{filename}} dimuat ({{bytes}} byte)",
    submit: "Antrekan untuk tinjauan",
    submitting: "Menganalisis dokumen...",
    back: "Kembali ke kotak masuk",
    openReview: "Buka item tinjauan",
    reusedNotice:
      "Dokumen identik (SHA-256 sama) sudah ada dalam antrean — mengembalikan item yang ada.",
    success: {
      title: "Dokumen diantrekan untuk tinjauan",
      description:
        "Dokumen telah diparsing, dinilai, dan ditambahkan ke kotak tinjauan.",
    },
  },

  resolve: {
    title: "Tinjau & Selesaikan Dokumen Pemasok",
    titleShort: "Selesaikan Tinjauan",
    description:
      "Periksa keyakinan per bidang, asal data, peringatan ketidakpastian, dan XML asli sebelum menyimpan koreksi, menolak, atau menyetujui ke draf.",
    back: "Kembali ke kotak masuk",
    fieldConfidenceSection: "Keyakinan & asal per bidang",
    uncertaintySection: "Peringatan ketidakpastian",
    duplicateSection: "Kandidat duplikat",
    originalPayloadSection: "Payload dokumen asli",
    linesSection: "Item baris yang diekstrak",
    correctionsSection: "Jejak audit koreksi",
    editFieldsSection: "Verifikasi atau koreksi bidang",
    approveButton: "Setujui ke draf tagihan",
    saveCorrectionsButton: "Simpan koreksi",
    rejectButton: "Tolak dokumen",
    openCreatedBill: "Buka draf tagihan",
    noLines: "Tidak ada item baris yang diekstrak.",
    noCorrections: "Belum ada koreksi bidang yang dicatat.",
    alreadyResolved: "Item tinjauan ini sudah diselesaikan ({{status}}).",
    draftCreatedBanner:
      "Draf tagihan AP dibuat (tidak pernah otomatis diposting ke GL).",
    rejectedBanner:
      "Dokumen ditolak. Tidak ada tagihan atau jurnal yang dibuat.",
    correctionsSavedBanner: "Koreksi disimpan (revisi {{revision}}).",
    success: {
      title: "Tinjauan diperbarui",
      description: "Keputusan tinjauan telah dicatat.",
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
      description:
        "Anda tidak memiliki izin untuk mengakses kotak tinjauan perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Item tinjauan yang diminta tidak ditemukan.",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan tak terduga saat memproses tinjauan.",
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
      description:
        "Item tinjauan diubah secara bersamaan atau sudah diselesaikan.",
    },
    invalidXml: "Payload XML UBL tidak valid atau tidak aman: {{detail}}",
    missingPayload: "Berikan payload XML UBL atau bidang dokumen terstruktur.",
    missingResolutionNote: "Catatan resolusi wajib diisi saat menolak dokumen.",
    missingApprovalFields:
      "Nama pemasok, tanggal terbit, mata uang, dan minimal satu baris valid atau total positif diperlukan untuk membuat draf.",
    invalidCurrency: "Kode mata uang tidak didukung: {{currency}}",
    revisionMismatch:
      "Item tinjauan telah diperbarui (revisi diharapkan {{expected}}, saat ini {{current}}). Muat ulang dan coba lagi.",
    alreadyResolved:
      "Item tinjauan ini sudah difinalisasi dan tidak dapat diubah.",
  },
};
