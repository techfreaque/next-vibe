import { translations as creditLiabilities } from "@/finance/credit-liabilities/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    receivablesAgingTotal: "Total piutang terbuka",
    cashDesks: "Uang tunai di tiap kasir",
  },
  tags: {
    accounting: "Akuntansi",
  },
  get: {
    title: "Angka akuntansi",
    titleShort: "Angka",
    description:
      "Saldo kas dan bank, laba, dan keadaan pembukuan sebagai angka untuk dasbor.",
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang datanya ingin ditampilkan di dasbor",
      },
      range: "Periode",
      figures: "Hanya angka ini",
    },
    figures: {
      ratioHistory: {
        ratios: "Rasio keuangan dari waktu ke waktu",
        amounts: "Angka di balik rasio keuangan",
        periodKind: "Bandingkan per",
        periods: "Periode",
      },
      creditLiabilities: {
        label: creditLiabilities.title,
        description: creditLiabilities.description,
      },
      ledgerTrend: {
        currency: "Mata uang",
        dimension: "Pusat biaya atau proyek",
        revenue: "Pendapatan beberapa bulan terakhir",
        expenses: "Pengeluaran beberapa bulan terakhir",
        result: "Laba beberapa bulan terakhir",
        summary: "Arah pendapatan, pengeluaran, dan laba",
        monthly: "Pendapatan, pengeluaran, dan laba per bulan",
        movers:
          "Perubahan terbesar: 3 bulan terakhir dibanding 3 bulan sebelumnya",
      },
      cashBalance: {
        label: "Kas dan bank",
        description: "Saldo terbukukan semua rekening kas dan bank hari ini",
        lastPosted:
          "Jurnal kas atau bank terakhir dibukukan pada {{timestamp}}",
      },
      profit: {
        label: "Laba",
        description:
          "Pendapatan dikurangi biaya dari jurnal yang sudah dibukukan sampai hari ini",
      },
      income: {
        label: "Pendapatan",
        description: "Pendapatan yang dibukukan sampai hari ini",
      },
      costs: {
        label: "Biaya",
        description: "Biaya yang dibukukan sampai hari ini",
      },
      topCosts: {
        label: "Uangnya ke mana?",
        description: "Biaya terbesar bulan ini, dari yang paling mahal",
        name: "Jenis biaya",
      },
      resultByMonth: {
        label: "Pendapatan dan biaya per bulan",
        description: "Pendapatan, biaya, dan laba yang dibukukan per bulan",
      },
      receivablesByAge: {
        customer: "Piutang terbuka per pelanggan",
        label: "Faktur terbuka menurut umur",
        description: "Utang pelanggan menurut hari keterlambatan",
        age: "Terlambat",
        amount: "Jumlah",
      },
      payablesByAge: {
        approved: "Tagihan disetujui dan belum dibayar",
        received: "Tagihan menunggu persetujuan",
        disputed: "Tagihan yang disengketakan",
        label: "Tagihan belum dibayar menurut umur",
        description:
          "Tagihan pemasok yang disetujui, menurut hari keterlambatan",
      },
      cashIn30Days: {
        label: "Kas dalam 30 hari",
        description:
          "Kas dan bank hari ini ditambah uang masuk dan keluar yang jatuh tempo",
      },
      forecastDetails: {
        startingCash: "Saldo kas awal",
        horizons: "Proyeksi kas menurut jangka waktu",
        buckets: "Arus kas menurut rentang waktu",
        warnings: "Peringatan proyeksi kas",
      },
      cashForecast: {
        label: "Perkiraan kas",
        description: "Kas dan bank hari ini serta 30, 60, dan 90 hari lagi",
        date: "Tanggal",
        cash: "Kas",
      },
      planAndActual: {
        label: "Rencana dan realisasi",
        description: "Pendapatan, biaya, dan laba dari anggaran aktif",
      },
      budgetVariance: {
        budget: "Anggaran",
        accounts: "Rencana dan realisasi per akun",
        months: "Rencana dan realisasi per bulan",
        alerts: "Akun yang menyimpang dari rencana",
      },
      cashFlow: {
        label: "Arus kas",
        description:
          "Uang masuk dan keluar dari usaha, investasi, dan pendanaan",
        operating: "Usaha sehari-hari",
        investing: "Investasi",
        financing: "Pendanaan",
        other: "Belum dikelompokkan",
        change: "Perubahan kas",
      },
      auditFindings: {
        label: "Temuan pemeriksaan",
        description: "Jurnal dan pembayaran yang ditandai dan belum ditinjau",
      },
      expensesToApprove: {
        label: "Pengeluaran perlu disetujui",
        description: "Laporan pengeluaran yang menunggu keputusan Anda",
        link: "Laporan pengeluaran",
      },
      expensesToReimburse: {
        label: "Pengeluaran perlu diganti",
        description:
          "Laporan yang sudah dibukukan tetapi belum dibayar ke karyawan",
      },
      debtLeft: {
        label: "Sisa utang",
        description: "Sisa pokok pinjaman dan sewa guna, tanpa bunga",
      },
      nextInstalments: {
        label: "Angsuran berikutnya",
        description: "Angsuran berikutnya dari setiap pinjaman dan sewa guna",
        loan: "Pinjaman",
        due: "Jatuh tempo",
      },
      financialAnalysis: {
        ebitda: "EBITDA",
        cashConversionCycle: "Siklus konversi kas (CCC)",
        financialLiquidity: "Likuiditas & modal kerja",
        financialProfitability: "Profitabilitas & margin",
        financialDebt: "Utang & cakupan",
        financialEfficiency: "Efisiensi & siklus konversi kas",
        financialDupont: "Dekomposisi DuPont ROE 3 faktor",
        financialVerticalPnl: "Analisis vertikal — Laba Rugi (% pendapatan)",
        financialVerticalBalance: "Analisis vertikal — Neraca (% total aset)",
        financialRisk: "Skor draf kesehatan & risiko keuangan",
      },
      quickRatio: {
        label: "Rasio cepat",
        description:
          "Kas dan piutang dibanding utang jangka pendek. Di bawah 1 berarti ketat",
      },
      grossMargin: {
        label: "Margin kotor",
        description: "Bagian penjualan setelah biaya barang",
      },
      netMargin: {
        label: "Margin bersih",
        description: "Bagian penjualan yang tersisa sebagai laba",
      },
      equityRatio: {
        label: "Rasio ekuitas",
        description: "Bagian aset yang dimiliki perusahaan sendiri",
      },
      books: {
        label: "Keadaan pembukuan",
        description:
          "Periode yang terbuka hari ini dan jurnal yang belum dibukukan",
        currentPeriod: "Periode berjalan",
        noPeriod: "Belum ada periode terbuka",
        noPeriodHint: "Buka periode akuntansi sebelum membukukan jurnal.",
        reviewPeriods: "Tinjau dan tutup periode",
        drafts: "Draf jurnal",
      },
      openBankLines: {
        label: "Transaksi bank terbuka",
        description: "Transaksi yang belum terhubung ke jurnal",
      },
      cashDesks: {
        label: "Uang tunai di kasir",
        description: "Isi setiap kas saat ini menurut buku kas",
        desk: "Kas",
      },
      ledgerForecast: {
        historyMonths: "Bulan riwayat",
        horizonMonths: "Bulan ke depan",
        currency: "Mata uang",
        dimension: "Pusat biaya atau proyek",
        revenue: "Proyeksi pendapatan",
        expenses: "Proyeksi beban",
        result: "Proyeksi laba",
        months: "Proyeksi per bulan",
        history: "Bulan yang menjadi dasar perkiraan laba",
        notes: "Catatan tentang perkiraan laba",
      },
      resultForecast: {
        label: "Perkiraan laba per bulan",
        description:
          "Pendapatan, biaya, dan laba enam bulan ke depan, dari bulan yang sudah dibukukan",
      },
      breakEven: {
        status: "Titik impas: status",
        summary: "Titik impas dan margin kontribusi",
        accounts: "Biaya tetap dan variabel per akun",
        unitsSold: "Unit terjual",
        label: "Penjualan untuk impas",
        description: "Yang harus terjual dalam periode ini sebelum ada laba",
      },
      safetyMargin: {
        label: "Batas aman",
        description: "Seberapa jauh penjualan bisa turun sebelum rugi",
      },
      resultByDimension: {
        label: "Laba per pusat biaya",
        description:
          "Pendapatan dan biaya tiap pusat biaya, departemen, atau proyek",
        name: "Pusat biaya",
      },
      openingCash: { label: "Kas & setara kas awal" },
      closingCash: { label: "Kas & setara kas akhir" },
      equityIncome: { label: "Laba / (rugi) periode berjalan" },
      capitalMovements: { label: "Mutasi modal (bersih)" },
      dividends: { label: "Dividen & distribusi" },
      equity: {
        label: "Ekuitas",
        description: "Milik pemilik pada akhir periode, dibandingkan awalnya",
      },
      currentRatio: {
        label: "Rasio lancar",
        description:
          "Aset lancar termasuk stok dibandingkan utang jangka pendek",
      },
      debtToEquity: {
        label: "Utang terhadap ekuitas",
        description: "Utang untuk setiap satuan modal sendiri",
      },
      daysToCollect: {
        label: "Hari sampai pelanggan membayar",
        description: "Rata-rata waktu dari faktur sampai uang masuk",
      },
      returnOnEquity: {
        label: "Imbal hasil ekuitas",
        description: "Laba dibandingkan modal pemilik",
      },
      marginsByMonth: {
        label: "Margin per bulan",
        description:
          "Margin kotor, margin bersih, dan rasio ekuitas dua belas bulan terakhir",
        month: "Bulan",
      },
      postingProblems: {
        label: "Masalah pembukuan",
        description:
          "Dokumen tanpa jurnal dan jurnal yang tidak cocok dengan dokumennya",
        missingLines: "Baris jurnal kurang",
        invalidLegs: "Baris jurnal tidak valid",
        invoiceLink: "Tautan posting faktur",
        billLink: "Tautan posting tagihan",
      },
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk terlebih dahulu",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki akses ke perusahaan ini",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat dasbor",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik data",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Server tidak dapat dijangkau",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Perusahaan tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Data dasbor dimuat",
    },
  },
};
