import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "keuangan",
    treasury: "treasury",
    debt: "pinjaman",
    leases: "sewa",
  },
  facilityType: {
    BANK_LOAN: "Pinjaman bank",
    SHAREHOLDER_LOAN: "Pinjaman pemegang saham",
    FINANCE_LEASE: "Sewa pembiayaan",
    OPERATING_LEASE: "Sewa operasi",
  },
  amortizationMethod: {
    ANNUITY: "Anuitas (angsuran tetap)",
    LINEAR_PRINCIPAL: "Linear (pokok tetap)",
    INTEREST_ONLY: "Bunga saja / pelunasan akhir",
  },
  dayCountBasis: {
    "30_360": "30/360",
    ACT_365: "ACT/365",
    ACT_360: "ACT/360",
  },
  facilityStatus: {
    ACTIVE: "Aktif",
    PAID_OFF: "Lunas",
    CANCELLED: "Dibatalkan",
  },
  instalmentStatus: {
    SCHEDULED: "Terjadwal",
    POSTED: "Diposting",
    SKIPPED: "Dilewati",
  },
  list: {
    title: "Pinjaman & liabilitas sewa",
    titleShort: "Pinjaman & sewa",
    description:
      "Pantau pinjaman bank, pinjaman pemegang saham, serta jadwal sewa pembiayaan dan operasi beserta saldo tersisa dan posting buku besar.",
    success: "Fasilitas pinjaman dimuat",
    empty:
      "Belum ada fasilitas pinjaman atau liabilitas sewa yang dicatat untuk perusahaan ini.",
    createAction: "Pinjaman atau sewa baru",
    postInstalmentAction: "Posting angsuran",
    openJournal: "Buka jurnal",
    allTypes: "Semua jenis fasilitas",
    allStatuses: "Semua status",
    back: "Kembali",
    pickCompany:
      "Pilih perusahaan untuk memeriksa jadwal pinjaman dan liabilitas sewa.",
    currencyTotalsTitle: "Sisa saldo per mata uang",
    currencyTotalsHint:
      "Saldo dikelompokkan secara ketat per mata uang dan tidak pernah dijumlahkan antar mata uang berbeda.",
    facilitiesCount: "{{active}} aktif / {{total}} total",
    remainingPrincipal: "Sisa pokok",
    remainingInterest: "Sisa bunga",
    totalScheduledOutflow: "Arus keluar terjadwal",
    nextDueLabel:
      "Jatuh tempo berikutnya: #{{number}} pada {{date}} ({{amount}})",
    noUpcomingInstalment: "Tidak ada angsuran terjadwal berikutnya",
    progress: "{{posted}} / {{total}} diposting",
    instalmentsTitle: "Jadwal amortisasi",
    leaseDraftBadge:
      "Draf jadwal akuntansi — menunggu peninjauan kebijakan oleh akuntan",
    leaseSectionTitle: "Ringkasan liabilitas sewa & aset ROU (draf)",
    leaseDraftNotice:
      "Draf ringkasan IFRS 16 / PSAK 73 untuk liabilitas sewa dan aset hak-guna (ROU). Tinjau klasifikasi dan suku bunga diskonto bersama akuntan sebelum pelaporan.",
  },
  create: {
    title: "Buat jadwal pinjaman atau sewa",
    titleShort: "Pinjaman / sewa baru",
    description:
      "Atur fasilitas pinjaman atau sewa dengan amortisasi tepat hingga sen (anuitas, pokok tetap, atau bunga saja).",
    success: "Fasilitas dibuat",
    previewSuccess: "Pratinjau jadwal dihitung",
    createdNotice:
      "Fasilitas {{facilityNumber}} dibuat dengan {{count}} angsuran.",
    previewNotice:
      "Pratinjau dry-run dibuat untuk {{count}} angsuran. Tidak ada data yang disimpan.",
    submitAction: "Buat fasilitas",
    previewAction: "Pratinjau jadwal",
    detailsSection: "Ketentuan fasilitas & jadwal",
    accountsSection: "Akun GL default (opsional)",
    accountsHint:
      "Akun dapat ditautkan sekarang atau diberikan nanti saat memposting angsuran ke buku besar.",
    previewSection: "Pratinjau amortisasi tepat hingga sen",
    previewEmpty:
      "Masukkan pokok positif, tanggal mulai valid (TTTT-BB-HH), dan tenor (1–360 bulan).",
    previewSummary:
      "{{count}} angsuran · Pokok {{principal}} · Bunga {{interest}} · Total {{total}}",
    selectAccount: "Pilih akun",
    noAccountSelected: "Belum dipilih",
    viewFacilities: "Semua pinjaman & sewa",
    postFirstAction: "Posting angsuran #1",
    readOnlyNotice:
      "Anda hanya memiliki akses baca ke buku besar treasury perusahaan ini.",
    back: "Kembali",
  },
  postInstalment: {
    title: "Posting angsuran ke buku besar",
    titleShort: "Posting angsuran",
    description:
      "Memposting angsuran terjadwal secara atomik ke buku besar (Debit Liabilitas Pokok + Debit Beban Bunga / Kredit Bank atau Utang).",
    success: "Angsuran diposting ke buku besar",
    postedNotice:
      "Angsuran #{{number}} dari {{facilityNumber}} diposting sebagai jurnal {{entryNumber}}.",
    paidOffNotice:
      "Semua angsuran telah diposting — status fasilitas kini Lunas.",
    submitAction: "Posting ke buku besar",
    detailsSection: "Angsuran & tanggal posting",
    accountsSection: "Penggantian akun GL (opsional)",
    accountsHint:
      "Kosongkan untuk memakai akun yang tersimpan di fasilitas. Berikan kurs jika mata uang berbeda dari mata uang fungsional.",
    openJournal: "Buka entri jurnal",
    viewFacilities: "Kembali ke pinjaman & sewa",
    back: "Kembali",
  },
  fields: {
    companyId: "Perusahaan",
    facilityId: "ID fasilitas",
    facilityNumber: "Nomor fasilitas",
    facilityType: "Jenis fasilitas",
    amortizationMethod: "Metode amortisasi",
    dayCountBasis: "Basis hitungan hari",
    name: "Nama fasilitas",
    lenderName: "Pemberi pinjaman / lessor",
    currency: "Mata uang",
    principalAmount: "Jumlah pokok",
    annualInterestRatePercent: "Suku bunga tahunan (%)",
    startDate: "Tanggal mulai (TTTT-BB-HH)",
    termMonths: "Tenor (bulan)",
    residualValue: "Nilai residu / balon",
    liabilityAccountId: "Akun liabilitas pokok",
    interestExpenseAccountId: "Akun beban bunga",
    cashAccountId: "Akun bank / utang akrual",
    status: "Status",
    dryRun: "Pratinjau saja (dry-run)",
    instalmentId: "ID angsuran",
    instalmentNumber: "#",
    dueDate: "Tanggal jatuh tempo",
    postingDate: "Tanggal posting",
    exchangeRate: "Kurs (ke mata uang fungsional)",
    openingBalance: "Saldo awal",
    principalPayment: "Pokok",
    interestPayment: "Bunga",
    totalPayment: "Total angsuran",
    closingBalance: "Saldo akhir",
    journalEntryId: "ID entri jurnal",
    journalEntryNumber: "Entri jurnal",
    postedAt: "Diposting pada",
    total: "Total",
    facilities: "Fasilitas",
    instalments: "Angsuran",
    currencyTotals: "Total per mata uang",
    totalPrincipal: "Total pokok",
    totalInterest: "Total bunga",
    totalPayments: "Total pembayaran",
    remainingInstalments: "Sisa angsuran",
    presentValue: "Nilai kini liabilitas sewa (PV)",
    initialRouAsset: "Aset ROU awal",
    monthlyRouAmortization: "Amortisasi ROU bulanan",
    finalMonthRouAmortization: "Amortisasi ROU bulan terakhir",
    totalLeasePayments: "Total pembayaran sewa",
    totalInterestUnwinding: "Total beban bunga",
    impliedMonthlyPayment: "Angsuran bulanan tersirat",
  },
  placeholders: {
    name: "mis. Pinjaman modal kerja 2026",
    lenderName: "mis. Bank Mandiri / Erste Leasing",
    currency: "EUR",
    startDate: "2026-01-01",
    postingDate: "2026-02-01",
    exchangeRate: "1.0000",
  },
  errors: {
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengakses jadwal pinjaman dan liabilitas sewa.",
    },
    validation: {
      title: "Detail jadwal tidak valid",
      description:
        "Periksa pokok, nilai residu, suku bunga, tanggal, tenor, dan akun GL.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Anda tidak memiliki izin untuk melakukan tindakan ini untuk perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description:
        "Fasilitas pinjaman atau angsuran yang diminta tidak ditemukan.",
    },
    conflict: {
      title: "Konflik posting",
      description:
        "Angsuran ini sudah diposting, dibatalkan, atau berada pada periode akuntansi yang tertutup.",
    },
    server: {
      title: "Kesalahan server",
      description: "Tidak dapat memproses jadwal utang saat ini.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan tak terduga saat memproses jadwal utang.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Koneksi terputus saat memproses jadwal utang.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description:
        "Anda memiliki perubahan yang belum disimpan di formulir ini.",
    },
    invalidSchedule:
      "Pokok harus positif (maks. 2 desimal), nilai residu tidak boleh melebihi pokok, tanggal mulai harus TTTT-BB-HH, dan tenor 1–360 bulan.",
    invalidAccounts:
      "Semua akun GL harus aktif, dapat diposting, berbeda satu sama lain, dan milik perusahaan ini.",
    missingAccounts:
      "Akun liabilitas, beban bunga (jika bunga > 0), dan bank/utang diperlukan untuk memposting angsuran ini.",
    missingInstalmentTarget:
      "Tentukan ID angsuran atau nomor angsuran yang akan diposting.",
    facilityNotFound:
      "Fasilitas pinjaman tidak ditemukan untuk perusahaan ini.",
    facilityCancelled:
      "Tidak dapat memposting angsuran untuk fasilitas yang dibatalkan.",
    instalmentNotFound: "Angsuran tidak ditemukan untuk fasilitas ini.",
    alreadyPosted: "Angsuran ini sudah diposting ke buku besar.",
    instalmentNotScheduled:
      "Hanya angsuran terjadwal yang dapat diposting ke buku besar.",
    invalidPostingDate:
      "Masukkan tanggal posting yang valid dalam format TTTT-BB-HH.",
    periodClosed:
      "Tidak ada periode akuntansi terbuka yang mencakup tanggal posting yang dipilih.",
    exchangeRateRequired:
      "Kurs diperlukan ketika mata uang fasilitas berbeda dari mata uang fungsional perusahaan.",
    invalidJournalEntry:
      "Baris jurnal yang dihasilkan gagal validasi keseimbangan debit/kredit.",
  },
};
