import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    travel: "perjalanan dinas",
    fleet: "mobil dinas",
    tax: "pajak",
  },
  enums: {
    status: {
      withdrawn: "Ditarik",
      requested: "Menunggu persetujuan",
      approved: "Disetujui",
      rejected: "Ditolak",
      settled: "Selesai",
    },
    transport: {
      companyVehicle: "Mobil dinas",
      privateCar: "Mobil pribadi",
      publicTransport: "Kereta, bus, atau pesawat",
      other: "Lainnya",
    },
    decision: {
      approve: "Setujui perjalanan",
      reject: "Tolak perjalanan",
    },
    tripPurpose: {
      business: "Dinas",
      private: "Pribadi",
    },
    fuel: {
      petrol: "Bensin",
      diesel: "Solar",
      hybrid: "Hibrida",
      plugInHybrid: "Hibrida plug-in",
      electric: "Listrik",
      gas: "Gas (LPG, CNG)",
    },
    issue: {
      gap: "Ada km yang hilang di antara dua perjalanan",
      overlap: "Dua perjalanan mencatat km yang sama",
      order: "Dua perjalanan urutannya terbalik",
    },
    tripChange: {
      corrected: "Dikoreksi",
      cancelled: "Dibatalkan",
    },
    ownership: {
      bought: "Dibeli",
      leased: "Leasing",
      rented: "Disewa",
      private: "Pribadi",
    },
    distanceWay: {
      both: "Pulang pergi",
      oneWay: "Sekali jalan, dihitung dua kali",
    },
  },
  fields: {
    companyId: "Perusahaan",
    employeeId: "Pegawai yang bertugas",
    employeeIdHelp: "Kosongkan untuk mencatat perjalanan atas nama Anda.",
    status: "Status",
    purpose: "Tujuan dinas",
    destination: "Kota tujuan",
    destinationCountry: "Negara tujuan",
    destinationCountryHelp: "Kode dua huruf, misalnya DE atau SK.",
    departAt: "Berangkat",
    returnAt: "Kembali",
    transport: "Transportasi",
    vehicleId: "Mobil",
    distanceKm: "Kilometer yang ditempuh",
    breakfasts: "Sarapan yang disediakan",
    lunches: "Makan siang yang disediakan",
    dinners: "Makan malam yang disediakan",
    mealsHelp:
      "Makan yang dibayar perusahaan atau tuan rumah mengurangi uang harian.",
    foreignDailyRate: "Uang harian luar negeri",
    foreignDailyRateHelp:
      "Tarif satu hari penuh untuk negara tujuan sesuai tabel resmi. Wajib untuk perjalanan ke luar negeri.",
    advance: "Uang muka yang dibayarkan",
    decision: "Keputusan",
    note: "Catatan",
    perDiemAccountId: "Akun uang harian",
    mileageAccountId: "Akun penggantian kilometer",
    accountHelp: "Kosongkan agar akuntan memilih akunnya saat posting.",
    orderNumber: "Perjalanan",
    perDiem: "Uang harian",
    mileage: "Penggantian per kilometer (mobil pribadi)",
    total: "Total",
    netDue: "Sisa yang dibayar ke pegawai",
    expenseReport: "Laporan pengeluaran",
    days: "Hari",
    day: "Hari",
    hours: "Jam",
    allowance: "Uang harian",
    mealCut: "Potongan makan",
    amount: "Jumlah",
    profileId: "Aturan negara",
    legalBasis: "Dasar hukum",
    currency: "Mata uang",
    orders: "Perjalanan",
    assetId: "Aset di pembukuan",
    plate: "Nomor polisi",
    fuel: "Bahan bakar",
    powerKw: "Tenaga mesin (kW)",
    engineCc: "Kapasitas mesin (cm³)",
    firstRegistration: "Registrasi pertama",
    annualTaxBase: "Pajak kendaraan tahunan dari tabel tarif",
    annualTaxBaseHelp:
      "Jumlah tahunan untuk mesin ini menurut tabel resmi, sebelum penyesuaian usia dan bahan bakar.",
    businessUseFrom: "Dipakai untuk dinas sejak",
    businessUseTo: "Dipakai untuk dinas sampai",
    from: "Dari",
    to: "Ke",
    driverEmployeeId: "Pengemudi",
    travelOrderId: "Perjalanan dinas",
    tripDate: "Tanggal",
    odometerStart: "Odometer awal",
    odometerEnd: "Odometer akhir",
    tripPurpose: "Jenis perjalanan",
    route: "Rute",
    fuelLitres: "Bahan bakar (liter)",
    fuelCost: "Biaya bahan bakar",
    km: "Km",
    trips: "Perjalanan",
    businessKm: "Km dinas",
    privateKm: "Km pribadi",
    businessShare: "Porsi dinas",
    consumption: "Liter per 100 km",
    findings: "Pemeriksaan odometer",
    vehicleName: "Mobil",
    taxYear: "Tahun pajak",
    advancesPaid: "Angsuran yang sudah dibayar",
    months: "Bulan pemakaian",
    agePercent: "Penyesuaian usia (%)",
    fuelPercent: "Penyesuaian bahan bakar (%)",
    exempt: "Bebas pajak",
    missingBase: "Jumlah tahunan belum diisi",
    tax: "Pajak",
    totalTax: "Pajak setahun",
    balance: "Sisa yang harus dibayar",
    dueDate: "Jatuh tempo",
    frequency: "Angsuran tahun depan",
    instalments: "Jadwal angsuran",
    number: "No.",
    savedAt: "Disimpan",
    odometer: "Odometer",
    occasion: "Pelanggan atau alasan",
    name: "Merek dan model",
    ownership: "Kepemilikan",
    firstOdometer: "Angka odometer",
    firstOdometerHelp: "Buku perjalanan dimulai dari angka ini.",
    firstOdometerOn: "Dibaca pada",
    assetIdHelp: "Hanya untuk mobil yang dibeli. Bisa dihubungkan nanti.",
    distanceWay: "Kilometer ini untuk",
  },
  frequency: {
    NONE: "Tanpa angsuran",
    QUARTERLY: "Per kuartal",
    MONTHLY: "Bulanan",
  },
  list: {
    search: "Cari tempat, orang, atau nomor perjalanan",
    from: "Bepergian sejak",
    to: "Bepergian sampai",
    title: "Perjalanan dinas",
    titleShort: "Perjalanan",
    description:
      "Setiap perjalanan dinas lengkap dengan persetujuan, uang harian, penggantian kilometer, dan pertanggungjawaban.",
    success: "Perjalanan dimuat",
    empty: "Belum ada perjalanan dinas.",
  },
  get: {
    waitsFor: "Menunggu persetujuan {{names}}",
    noApprover:
      "Belum ada orang lain di perusahaan ini yang bisa menyetujui perjalanan. Tambahkan pemilik atau admin, atau tentukan atasan orang yang bepergian.",
    howPaid:
      'Setelah perjalanan, tekan "Selesaikan". Uang harian dan bukti diajukan bersama lalu dibayar.',
    approvers: "Bisa menyetujui",
    decidedBy: "Diputuskan oleh",
    decidedOn: "Diputuskan pada",
    approvedBy: "Disetujui oleh {{name}} pada {{date}}",
    rejectedBy: "Ditolak oleh {{name}} pada {{date}}",
    addReceipt: "Tambah bukti",
    openTrip: "Buka perjalanan dinas",
    loggedDistance: "Jarak di buku catatan kendaraan",
    noLoggedDistance: "Belum ada perjalanan yang dicatat",
    companyCarHelp:
      "Mobil perusahaan tidak mendapat penggantian biaya per kilometer.",
    title: "Perjalanan dinas",
    titleShort: "Perjalanan",
    description:
      "Satu perjalanan dinas dengan persetujuan, uang harian, penggantian kilometer, dan laporan pengeluaran.",
    success: "Perjalanan dimuat",
    trip: "Perjalanan",
    back: "Kembali",
    meals: "Makan yang disediakan",
    mealCounts:
      "Sarapan: {{breakfasts}}, makan siang: {{lunches}}, makan malam: {{dinners}}",
    onTheWay: "Di perjalanan",
    howPaidLater:
      "Setelah disetujui, perjalanan ini kamu selesaikan di halaman ini. Uang harian dan bukti dibayar bersama.",
    driveRecorded: "{{km}} km tercatat di buku perjalanan",
  },
  create: {
    time: "Jam",
    needDateAndTime: "Pilih tanggal dan isi jam.",
    needDate: "Pilih tanggal.",
    needTime: "Isi jam, misalnya 08:30.",
    badTime: "Ini bukan jam. Tulis seperti ini: 08:30.",
    clock: "{{label}} (format waktu 24 jam)",
    title: "Ajukan perjalanan dinas",
    titleShort: "Perjalanan baru",
    description:
      "Isi tujuan dan waktunya. Di bawah langsung terlihat uang yang kembali.",
    success: "Perjalanan diajukan",
    submit: "Minta persetujuan",
    more: "Makan yang sudah dibayar, uang muka",
    forMe: "Saya sendiri",
    tooManyMeals: "Lebih banyak dari jumlah hari perjalanan ({{days}}).",
    noCar: "Tanpa buku perjalanan",
  },
  update: {
    title: "Ubah perjalanan dinas",
    titleShort: "Ubah",
    description:
      "Perbaiki tanggal, tempat, atau kendaraan. Setelah itu perjalanan perlu disetujui lagi.",
    success: "Perjalanan diubah",
    submit: "Simpan dan minta persetujuan",
  },
  withdraw: {
    receiptsStay:
      "Struk yang tersimpan tetap menjadi draf di pengeluaranmu. Kalau kamu tetap membayar sesuatu, kirim dari sana.",
    title: "Tarik perjalanan dinas",
    titleShort: "Tarik",
    description:
      "Perjalanan ini batal. Di daftar tetap tercatat sebagai ditarik.",
    success: "Perjalanan ditarik",
    submit: "Tarik perjalanan",
  },
  decide: {
    title: "Setujui atau tolak perjalanan",
    titleShort: "Setujui atau tolak",
    description:
      "Atasan pegawai, pemilik, atau admin memutuskan sebelum berangkat. Tidak ada yang menyetujui perjalanannya sendiri.",
    success: "Keputusan disimpan",
    submit: "Simpan keputusan",
  },
  settle: {
    title: "Pertanggungjawaban perjalanan dinas",
    titleShort: "Selesaikan",
    description:
      "Periksa yang sebenarnya terjadi: waktu kembali, km, dan makan. Jumlah di bawah ikut berubah.",
    success: "Perjalanan diselesaikan",
    submit: "Selesaikan perjalanan",
    openReport: "Buka laporan pengeluaran",
    meals: "Makan yang tidak Anda bayar sendiri",
    accounts: "Akun untuk pembukuan",
  },
  vehicle: {
    title: "Tambah mobil",
    titleShort: "Mobil",
    description:
      "Cukup model, nomor polisi, dan angka odometer. Setelah itu catat perjalanan pertama.",
    success: "Mobil disimpan",
    submit: "Simpan mobil",
    editTitle: "Ubah data mobil",
    more: "Pajak kendaraan dan pembukuan",
  },
  logbook: {
    check: "Masih ada yang belum cocok",
    gapText:
      "Ada {{km}} km yang belum tercatat antara perjalanan {{first}} dan {{second}} ({{from}} sampai {{to}} km).",
    overlapText:
      "Perjalanan {{first}} dan {{second}} sama-sama mencatat km {{from}} sampai {{to}}.",
    showMore: "Tampilkan {{count}} lagi",
    chooseVehicle: "Pilih mobil",
    noVehicles: "Belum ada mobil",
    periodFrom: "Awal periode",
    periodTo: "Akhir periode",
    title: "Buku perjalanan kendaraan",
    titleShort: "Buku perjalanan",
    description:
      "Setiap perjalanan dengan angka odometernya. Pilih mobil, catat perjalanan, atau buka satu untuk memperbaikinya.",
    success: "Buku perjalanan dimuat",
    show: "Tampilkan buku perjalanan",
    emptyCar: "Belum ada perjalanan untuk mobil ini.",
    empty: "Belum ada perjalanan mobil ini pada periode ini.",
    noFindings: "Angka odometer sudah sesuai.",
    chooseCar: "Pilih mobil",
    orderText:
      "Di odometer, perjalanan {{second}} ada setelah perjalanan {{first}} (di {{to}} km), tetapi tanggalnya lebih awal. Ada tanggal atau angka yang salah.",
    enterMissing: "Catat perjalanan yang terlewat",
    nothingFound: "Tidak ada perjalanan yang cocok dengan pencarian.",
    search: "Cari tempat, pelanggan, pengemudi, atau tanggal",
    driveCount: "Perjalanan: {{count}}",
    lastReading: "Odometer terakhir",
    noReading: "Belum ada catatan",
    noFuel: "Belum ada catatan BBM",
    noDriver: "Pengemudi belum diisi",
    cancelled: "Dibatalkan",
    corrected: "dikoreksi",
    downloadCsv: "Unduh untuk Excel",
    copyCsv: "Salin sebagai tabel",
    copiedCsv: "Tersalin",
    copyFailed: "Gagal menyalin. Coba lagi.",
    firstReading: "angka pertama",
    gapFirst:
      "Ada {{km}} km yang hilang antara angka pertama ({{from}} km pada {{first}}) dan perjalanan {{second}}.",
    askForCar: "Minta pemilik, admin, atau akuntan untuk menambahkannya.",
    period: "Periode",
  },
  trip: {
    routeHelp: "Dari mana ke mana, misalnya Jakarta - Bandung - Jakarta.",
    chooseDate: "Pilih tanggal",
    noOrder: "Tanpa perjalanan dinas",
    linkHelp:
      "Untuk berkendara dalam rangka dinas, pilih perjalanan yang sesuai dengan kendaraan, tanggal, dan pengemudi. Kamu juga bisa mencatat kegiatan berkendara langsung dari perjalanan dinas.",
    orderIneligible:
      "Perjalanan dinas ini tidak cocok. Periksa kendaraan, tanggal, dan pengemudi.",
    savedWithoutOrder:
      "Catatan berkendara sudah disimpan di buku log tanpa dikaitkan dengan perjalanan dinas.",
    title: "Catat perjalanan",
    titleShort: "Catat perjalanan",
    description:
      "Isi tanggalnya dulu. Kalau buku perjalanan tahu angka odometer hari itu, angkanya sudah terisi.",
    success: "Perjalanan tersimpan",
    submit: "Simpan perjalanan",
    fuel: "Isi BBM di perjalanan ini",
    occasionHelp:
      "Siapa yang dikunjungi atau untuk apa perjalanannya, misalnya: PT Maju, perbaikan.",
    readNone:
      "Mobil ini belum punya perjalanan. Baca kedua angka dari odometer.",
    readFirst:
      "Belum ada perjalanan sebelum tanggal ini. Perjalanan berikutnya mulai di {{km}} km ({{date}}), jadi yang ini berakhir paling jauh di sana. Isi angka odometer saat berangkat.",
    readClash:
      "Angka sebelum dan sesudah hari ini tidak cocok: {{beforeKm}} km pada {{before}}, tetapi {{afterKm}} km pada {{after}}. Isi angka yang tampil di odometer, lalu perbaiki perjalanan yang salah.",
    readBefore: "Sebelumnya mobil di angka {{km}} km ({{date}}).",
    readAfter: "Perjalanan berikutnya mulai di {{km}} km ({{date}}).",
    distance: "Perjalanan Anda: {{km}} km.",
    fitBefore: "Pada {{date}} mobil sudah di angka {{km}} km",
    fitAfter: "Pada {{date}} mobil baru di angka {{km}} km",
    fitHelp:
      "Perjalanan ini tidak cocok dengan harinya. Periksa tanggal dan angkanya, atau pakai angka yang sesuai.",
    useStart: "Mulai di {{km}} km",
    useEnd: "Selesai di {{km}} km",
    saveAnyway: "Angkanya benar, simpan begini",
    saveAnywayHelp:
      "Benar misalnya kalau odometer pernah diganti. Buku perjalanan tetap menampilkan selisihnya.",
    openCar: "Buka data mobil",
    endBelowStart:
      "Ini lebih kecil dari angka awal ({{km}} km). Periksa angkanya.",
    longDrive: "Itu {{km}} km dalam satu perjalanan. Periksa angkanya.",
  },
  motorTax: {
    title: "Pajak kendaraan bermotor",
    titleShort: "Pajak kendaraan",
    description:
      "Pajak tahunan mobil dinas yang dipakai untuk usaha, dengan penyesuaian usia dan bahan bakar, sisa setelah angsuran, dan angsuran tahun berikutnya.",
    success: "Pajak kendaraan dihitung",
    submit: "Hitung",
    noVehicles: "Tahun ini tidak ada mobil dinas yang dipakai untuk usaha.",
    missingBase:
      "Beberapa mobil belum punya jumlah tahunan dari tabel tarif. Isi di data mobil sebelum melapor.",
    incomplete:
      "Belum dihitung: {{names}}. Isi bahan bakar, registrasi pertama, dan awal pemakaian dinas di data mobil.",
  },
  draft: {
    title: "Draf untuk diperiksa",
    notice:
      "Tarif dan aturan ini masih draf dari profil negara. Akuntan atau konsultan pajak Anda memeriksanya sebelum ada pembayaran atau pelaporan.",
  },
  errors: {
    vehicleHasDrives:
      "Mobil ini sudah punya catatan di buku perjalanan. Mobil untuk perjalanan dinas ini tidak bisa diganti lagi.",
    validation: {
      title: "Periksa isian Anda",
      description: "Beberapa kolom kosong atau tidak valid.",
    },
    network: {
      title: "Masalah koneksi",
      description: "Permintaan tidak sampai ke server. Coba lagi.",
    },
    unauthorized: {
      title: "Masuk dulu",
      description: "Masuk untuk mengelola perjalanan dinas.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Peran Anda di perusahaan ini tidak mengizinkannya.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description:
        "Perjalanan, mobil, atau perusahaan ini tidak ada atau bukan milik Anda.",
    },
    server: {
      title: "Kesalahan server",
      description: "Ada masalah di sisi kami. Coba lagi sebentar lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi sesuatu yang tidak terduga.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau batalkan perubahan Anda terlebih dahulu.",
    },
    conflict: {
      title: "Konflik",
      description: "Data ini sudah berubah. Muat ulang lalu coba lagi.",
    },
    notConfigured:
      "Aturan perjalanan dinas untuk {{country}} belum diatur. Minta akuntan Anda menambahkannya ke profil negara.",
    notConfiguredCurrency:
      "Aturan perjalanan dinas hanya berlaku untuk pembukuan dalam {{currency}}.",
    motorTaxNotFiled:
      "Di negara ini perusahaan tidak menyampaikan SPT pajak kendaraan; instansi menetapkan pajaknya per kendaraan.",
    noEmployee:
      "Anda belum punya data pegawai di perusahaan ini. Minta bagian SDM menautkan akun Anda.",
    employeeInvalid: "Orang ini bukan pegawai aktif perusahaan.",
    notSelfService:
      "Hanya pemilik, admin, dan akuntan yang mencatat perjalanan untuk orang lain.",
    returnBeforeDeparture: "Waktu kembali harus setelah waktu berangkat.",
    foreignRateMissing:
      "Ini perjalanan ke luar negeri. Isi tarif satu hari penuh untuk {{country}} sesuai tabel resmi.",
    vehicleRequired: "Pilih mobil dinas untuk perjalanan ini.",
    vehicleInvalid:
      "Mobil ini bukan milik perusahaan atau tidak cocok dengan perjalanan.",
    wrongStatus:
      "Perjalanan ini berstatus {{status}} dan tidak bisa diubah dengan cara ini.",
    ownTrip: "Tidak ada yang menyetujui perjalanannya sendiri.",
    notApprover:
      "Hanya atasan pegawai, pemilik, atau admin yang memutuskan perjalanan.",
    accountInvalid: "Akun ini tidak ada di bagan akun perusahaan.",
    odometerOrder: "Angka akhir tidak boleh lebih kecil dari angka awal.",
    orderInvalid: "Perjalanan dinas ini bukan milik perusahaan.",
    driveCancelled: "Perjalanan ini sudah dibatalkan.",
    notYourDrive:
      "Hanya pengemudi, pencatat, dan bagian akuntansi yang bisa mengubahnya.",
    nothingChanged: "Belum ada yang berubah. Ubah dulu salah satu data.",
    driveBefore:
      "Pada {{date}} mobil sudah di angka {{km}} km. Periksa tanggal dan odometer awal, atau pastikan angkanya benar.",
    driveAfter:
      "Pada {{date}} mobil baru di angka {{km}} km. Periksa tanggal dan odometer akhir, atau pastikan angkanya benar.",
    firstOdometerRequired: "Isi angka yang tampil di odometer.",
    assetInvalid: "Aset ini bukan milik perusahaan.",
    assetTaken: "Aset ini sudah terhubung ke mobil lain.",
    distanceRequired:
      "Isi kilometer yang ditempuh. Penggantian per kilometer bergantung padanya.",
  },
  drive: {
    title: "Perjalanan",
    titleShort: "Perjalanan",
    description:
      "Satu perjalanan di buku dengan angkanya, yang belum cocok, dan setiap perubahan.",
    success: "Perjalanan dimuat",
    openOn: "Buka perjalanan {{date}}",
    enteredBy: "Dicatat oleh",
    enteredOn: "Dicatat pada",
    history: "Riwayat",
    enteredEvent: "Dicatat oleh {{name}}",
    correctedEvent: "Dikoreksi oleh {{name}}",
    cancelledEvent: "Dibatalkan oleh {{name}}",
    because: "Alasan: {{reason}}",
    nothing: "Tidak diisi",
    unknownPerson: "akun yang sudah dihapus",
    cancelledTitle: "Perjalanan ini dibatalkan",
    cancelledHelp:
      "Tetap ada di buku untuk kantor pajak, tetapi tidak lagi dihitung.",
  },
  driveUpdate: {
    title: "Koreksi perjalanan",
    titleShort: "Koreksi",
    description:
      "Ubah yang salah dan tulis alasannya. Data lama tetap terlihat di riwayat.",
    success: "Perjalanan dikoreksi",
    submit: "Simpan koreksi",
    reason: "Mengapa diubah?",
    reasonHelp:
      "Kantor pajak ingin melihat ini, misalnya: salah ketik di odometer akhir.",
  },
  driveCancel: {
    title: "Batalkan perjalanan",
    titleShort: "Batalkan",
    description:
      "Untuk perjalanan yang tidak terjadi atau tercatat dua kali. Tetap ada di buku dengan tanda dibatalkan dan tidak dihitung lagi.",
    success: "Perjalanan dibatalkan",
    submit: "Batalkan perjalanan ini",
    reason: "Mengapa dibatalkan?",
    reasonHelp: "Misalnya: tercatat dua kali.",
  },
  payback: {
    column: "Uang kembali",
    you: "Anda mendapat kembali {{amount}}",
    person: "{{name}} mendapat kembali {{amount}}",
    someone: "Perjalanan ini mengembalikan {{amount}}",
    nothing: "Belum ada uang kembali untuk perjalanan ini",
    giveBack: "{{amount}} dari uang muka dikembalikan ke perusahaan",
    cancelled: "Perjalanan ini batal, jadi tidak ada yang dibayar",
    day: "Uang makan {{day}}",
    hours: "{{hours}} jam di perjalanan",
    tooShort: "terlalu singkat untuk uang makan",
    mealCut: "{{allowance}} dikurangi {{cut}} untuk makan yang disediakan",
    perKm: "{{km}} km, masing-masing {{rate}}",
    receiptOf: "Bukti tanggal {{day}}",
    companyPaid: "dibayar perusahaan, tidak dihitung",
    advance: "Uang muka, sudah dibayar",
    sum: "Total uang kembali",
    owed: "Kembali ke perusahaan",
    waiting:
      "Isi waktu berangkat dan kembali, lalu jumlah yang kembali muncul di sini.",
    receiptsLater:
      "Hotel, tiket, dan taksi ditambahkan terpisah. Buktinya Anda unggah di halaman perjalanan.",
    receiptHint:
      "Sudah bayar hotel, tiket, atau taksi? Tambahkan buktinya agar ikut dihitung.",
    basis:
      "Dihitung menurut: {{basis}}. Minta akuntan memeriksa tarifnya sebelum membayar.",
    distanceMissing:
      "Isi kilometernya, lalu penggantian per kilometer ditambahkan di sini.",
  },
  next: {
    draftTitle: "Tinggal satu langkah: ajukan",
    draftHelp:
      "Buka laporan biaya dan ajukan. Setelah disetujui, uangnya dibayarkan.",
    submitted: "Sudah diajukan. Menunggu persetujuan",
    approved: "Disetujui. Berikutnya uang dibayarkan",
    paid: "Uang sudah dibayarkan",
  },
};
