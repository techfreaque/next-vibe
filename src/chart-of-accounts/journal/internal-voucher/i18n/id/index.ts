import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "jurnal",
    voucher: "voucher-internal",
  },
  list: {
    title: "Voucher internal",
    titleShort: "Voucher internal",
    description:
      "Telusuri voucher akuntansi internal bernomor dan entri jurnal terposting yang terhubung.",
    success: "Voucher internal berhasil dimuat",
    empty: "Belum ada voucher internal yang diposting untuk perusahaan ini.",
    createAction: "Voucher internal baru",
    openJournal: "Buka entri jurnal",
    allTypes: "Semua jenis voucher",
    allStatuses: "Semua status",
    previous: "Sebelumnya",
    next: "Berikutnya",
    back: "Kembali",
    pickCompany: "Pilih perusahaan untuk melihat voucher internal.",
    totalLabel: "Total voucher",
    postedLabel: "Voucher terposting",
  },
  create: {
    title: "Posting voucher internal",
    titleShort: "Voucher baru",
    description:
      "Buat dan langsung posting voucher internal bernomor yang seimbang dari templat atau baris manual.",
    success: "Voucher internal berhasil diposting",
    replayNotice:
      "Pengulangan idempoten: mengembalikan voucher yang ada {{voucherNumber}}.",
    postedNotice:
      "Voucher {{voucherNumber}} diposting dan ditautkan ke entri jurnal {{entryNumber}}.",
    submitAction: "Posting voucher internal",
    templateSection: "Templat opsional",
    selectTemplate: "Pilih templat jurnal",
    noTemplate: "Entri manual (tanpa templat)",
    loadTemplate: "Muat baris templat",
    voucherSection: "Detail voucher",
    linesSection: "Baris posting seimbang",
    previewSection: "Pratinjau keseimbangan",
    addLine: "Tambah baris",
    removeLine: "Hapus",
    totalDebit: "Total debit",
    totalCredit: "Total kredit",
    balanced: "Seimbang",
    unbalanced: "Tidak seimbang ({{diff}})",
    openJournal: "Lihat entri jurnal",
    backToList: "Semua voucher internal",
    readOnlyNotice:
      "Anda hanya memiliki akses baca-saja ke buku besar perusahaan ini.",
    debitSide: "Debit",
    creditSide: "Kredit",
    selectAccount: "Pilih akun",
  },
  voucherType: {
    GENERAL: "Umum",
    ACCRUAL: "Akrual",
    DEFERRAL: "Penangguhan",
    PROVISION: "Provisi",
    ESTIMATED_ITEM: "Pos estimasi",
    ADJUSTMENT: "Penyesuaian",
  },
  voucherStatus: {
    POSTED: "Terposting",
    REVERSED: "Dibalik",
  },
  fields: {
    companyId: "Perusahaan",
    voucherId: "ID voucher",
    templateId: "Templat jurnal",
    voucherType: "Jenis voucher",
    accountingDate: "Tanggal akuntansi",
    currency: "Mata uang",
    description: "Deskripsi",
    evidenceReference: "Referensi bukti",
    memo: "Memo",
    idempotencyKey: "Kunci idempotensi",
    lines: "Baris posting",
    accountId: "Akun",
    accountCode: "Kode akun",
    accountName: "Nama akun",
    side: "Sisi",
    amount: "Jumlah",
    lineDescription: "Deskripsi baris",
    voucherNumber: "Nomor voucher",
    journalEntryId: "ID entri jurnal",
    journalEntryNumber: "Entri jurnal",
    periodId: "Periode akuntansi",
    status: "Status",
    total: "Total",
    page: "Halaman",
    pageSize: "Ukuran halaman",
    totalDebit: "Total debit",
    totalCredit: "Total kredit",
    createdAt: "Dibuat pada",
    idempotentReplay: "Pengulangan idempoten",
    vouchers: "Voucher internal",
  },
  placeholders: {
    evidenceReference: "mis. DOC-2026-014 / Memo #12",
    description: "Jelaskan penyesuaian akuntansi atau voucher internal",
    memo: "Catatan audit internal opsional",
    idempotencyKey: "Kunci unik opsional untuk mencegah posting ganda",
    lineDescription: "Memo baris",
  },
  errors: {
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengakses voucher internal.",
    },
    validation: {
      title: "Detail voucher tidak valid",
      description: "Periksa kolom voucher, akun, dan jumlah yang seimbang.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Anda tidak memiliki izin untuk tindakan ini di perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description:
        "Voucher atau templat yang diminta tidak ditemukan untuk perusahaan ini.",
    },
    conflict: {
      title: "Konflik posting",
      description:
        "Voucher tidak dapat diposting ke periode tertutup atau terkunci.",
    },
    server: {
      title: "Kesalahan server",
      description: "Tidak dapat memproses voucher internal saat ini.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description:
        "Terjadi kesalahan tak terduga saat memproses voucher internal.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Koneksi terputus saat memproses voucher internal.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description:
        "Anda memiliki perubahan yang belum disimpan di formulir ini.",
    },
    periodClosed:
      "Tidak ada periode akuntansi terbuka yang mencakup tanggal akuntansi yang dipilih.",
    invalidDate: "Masukkan tanggal kalender yang valid (TTTT-BB-HH).",
    invalidEvidence: "Berikan referensi bukti antara 1 hingga 200 karakter.",
    missingDescription:
      "Berikan deskripsi atau pilih templat dengan deskripsi bawaan.",
    missingLines:
      "Berikan minimal dua baris seimbang atau pilih templat jurnal tersimpan.",
    unbalancedLines:
      "Total debit dan kredit harus persis sama dan bernilai positif.",
    invalidAccount:
      "Setiap baris harus merujuk pada akun aktif yang dapat diposting milik perusahaan ini.",
    currencyMismatch:
      "Semua baris posting harus menggunakan mata uang akuntansi perusahaan.",
    templateNotFound:
      "Templat jurnal yang dipilih tidak ditemukan untuk perusahaan ini.",
  },
};
