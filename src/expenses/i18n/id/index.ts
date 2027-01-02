import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    openRepaymentsByEmployee: "Terutang per karyawan",
    openRepaymentsTotal: "Terutang kepada karyawan",
  },
  category: "Pengeluaran dan perjalanan",
  tags: {
    expenses: "Pengeluaran",
  },
  enums: {
    reportStatus: {
      draft: "Draf",
      submitted: "Diajukan",
      approved: "Disetujui",
      refused: "Ditolak",
      posted: "Diposting",
      paid: "Sudah diganti",
      cancelled: "Dibatalkan",
    },
    paidBy: {
      employee: "Karyawan (diganti)",
      company: "Perusahaan",
    },
    reportScope: {
      openRepayments: "Belum diganti",
      all: "Semua laporan",
      mine: "Laporan saya",
      toApprove: "Menunggu persetujuanmu",
      toPost: "Perlu diposting",
      toReimburse: "Perlu diganti",
    },
  },
  fields: {
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan pemilik laporan pengeluaran.",
    },
    reportId: {
      label: "Laporan pengeluaran",
      description: "Laporan pengeluaran yang akan dibuka.",
    },
    lineId: {
      label: "Baris pengeluaran",
      description: "Baris yang akan dihapus.",
    },
    employeeId: {
      label: "Karyawan",
      description:
        "Siapa yang mengeluarkan uang. Kosongkan untuk membuat laporan atas nama Anda sendiri.",
      placeholder: "Pilih karyawan",
    },
    employeeFilter: {
      description: "Hanya laporan milik karyawan ini.",
    },
    title: {
      label: "Judul",
      description:
        "Untuk apa pengeluaran ini, misalnya perjalanan dinas atau satu bulan.",
      placeholder: "Pameran di Surabaya, Maret",
    },
    currency: {
      label: "Mata uang",
      description: "Mata uang pada struk. Bawaannya mata uang perusahaan.",
      placeholder: "Mata uang perusahaan",
    },
    expenseDate: {
      label: "Tanggal",
      description: "Tanggal yang tertera di struk.",
    },
    description: {
      label: "Keterangan",
      description:
        "Apa yang dibeli, misalnya tiket kereta Jakarta ke Surabaya.",
      placeholder: "Tiket kereta Jakarta ke Surabaya",
    },
    merchant: {
      label: "Penjual",
      description: "Siapa yang dibayar: toko, maskapai, atau restoran.",
      placeholder: "KAI",
    },
    accountId: {
      label: "Akun biaya",
      description:
        "Akun tempat biaya dibukukan (perjalanan, makan, kantor). Kosong = biaya operasional umum.",
      placeholder: "Pilih akun biaya",
    },
    amount: {
      label: "Jumlah (bruto)",
      description: "Total di struk, sudah termasuk PPN.",
    },
    taxRate: {
      label: "Tarif PPN %",
      description:
        "Tarif PPN di struk, misalnya 11 atau 12. Isi 0 jika tidak ada.",
    },
    paidBy: {
      label: "Dibayar oleh",
      description:
        "Karyawan = dibayar pakai uang pribadi lalu diganti. Perusahaan = dibayar dengan kartu perusahaan atau kas.",
    },
    dimensionId: {
      label: "Pusat biaya atau proyek",
      description: "Dimensi tempat biaya ini dilaporkan.",
      placeholder: "Pilih dimensi",
    },
    projectId: {
      label: "Proyek",
      description: "Proyek yang menanggung biaya ini.",
    },
    refusedReason: {
      label: "Alasan",
      description: "Mengapa laporan dikembalikan ke karyawan.",
      placeholder: "Struk hotel belum dilampirkan.",
    },
    postingDate: {
      label: "Tanggal posting",
      description: "Tanggal jurnal. Bawaannya hari ini.",
    },
    companyPaidAccountId: {
      label: "Dibayar dari akun",
      description:
        "Akun kartu perusahaan, bank, atau kas yang dipakai untuk membayar baris yang ditanggung perusahaan.",
      placeholder: "Pilih akun kartu atau bank",
    },
    bankAccountId: {
      label: "Bayar dari",
      description: "Akun bank atau kas sumber pembayaran. Kosong = bank utama.",
      placeholder: "Pilih akun bank",
    },
    paidAt: {
      label: "Tanggal pembayaran",
      description: "Tanggal uang dibayarkan ke karyawan. Bawaannya hari ini.",
    },
    scope: {
      label: "Tampilan",
      description: "Laporan mana yang ditampilkan.",
    },
    status: {
      label: "Status",
      description: "Hanya laporan dengan status ini.",
    },
    search: {
      label: "Cari",
      description: "Nomor, judul, atau karyawan.",
      placeholder: "Cari nomor, judul, atau karyawan",
    },
    page: {
      label: "Halaman",
      description: "Halaman daftar.",
    },
    pageSize: {
      label: "Per halaman",
      description: "Jumlah laporan per halaman.",
    },
  },
  response: {
    openAmount: "Sisa penggantian",
    id: "ID",
    count: "Laporan",
    currentPage: "Halaman",
    pageSizeApplied: "Per halaman",
    pageCount: "Jumlah halaman",
    selectedCompanyId: "Perusahaan",
    canCreate: "Dapat membuat laporan pengeluaran",
    canRecordBills: "Dapat mencatat tagihan pemasok",
    canManageEmployees: "Dapat mengelola karyawan",
    canWrite: "Boleh mengubah",
    reportNumber: "Nomor",
    title: "Judul",
    employeeName: "Karyawan",
    status: "Status",
    currency: "Mata uang",
    total: "Total",
    taxAmount: "PPN",
    netAmount: "Neto",
    reimbursableTotal: "Perlu diganti",
    companyPaidTotal: "Dibayar perusahaan",
    firstExpenseDate: "Tanggal",
    lineCount: "Baris",
    submittedAt: "Diajukan",
    approvedAt: "Disetujui",
    refusedReason: "Alasan penolakan",
    journalEntryNumber: "Jurnal",
    postedAt: "Diposting",
    paymentJournalEntryNumber: "Jurnal pembayaran",
    paidAt: "Diganti",
    createdAt: "Dibuat",
    receiptCount: "Struk",
    receiptsRequired: "Struk wajib",
    lines: "Baris pengeluaran",
    report: "Laporan pengeluaran",
    canEdit: "Boleh mengedit",
    canSubmit: "Boleh mengajukan",
    canDecide: "Boleh memutuskan",
    canPost: "Boleh memposting",
    canReimburse: "Boleh mengganti",
    canCancel: "Boleh membatalkan",
  },
  create: {
    title: "Laporan pengeluaran baru",
    titleShort: "Laporan baru",
    description:
      "Buat laporan pengeluaran untuk diri sendiri atau, sebagai pemilik, admin, atau akuntan, untuk karyawan.",
    success: {
      title: "Laporan dibuat",
      description: "Tambahkan baris pengeluaran dan lampirkan struknya.",
    },
    widget: {
      send: "Kirim untuk persetujuan",
      receiptRequired: "Tambahkan foto atau PDF bukti pembayaran.",
      forWhom: "Siapa yang membayar?",
      forMe: "Saya",
      receipt: "Bukti pembayaran",
      more: "Lainnya",
      titleHelp: "Tulis untuk apa kamu membayar.",
      amountHelp: "Masukkan jumlah minimal 0,01.",
      taxHelp: "Masukkan tarif pajak antara 0 dan 100%.",
      receiptTooLarge: "Pilih berkas yang lebih kecil.",
      receiptUnreadable: "Pilih foto yang jelas atau PDF.",
      savedAmount: "Draf sebesar {{amount}} tersimpan",
      trip: "Perjalanan dinas",
      saveReceipt: "Simpan bukti",
      savedForTrip:
        "Bukti tersimpan bersama perjalanan. Uangnya dibayar bersama tunjangan setelah perjalanan diselesaikan.",
      savedReady: "Bukti pembayaran terlampir. Ajukan biaya untuk disetujui.",
      savedNeedsAmount:
        "Bukti pembayaran terlampir. Tambahkan jumlah sebelum mengajukan biaya.",
      savedNeedsReceipt: "Lampirkan bukti pembayaran sebelum mengajukan biaya.",
      submit: "Simpan draf",
      tripTitle: "Tambahkan bukti ke perjalanan",
    },
  },
  list: {
    title: "Laporan pengeluaran",
    titleShort: "Laporan pengeluaran",
    description:
      "Laporan pengeluaran per status: milik Anda, yang menunggu persetujuan Anda, dan yang perlu diposting atau diganti.",
    success: {
      title: "Laporan dimuat",
      description: "Laporan pengeluaran ditampilkan.",
    },
  },
  get: {
    title: "Laporan pengeluaran",
    titleShort: "Laporan",
    description:
      "Satu laporan pengeluaran beserta baris, struk, persetujuan, dan jurnalnya.",
    success: {
      title: "Laporan dimuat",
      description: "Laporan pengeluaran ditampilkan.",
    },
  },
  update: {
    title: "Edit laporan pengeluaran",
    titleShort: "Edit",
    description: "Ubah judul atau mata uang selama laporan masih berupa draf.",
    success: {
      title: "Laporan disimpan",
      description: "Perubahan sudah disimpan.",
    },
    widget: {
      submit: "Simpan",
    },
  },
  lineAdd: {
    title: "Tambah pengeluaran",
    titleShort: "Tambah pengeluaran",
    description:
      "Tambahkan satu struk ke laporan: tanggal, keterangan, jumlah bruto, tarif PPN, dan siapa yang membayar.",
    success: {
      title: "Pengeluaran ditambahkan",
      description: "Total laporan sudah diperbarui.",
    },
    widget: {
      submit: "Tambah pengeluaran",
    },
  },
  lineRemove: {
    title: "Hapus pengeluaran",
    titleShort: "Hapus",
    description: "Hapus satu baris dari laporan berstatus draf atau ditolak.",
    success: {
      title: "Pengeluaran dihapus",
      description: "Total laporan sudah diperbarui.",
    },
    widget: {
      chooseExpense: "Buka laporan dan pilih pengeluaran yang ingin dihapus.",
      consequence: "Baris dihapus dan total dihitung ulang.",
      submit: "Hapus baris",
    },
  },
  submit: {
    title: "Ajukan untuk disetujui",
    titleShort: "Ajukan",
    description:
      "Kirim laporan ke atasan. Baris terkunci sampai laporan disetujui atau ditolak.",
    success: {
      title: "Laporan diajukan",
      description: "Pengeluaranmu menunggu persetujuan.",
    },
    widget: {
      consequence:
        "Kirim pengeluaran untuk diperiksa. Jika dikembalikan, kamu bisa mengubahnya.",
      submit: "Ajukan",
    },
  },
  approve: {
    title: "Setujui laporan",
    titleShort: "Setujui",
    description:
      "Setujui laporan yang diajukan. Hanya atasan karyawan, pemilik, atau admin yang bisa, bukan karyawan itu sendiri.",
    success: {
      title: "Laporan disetujui",
      description: "Bagian akuntansi sekarang bisa mempostingnya.",
    },
    widget: {
      approvedFor: "{{amount}} untuk {{name}} disetujui.",
      consequence:
        "Jumlahnya dikonfirmasi. Selanjutnya bagian akuntansi membukukan laporan ini.",
      submit: "Setujui",
    },
  },
  refuse: {
    title: "Tolak laporan",
    titleShort: "Tolak",
    description:
      "Kembalikan laporan yang diajukan ke karyawan beserta alasannya. Karyawan bisa memperbaiki lalu mengajukan lagi.",
    success: {
      title: "Laporan ditolak",
      description: "Karyawan melihat alasannya dan bisa memperbaiki laporan.",
    },
    widget: {
      consequence: "Laporan dikembalikan ke karyawan dengan alasan dari Anda.",
      submit: "Tolak",
    },
  },
  post: {
    title: "Posting ke buku besar",
    titleShort: "Posting",
    description:
      "Bukukan laporan yang disetujui: biaya dan PPN masukan di debit, karyawan dan kartu perusahaan di kredit.",
    success: {
      title: "Laporan diposting",
      description: "Jurnal sudah dibukukan.",
    },
    widget: {
      consequence:
        "Satu jurnal yang seimbang dibukukan. Baris yang dibayar karyawan menjadi utang perusahaan kepada karyawan tersebut.",
      companyPaidHint:
        "Sebagian baris dibayar perusahaan. Pilih akun kartu, bank, atau kas.",
      submit: "Posting",
    },
  },
  reimburse: {
    title: "Ganti biaya karyawan",
    titleShort: "Ganti biaya",
    description:
      "Kembalikan uang karyawan: utang kepada karyawan dilunasi dari bank.",
    success: {
      title: "Biaya karyawan sudah diganti",
      description: "Laporan ditutup.",
    },
    widget: {
      consequence:
        "Membukukan utang karyawan ke bank sebesar jumlah yang perlu diganti, lalu menutup laporan.",
      submit: "Ganti biaya",
    },
  },
  cancel: {
    title: "Batalkan laporan",
    titleShort: "Batalkan",
    description:
      "Batalkan laporan yang belum diposting. Laporan yang sudah diposting dikoreksi dengan jurnal pembalik.",
    success: {
      title: "Laporan dibatalkan",
      description: "Laporan tetap ada di daftar dengan status dibatalkan.",
    },
    widget: {
      consequence: "Laporan ditutup dan tidak ada yang dibukukan.",
      submit: "Batalkan laporan",
    },
  },
  repayment: {
    mark: "Tandai sudah dibayar",
    explain:
      "Tandai setelah kamu membayar jumlah yang tertera. Tanggal pembayaran akan disimpan. Kamu dapat mencatatnya di pembukuan secara terpisah.",
    marked: "Ditandai sudah dibayar",
    markedDescription: "Pembayaran telah dicatat.",
    markedAmount: "Pembayaran {{amount}} untuk {{name}} telah dicatat.",
    changed:
      "Jumlah terutang berubah. Buka kembali daftar dan periksa jumlah terbaru.",
    book: "Catat pembayaran di pembukuan",
  },
  widget: {
    unnamedApprover:
      "Orang yang berwenang dapat memeriksa pengeluaran ini. Tanyakan siapa yang menangani persetujuan di perusahaanmu.",
    approvers: "Siapa yang bisa menyetujui?",
    approverNames: "Pengajuan ini bisa disetujui oleh {{names}}.",
    noApprover:
      "Belum ada orang lain yang bisa menyetujui pengajuan ini. Minta perusahaan memberi orang lain izin untuk menyetujui pengeluaran.",
    manageApprovers: "Kelola akses perusahaan",
    approvalQueue:
      "Daftar ini berisi pengeluaran yang bisa kamu setujui. Pengeluaranmu ada di bagian “{{mine}}”.",
    back: "Kembali",
    loading: "Memuat laporan pengeluaran…",
    retry: "Coba lagi",
    noCompany: "Buat atau bergabung dengan perusahaan terlebih dahulu.",
    newReport: "Laporan baru",
    allReports: "Semua laporan",
    openReport: "Buka laporan",
    empty: "Belum ada laporan pengeluaran.",
    reimbursementTitle: "Penggantian biaya karyawan",
    useBillsHint: "Catat struk dan faktur pembelian usaha di Tagihan Pemasok.",
    addEmployeeHint:
      "Tambahkan karyawan aktif sebelum mengajukan penggantian biaya.",
    linkEmployeeHint:
      "Minta admin perusahaan menautkan akun Anda ke karyawan aktif agar Anda dapat mengajukan klaim.",
    recordBill: "Catat tagihan pemasok",
    openEmployees: "Buka daftar karyawan",
    emptyHint: "Buat laporan, tambahkan struk, lalu ajukan.",
    nothingToApprove: "Tidak ada yang menunggu persetujuan Anda.",
    nothingToPost: "Tidak ada laporan disetujui yang perlu diposting.",
    nothingToReimburse: "Tidak ada karyawan yang menunggu penggantian biaya.",
    select: "Buka laporan",
    edit: "Edit",
    addLine: "Tambah pengeluaran",
    removeLine: "Hapus",
    submit: "Ajukan",
    approve: "Setujui",
    refuse: "Tolak",
    post: "Posting",
    reimburse: "Ganti biaya",
    cancel: "Batalkan laporan",
    openJournal: "Jurnal",
    openPayment: "Jurnal pembayaran",
    openEmployee: "Karyawan",
    details: "Laporan",
    amounts: "Jumlah",
    accounting: "Akuntansi",
    noLines: "Belum ada pengeluaran. Tambahkan struk pertama.",
    noValue: "Belum diisi",
    colDate: "Tanggal",
    colDescription: "Keterangan",
    colAccount: "Akun",
    colPaidBy: "Dibayar oleh",
    colTax: "PPN",
    colAmount: "Jumlah",
    refusedTitle: "Ditolak",
    receiptsMissing: "Lampirkan minimal satu struk sebelum mengajukan.",
    blocked: "Langkah ini belum bisa dilakukan untuk laporan ini.",
  },
  errors: {
    validation: {
      title: "Periksa isian",
      description: "Ada kolom yang kosong atau tidak valid.",
    },
    network: {
      title: "Masalah koneksi",
      description: "Server tidak dapat dijangkau. Coba lagi.",
    },
    unauthorized: {
      title: "Masuk",
      description: "Masuk untuk mengelola laporan pengeluaran.",
    },
    forbidden: {
      title: "Tidak diizinkan",
      description: "Peran Anda di perusahaan tidak mengizinkan tindakan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description:
        "Laporan pengeluaran ini tidak ada atau Anda tidak berhak melihatnya.",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan di sisi kami. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi sesuatu yang tidak terduga. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda terlebih dahulu.",
    },
    conflict: {
      title: "Belum bisa sekarang",
      description:
        "Laporan sudah berubah sementara itu. Muat ulang lalu coba lagi.",
    },
    notSelfService:
      "Anda hanya bisa mengelola laporan pengeluaran milik sendiri.",
    selfApproval:
      "Anda tidak bisa menyetujui atau menolak laporan pengeluaran milik sendiri.",
    notApprover:
      "Hanya atasan karyawan, pemilik, atau admin yang bisa memutuskan laporan ini.",
    notFinance: "Hanya pemilik, admin, atau akuntan yang bisa melakukan ini.",
    wrongStatus:
      "Status laporan: {{status}}. Langkah ini belum bisa dilakukan.",
    notEditable:
      "Baris hanya bisa diubah selama laporan berstatus draf atau ditolak.",
    noLines: "Tambahkan minimal satu pengeluaran terlebih dahulu.",
    receiptMissing: "Lampirkan minimal satu struk sebelum mengajukan.",
    refuseReason: "Tulis alasan Anda menolak laporan ini.",
    noEmployee:
      "Pilih karyawan yang mengeluarkan uangnya. Untuk pengeluaran sendiri, minta admin menautkan login Anda di Karyawan.",
    employeeInvalid: "Karyawan ini tidak bekerja di perusahaan tersebut.",
    accountInvalid: "Pilih akun biaya yang aktif di perusahaan ini.",
    dimensionInvalid: "Pilih dimensi yang aktif di perusahaan ini.",
    projectInvalid: "Pilih proyek milik perusahaan ini.",
    lineNotFound: "Baris ini tidak ada di laporan.",
    companyPaidAccountRequired:
      "Sebagian baris dibayar perusahaan. Pilih akun kartu, bank, atau kas yang dipakai untuk membayarnya.",
    companyPaidAccountInvalid:
      "Pilih akun bank, kas, atau utang jangka pendek milik perusahaan ini.",
    employeePayableMissing:
      'Belum ada akun utang kepada karyawan. Buat akun kewajiban dengan subtipe "Utang penggantian biaya karyawan" (EMPLOYEE_PAYABLE) atau atur subtipe itu pada akun yang sudah ada.',
    postingReversed:
      "Pencatatan laporan ini sudah dibatalkan. Catat ulang laporan sebelum Anda membayarnya.",
    paidBeforePosting:
      "Tanggal pembayaran lebih awal dari tanggal pencatatan {{date}}. Pilih {{date}} atau sesudahnya.",
    periodClosed:
      "Tidak ada periode akuntansi terbuka untuk {{date}}. Buka periodenya atau pilih tanggal lain.",
    posting:
      "Jurnal gagal dibukukan. Periksa akun-akunnya dan, untuk mata uang asing, kurs yang dipakai.",
    nothingToReimburse:
      "Tidak ada yang perlu diganti: semua baris dibayar perusahaan.",
    bankAccountInvalid:
      "Pilih akun bank atau kas yang aktif di perusahaan ini.",
    tripCurrency:
      "Bukti perjalanan ini dalam {{currency}}. Isi jumlah yang ditagih ke kartu Anda dalam {{currency}}.",
  },
  trip: {
    belongs: "Bukti perjalanan ke {{destination}}",
    sentTogether:
      "Semua menunggu di sini sampai perjalanan diselesaikan. Lalu uang harian ditambahkan dan semuanya diajukan bersama.",
    open: "Buka perjalanan",
    back: "Kembali ke perjalanan",
    perDiem: "Uang harian perjalanan",
    mileage: "Penggantian kilometer mobil sendiri",
  },
};
