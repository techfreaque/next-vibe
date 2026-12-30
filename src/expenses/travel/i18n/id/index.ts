import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    travel: "perjalanan dinas",
    fleet: "mobil dinas",
    tax: "pajak",
  },
  enums: {
    status: {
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
    vehicleAssetId: "Mobil dinas",
    distanceKm: "Jarak (km)",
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
    expenseReport: "Laporan biaya",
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
    assetId: "Mobil dari daftar aset",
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
    travelOrderId: "Surat perintah perjalanan dinas",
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
  },
  frequency: {
    NONE: "Tanpa angsuran",
    QUARTERLY: "Per kuartal",
    MONTHLY: "Bulanan",
  },
  list: {
    title: "Perjalanan dinas",
    titleShort: "Perjalanan",
    description:
      "Setiap perjalanan dinas lengkap dengan persetujuan, uang harian, penggantian kilometer, dan pertanggungjawaban.",
    success: "Perjalanan dimuat",
    empty: "Belum ada perjalanan dinas.",
  },
  get: {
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
    money: "Biaya",
    openTraveller: "Buka data karyawan",
    back: "Kembali",
  },
  create: {
    clock: "{{label}} (format waktu 24 jam)",
    title: "Ajukan perjalanan dinas",
    titleShort: "Perjalanan baru",
    description:
      "Isi tujuan dan tanggalnya. Uang harian dan penggantian kilometer diperkirakan dari aturan negara Anda.",
    success: "Perjalanan diajukan",
    submit: "Minta persetujuan",
    more: "Makan yang disediakan dan uang muka",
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
      "Isi jam kembali yang sebenarnya, km yang ditempuh, dan makan yang disediakan. Sistem membuat laporan biaya berisi uang harian dan penggantian kilometer; tambahkan bukti hotel dan tiket di sana.",
    success: "Perjalanan diselesaikan",
    submit: "Selesaikan perjalanan",
    openReport: "Buka laporan biaya",
    meals: "Makan yang tidak Anda bayar sendiri",
    accounts: "Akun untuk pembukuan",
  },
  vehicle: {
    title: "Daftarkan mobil dinas",
    titleShort: "Mobil dinas",
    description:
      "Lengkapi nomor polisi, mesin, dan registrasi pertama untuk mobil di daftar aset. Buku perjalanan dan pajak kendaraan memakai data ini.",
    success: "Mobil disimpan",
    submit: "Simpan mobil",
  },
  logbook: {
    chooseVehicle: "Pilih mobil perusahaan",
    noVehicles: "Daftarkan mobil perusahaan terlebih dahulu.",
    periodFrom: "Awal periode",
    periodTo: "Akhir periode",
    title: "Buku perjalanan kendaraan",
    titleShort: "Buku perjalanan",
    description:
      "Setiap perjalanan mobil dinas dengan angka odometer, porsi dinas, dan bahan bakar.",
    success: "Buku perjalanan dimuat",
    show: "Tampilkan buku perjalanan",
    empty: "Belum ada perjalanan yang dicatat untuk mobil ini.",
    noFindings: "Angka odometer sudah sesuai.",
    chooseCar: "Pilih mobil perusahaan untuk melihat perjalanannya.",
  },
  trip: {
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
      "Satu baris per perjalanan: tanggal, rute, angka odometer, dan bahan bakar. Angka awal harus sama dengan angka akhir perjalanan sebelumnya.",
    success: "Perjalanan dicatat",
    submit: "Catat perjalanan",
    finding:
      "Periksa odometer: selisih {{km}} km dengan perjalanan sebelumnya.",
    fuel: "Bahan bakar yang dibeli di perjalanan ini",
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
  },
  draft: {
    title: "Draf untuk diperiksa",
    notice:
      "Tarif dan aturan ini masih draf dari profil negara. Akuntan atau konsultan pajak Anda memeriksanya sebelum ada pembayaran atau pelaporan.",
  },
  errors: {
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
    vehicleInvalid: "Mobil ini tidak ada di daftar aset perusahaan.",
    wrongStatus:
      "Perjalanan ini berstatus {{status}} dan tidak bisa diubah dengan cara ini.",
    ownTrip: "Tidak ada yang menyetujui perjalanannya sendiri.",
    notApprover:
      "Hanya atasan pegawai, pemilik, atau admin yang memutuskan perjalanan.",
    accountInvalid: "Akun ini tidak ada di bagan akun perusahaan.",
    odometerOrder: "Angka akhir tidak boleh lebih kecil dari angka awal.",
    vehicleNotRegistered:
      "Daftarkan mobil ini dulu (nomor polisi, mesin, registrasi pertama).",
    orderInvalid: "Surat perintah perjalanan ini bukan milik perusahaan.",
  },
};
