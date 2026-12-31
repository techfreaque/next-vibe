import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    forecastDays: "Kas hari demi hari",
    reserveStatus: "Status cadangan kas",
  },
  enums: {
    state: {
      ok: "Cadangan aman",
      tight: "Cadangan jebol dalam periode proyeksi",
      short: "Hari ini di bawah cadangan",
    },
  },
  tags: {
    cash: "kas",
    reserve: "cadangan kas",
  },
  reserve: {
    title: "Cadangan kas minimum",
    titleShort: "Cadangan kas",
    description:
      "Berapa uang yang harus tetap ada di bank, dan apakah tagihan yang akan Anda bayar masih menyisakan cukup. Dihitung dari saldo bank, rata-rata biaya operasional, dan jadwal pembayaran.",
    success: "Cadangan kas dihitung",
    show: "Hitung",
    editPolicy: "Ubah aturan",
    openPlan: "Buka jadwal pembayaran",
    ok: "Sampai {{date}} Anda bisa memakai {{free}} tanpa menyentuh cadangan.",
    tight:
      "Pada {{date}} saldo turun di bawah cadangan. Titik terendah: {{lowest}}. Geser atau tahan tagihan di jadwal pembayaran.",
    short:
      "Saldo bank {{cash}}, cadangan butuh {{required}}. Tahan tagihan atau datangkan kas masuk.",
    defaultPolicyTitle: "Aturan standar",
    defaultPolicy:
      "Biaya operasional satu bulan, margin 10 % untuk tagihan terjadwal, piutang tidak dihitung. Sesuaikan aturan dengan bisnis Anda.",
    costBasis:
      "{{amount}} per bulan ({{months}} bulan terakhir), cadangan {{reserveMonths}} bulan",
    withBuffer: "{{amount}}, dengan margin {{buffered}}",
    counted: "{{amount}} jatuh tempo, {{counted}} dihitung",
    excluded:
      "Tagihan dalam {{currencies}} tidak ikut dihitung. Hanya mata uang perusahaan yang dihitung.",
    belowReserve: "di bawah cadangan",
  },
  policy: {
    title: "Aturan cadangan kas",
    titleShort: "Aturan",
    description:
      "Berapa kas yang disimpan perusahaan sebagai jaring pengaman. Yang dipakai adalah nilai terbesar antara batas minimum dan biaya operasional sekian bulan.",
    success: "Aturan disimpan",
    submit: "Simpan aturan",
    saved:
      "Biaya operasional {{months}} bulan, minimal {{minimum}}, proyeksi {{days}} hari ke depan.",
    reserveSection: "Cadangan",
    horizonSection: "Proyeksi",
  },
  fields: {
    companyId: "Perusahaan",
    currency: "Mata uang",
    horizonEnd: "Proyeksi sampai",
    policy: "Aturan",
    state: "Status",
    cash: "Bank dan kas hari ini",
    cashAccounts: "Akun bank dan kas",
    monthlyCosts: "Biaya operasional",
    costMonths: "Biaya operasional per bulan",
    requiredReserve: "Cadangan yang dibutuhkan",
    plannedPayments: "Pembayaran tagihan terjadwal",
    plannedPaymentsBuffered: "Pembayaran terjadwal dengan margin",
    heldBills: "Tagihan ditahan (tidak dihitung)",
    receivablesDue: "Faktur pelanggan jatuh tempo",
    receivablesCounted: "Pembayaran pelanggan yang dihitung",
    projectedCash: "Kas di akhir periode",
    lowestBalance: "Saldo terendah",
    lowestDate: "Terendah pada",
    headroom: "Ruang gerak",
    freeCash: "Bebas dipakai",
    breachDate: "Di bawah cadangan pada",
    days: "Per hari",
    excludedCurrencies: "Mata uang lain",
    date: "Tanggal",
    outflow: "Keluar",
    inflow: "Masuk",
    balance: "Saldo",
    account: "Akun",
    reserveMonths: "Bulan biaya operasional",
    reserveMonthsHint:
      "Berapa bulan perusahaan sanggup membayar biaya operasional tanpa pemasukan. Umumnya 1 sampai 3.",
    minimumAmount: "Batas minimum",
    minimumAmountHint:
      "Jangan pernah di bawah angka ini, berapa pun biaya operasionalnya.",
    horizonDays: "Hari ke depan",
    horizonDaysHint:
      "Seberapa jauh jadwal pembayaran dan faktur pelanggan ikut diperhitungkan.",
    outflowBufferPercent: "Margin tagihan (%)",
    outflowBufferPercentHint:
      "Tambahan pada pembayaran terjadwal untuk biaya yang belum ditagihkan.",
    receivablesPercent: "Pembayaran pelanggan yang dihitung (%)",
    receivablesPercentHint:
      "Porsi faktur pelanggan jatuh tempo yang Anda andalkan. 0 berarti tidak ada.",
    averageMonths: "Bulan untuk rata-rata",
    averageMonthsHint:
      "Bulan penuh yang dipakai untuk rata-rata biaya operasional.",
  },
  errors: {
    validation: {
      title: "Periksa input Anda",
      description: "Ada kolom yang kosong atau tidak valid.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Server tidak dapat dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melanjutkan.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description:
        "Untuk mengubah aturan, Anda perlu hak akuntan, admin, atau pemilik di perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Perusahaan ini tidak ada.",
    },
    server: {
      title: "Terjadi masalah",
      description: "Perhitungan gagal. Coba lagi.",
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
      description: "Datanya berubah. Muat ulang lalu coba lagi.",
    },
  },
};
