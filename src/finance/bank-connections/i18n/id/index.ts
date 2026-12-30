import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  possibleDuplicateBookings:
    "Transaksi ini mungkin sudah ada dalam impor sebelumnya. Periksa akun bank di buku besar sebelum mencoba lagi. Belum ada transaksi yang disimpan.",
  privacyBeforeImport:
    "Atur privasi sebelum meninjau atau mengimpor transaksi.",
  previewResult: "Hasil pratinjau",
  importResult: "Hasil impor",
  bookingDay: "Tanggal pencatatan {{date}}",
  bookingWindow: "Periode pencatatan {{from}} sampai {{to}}",
  providerBookings: "Transaksi dari penyedia yang diperiksa",
  eligibleBookings: "Transaksi bisnis yang memenuhi syarat",
  savedBookings: "Dibukukan",
  previewPrivacyResult:
    "Transaksi yang dibuang tidak memenuhi aturan privasi. Pencocokan tagihan berjalan saat Anda menyimpan. Jika kecocokannya meragukan, transaksi tetap tidak dipasangkan.",
  importPrivacyResult:
    "Transaksi yang dibuang tidak memenuhi aturan privasi. Jika kecocokannya meragukan, transaksi tetap tidak dipasangkan dengan tagihan.",
  setup: "Siapkan sinkronisasi bank",
  setupHint:
    "Simpan akun buku besar dan tanggal mulai, lalu atur privasi. Pada tahap ini, transaksi belum dibaca.",
  privacyAction: "Atur privasi",
  privacyRequired: "Simpan pengaturan privasi sebelum membaca transaksi bank.",
  setupSaved:
    "Pengaturan sinkronisasi bank tersimpan. Sekarang Anda bisa mengatur aturan pemasok.",
  supplierTotals: "Total per pemasok yang cocok untuk periode ini",
  errors: {
    validation: {
      title: "Periksa isian",
      description:
        "Pilih perusahaan dan akun bank aktif yang bisa menerima pencatatan dalam mata uang perusahaan.",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Periksa koneksi, lalu coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk menggunakan rekonsiliasi bank.",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Peran Anda di perusahaan tidak mengizinkan tindakan ini.",
    },
    notFound: {
      title: "Entri atau akun bank tidak tersedia",
      description: "Periksa perusahaan dan akun bank yang dipilih.",
    },
    server: {
      title: "Operasi perbankan gagal",
      description: "Coba lagi. Operasi yang gagal tidak mengubah catatan.",
    },
    unknown: {
      title: "Terjadi kesalahan bank yang tidak terduga",
      description: "Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Perubahan Anda masih ada di formulir ini.",
    },
    conflict: {
      title: "Konflik rekonsiliasi bank",
      description:
        "Muat ulang rekening koran, lalu periksa entri yang dipilih.",
    },
  },
  maintenance: "Pemeliharaan sinkronisasi bank",
  maintenanceHint:
    "Hapus data pribadi yang sudah kedaluwarsa, ingatkan pemilik rekening sebelum izin berakhir, dan perbarui sinkronisasi yang sudah mendapat persetujuan.",
  completed: "Sinkronisasi diperbarui",
  failedFeeds: "Sinkronisasi yang perlu diperiksa",
  notified: "Pengingat izin sudah dikirim",
  syncEnabled: "Sinkronisasi bank harian aktif",
  matchedOnly: "Simpan hanya yang cocok dengan aturan pemasok",
  discardedCount: "Dibuang",
  autoMatched: "Dicocokkan dengan tagihan",
  discardHint:
    "Jika aktif, transaksi tanpa aturan bisnis dibuang tanpa jejak. Biarkan nonaktif: transaksi itu menunggu 30 hari di kotak periksa.",
  company: "Perusahaan",
  account: "Akun bank di buku besar",
  start: "Tanggal pencatatan pertama",
  daily: "Sinkronkan setiap hari",
  connect: "Hubungkan bank",
  review: "Tinjau transaksi",
  held: "Menunggu diperiksa",
  privateCount: "Privat",
  connected:
    "Impor pertama dimulai sekarang. Impor ini mengambil hingga satu tahun transaksi yang sudah dibukukan selagi bank masih menyediakannya.",
  failed: "Koneksi gagal diselesaikan. Coba hubungkan kembali.",
  consentFailure: {
    attemptUnavailable:
      "Tautan login bank ini sudah kedaluwarsa atau sudah dipakai. Pilih Hubungkan bank untuk mulai lagi.",
    denied:
      "Login bank dibatalkan atau ditolak. Pilih Hubungkan bank untuk mencoba lagi.",
    noLinkedAccounts:
      "Login ke bank berhasil, tetapi tidak ada rekening yang kembali. Jika bank menampilkan daftar rekening, pilih minimal satu. Jika tidak ada daftar, admin harus menautkan bank ini ke aplikasi Enable Banking lebih dulu (Control Panel, Link accounts). Lalu hubungkan lagi.",
    forbidden:
      "Hanya admin perusahaan yang bisa menghubungkan bank. Minta admin untuk melakukannya.",
    ledgerAccountUnavailable:
      "Akun bank di buku besar yang dipilih tidak aktif atau tidak bisa lagi dibukukan. Pilih akun aktif, lalu hubungkan lagi.",
    bankMismatch:
      "Bank mengonfirmasi bank atau jenis rekening yang berbeda dari pilihan Anda. Pilih bank yang tepat dan Pribadi atau Bisnis, lalu hubungkan lagi.",
    consentExpired:
      "Akses dari bank sudah berakhir. Hubungkan lagi untuk mendapat persetujuan baru.",
    providerUnavailable:
      "Bank atau Enable Banking tidak merespons. Tunggu beberapa menit, lalu hubungkan lagi.",
    providerRejected:
      "Enable Banking menolak respons bank. Hubungkan lagi. Jika gagal dua kali, hubungi dukungan dengan waktu percobaan.",
    applicationAccessDenied:
      "Enable Banking menolak akses untuk aplikasi ini. Periksa status aplikasi, lalu hubungkan lagi.",
    invalidSession:
      "Bank mengirim data rekening yang tidak bisa kami baca. Penyebabnya sudah dicatat. Hubungi dukungan dengan waktu percobaan.",
    unexpected:
      "Koneksi tidak bisa disimpan. Penyebabnya sudah dicatat. Coba lagi dalam beberapa menit.",
  },
  check: "Uji layanan koneksi bank",
  active: "Aplikasi aktif untuk mengakses informasi rekening.",
  inactive: "Aplikasi tidak aktif untuk mengakses informasi rekening.",
  appUnavailable: "Status aplikasi tidak tersedia.",
  linking:
    "Hubungkan bank untuk mengimpor transaksi yang sudah dibukukan. Transaksi bisnis masuk pembukuan, yang tidak dikenal menunggu Anda periksa.",
  pick: "Pilih rekening untuk melihat pratinjau transaksi yang sudah dibukukan.",
  finishPeriod: "Selesaikan periode ini",
  apply: "Jalankan impor",
  previewAction: "Pratinjau impor",
  dailyHint:
    "Pilih tanggal mulai dan tinjau kecocokan pemasok sebelum menjalankan impor.",
  importFile: "Impor file saja",
  title: "Rekening bank terhubung",
  description: "Bank mengirim transaksi baru ke sini secara otomatis.",
  select: "Pilih sinkronisasi bank",
  preview: "Hanya pratinjau",
  sync: "Sinkronkan transaksi bank",
  connection: "Koneksi bank",
  consentUntil: "Izin berlaku sampai",
  period: "Periode pencatatan",
  imported: "Diimpor",
  skipped: "Sudah diimpor",
  unavailable:
    "Sinkronisasi bank ini tidak tersedia. Periksa koneksi dan izin rekening.",
  consent:
    "Izin akses bank sudah berakhir. Perbarui izin melalui bank sebelum menyinkronkan.",
  rateLimit: "Bank sedang sibuk. Coba lagi nanti.",
  invalidResponse:
    "Bank mengirim rekening koran yang tidak lengkap. Posisi sinkronisasi terakhir tetap tersimpan.",
  windowTooLarge:
    "Terlalu banyak transaksi dalam rentang ini. Impor berkas rekening koran yang lebih kecil.",
  empty: "Belum ada rekening bank terhubung",
  noBookings: "Tidak ada transaksi yang dibukukan pada periode ini.",
  newBookings: "Transaksi baru",
  through: "Tanggal pencatatan terakhir yang diimpor",
  viewTransactions: "Lihat transaksi yang diimpor",
  connectedTitle: "Bank terhubung",
  failedTitle: "Bank belum terhubung",
  connectAgain: "Hubungkan lagi",
  bookedInto: "Dibukukan ke {{account}}",
  notInBooks: "Belum masuk pembukuan",
  mapHint:
    "Pilih akun bank di buku besar untuk rekening ini. Impor langsung dimulai setelahnya.",
  mapAction: "Bukukan ke akun ini",
  importFirst: "Impor riwayat",
  importNew: "Impor transaksi baru",
  importRunning: "Mengimpor transaksi yang dibukukan sejak {{date}}…",
  importRunningNew: "Mengimpor transaksi baru…",
  importRunningHint:
    "Prosesnya paling lama satu menit. Anda bisa tetap di halaman ini.",
  importFailed: "Impor berhenti",
  nextReview:
    "Berikutnya: tandai sebagai bisnis atau pribadi transaksi yang tidak dikenali aturan Anda ({{count}}).",
  nextMatch:
    "Berikutnya: cocokkan transaksi terbuka dengan faktur dan tagihan ({{count}}).",
  nextDone:
    "Semua transaksi yang diimpor sudah cocok. Transaksi baru masuk pada impor berikutnya.",
  reviewAction: "Periksa sekarang ({{count}})",
  matchAction: "Cocokkan transaksi ({{count}})",
  balances: {
    title: "Cek saldo bank",
    titleShort: "Cek saldo",
    description:
      "Membandingkan saldo yang dilaporkan bank dengan pembukuan Anda, hari demi hari. Pembayaran pribadi hanya dihitung sebagai total harian.",
    from: "Dari",
    to: "Sampai",
    feeds: "Rekening bank",
    rangeInvalid:
      "Pilih tanggal mulai sebelum tanggal akhir, paling jauh 400 hari.",
    booksInto: "Dibukukan ke {{account}}",
    latest: "Saldo bank {{amount}} pada {{date}}",
    types: {
      CLBD: "Saldo akhir hari itu",
      ITBD: "Yang sudah dibukukan hari itu sejauh ini",
      XPCD: "Termasuk pembayaran yang masih tertunda",
    },
    noBalance:
      "Belum ada saldo tersimpan. Sinkronisasi bank berikutnya akan membacanya.",
    needTwo:
      "Pengecekan dimulai setelah ada saldo dari dua hari berbeda. Sinkronisasi harian menambah satu setiap hari.",
    mismatchSummary:
      "Hari dengan selisih: {{count}}. Pada hari itu ada pembukuan yang hilang atau salah.",
    allMatch: "Semua hari cocok. Bank dan pembukuan sama.",
    table: "Cek saldo harian untuk {{name}}",
    columns: {
      day: "Hari",
      balance: "Saldo bank",
      bankChange: "Perubahan di bank",
      ledgerChange: "Dibukukan",
      privateSum: "Pribadi",
      notBooked: "Belum dibukukan",
      difference: "Hasil",
    },
    total: "{{from}} sampai {{to}}",
    compact: "Bank {{bank}} · dibukukan {{booked}} · pribadi {{private}}",
    matches: "Cocok",
    off: "Selisih {{amount}}",
    formula:
      "Perubahan di bank = dibukukan + pribadi + belum dibukukan. Belum dibukukan berisi mutasi bank tanpa jurnal dan pembayaran yang menunggu keputusan Anda.",
    noFeeds: "Belum ada koneksi bank",
    noFeedsHint:
      "Hubungkan bank di menu Rekening bank. Pengecekan dimulai dengan sinkronisasi pertama.",
    openCheck: "Cek saldo",
  },
  wallet: {
    title: "Baca dompet kripto",
    description:
      "Memasukkan transaksi kripto Revolut Anda ke kotak tinjauan. Tidak ada yang dibukukan.",
    from: "Sejak",
    action: "Baca dompet",
    read: "Transaksi dibaca",
    new: "Baru",
    known: "Sudah ditinjau atau menunggu",
    unpriced: "Tanpa nilai EUR",
    notConfigured: "Belum ada dompet kripto untuk koneksi bank ini.",
    checkInput: "Pilih tanggal mulai yang tidak di masa depan.",
    refused:
      "Revolut menolak kunci dompet. Pastikan kuncinya aktif dan boleh membaca transaksi.",
    unavailable:
      "Revolut tidak mengirim daftar lengkap. Tidak ada yang disimpan. Coba lagi beberapa menit lagi.",
  },
};
