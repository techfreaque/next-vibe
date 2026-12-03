import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  enums: {
    resolution: {
      "1m": "1 menit",
      "3m": "3 menit",
      "5m": "5 menit",
      "15m": "15 menit",
      "30m": "30 menit",
      "1h": "1 jam",
      "4h": "4 jam",
      "1d": "1 hari",
      "1w": "1 minggu",
      "1M": "1 bulan",
    },
    runStatus: {
      running: "Berjalan",
      completed: "Selesai",
      failed: "Gagal",
    },
    backtestActionMode: {
      simulate: "Simulasi",
      execute: "Eksekusi",
    },
    graphOwnerType: {
      system: "Sistem",
      admin: "Admin",
      user: "Pengguna",
    },
    triggerType: {
      manual: "Manual",
      cron: "Terjadwal",
    },
  },
  // Standard vibe-sense field labels (used by shared/fields.ts helpers)
  fields: {
    source: { label: "Sumber", description: "Deret waktu masukan" },
    resolution: { label: "Resolusi", description: "Rentang waktu komputasi" },
    range: { label: "Rentang", description: "Rentang waktu yang dihitung" },
    lookback: {
      label: "Lookback",
      description: "Bar tambahan sebelum awal rentang untuk pemanasan",
    },
    result: { label: "Hasil", description: "Deret waktu keluaran" },
    meta: { label: "Meta", description: "Metadata eksekusi node" },
  },
  tags: {
    vibeSense: "vibe-sense",
    analytics: "analitik",
    pipeline: "pipeline",
  },

  // Graph list
  graphs: {
    list: {
      title: "Graf pipeline",
      description: "Tampilkan semua graf yang terlihat oleh pengguna saat ini",
      container: {
        title: "Graf",
        description: "Semua graf pipeline",
      },
      response: {
        graphs: "Graf",
      },
      success: {
        title: "Graf dimuat",
        description: "Graf pipeline berhasil diambil",
      },
      errors: {
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Memerlukan akses admin",
        },
        server: { title: "Kesalahan server", description: "Gagal memuat graf" },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        validation: {
          title: "Validasi gagal",
          description: "Permintaan tidak valid",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Tidak ada graf ditemukan",
        },
        conflict: { title: "Konflik", description: "Konflik sumber daya" },
        network: {
          title: "Kesalahan jaringan",
          description: "Permintaan jaringan gagal",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Simpan perubahan terlebih dahulu",
        },
      },
    },
    create: {
      title: "Buat graf",
      description: "Buat graf pipeline baru",
      fields: {
        name: {
          label: "Nama",
          description: "Nama tampilan graf",
          placeholder: "Graf saya",
        },
        slug: {
          label: "Slug",
          description: "Pengenal unik",
          placeholder: "graf-saya",
        },
        description: {
          label: "Deskripsi",
          description: "Deskripsi opsional",
          placeholder: "",
        },
        config: { label: "Konfigurasi", description: "Konfigurasi DAG graf" },
      },
      response: {
        id: "ID graf",
      },
      success: {
        title: "Graf dibuat",
        description: "Graf pipeline berhasil dibuat",
      },
      errors: {
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Memerlukan akses admin",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal membuat graf",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        validation: {
          title: "Validasi gagal",
          description: "Konfigurasi graf tidak valid",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sumber daya tidak ditemukan",
        },
        conflict: {
          title: "Konflik",
          description: "Slug graf sudah digunakan",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Permintaan jaringan gagal",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Simpan perubahan terlebih dahulu",
        },
      },
    },
    get: {
      title: "Ambil graf",
      description: "Ambil graf tertentu berdasarkan ID",
      fields: {
        id: { label: "ID graf", description: "UUID versi graf" },
      },
      response: {
        graph: "Graf",
      },
      success: {
        title: "Graf dimuat",
        description: "Graf berhasil diambil",
      },
      errors: {
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
        server: { title: "Kesalahan server", description: "Gagal memuat graf" },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        validation: { title: "Validasi gagal", description: "ID tidak valid" },
        notFound: {
          title: "Tidak ditemukan",
          description: "Graf tidak ditemukan",
        },
        conflict: { title: "Konflik", description: "Konflik sumber daya" },
        network: {
          title: "Kesalahan jaringan",
          description: "Permintaan jaringan gagal",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Simpan perubahan terlebih dahulu",
        },
      },
    },
    edit: {
      title: "Ubah graf",
      description:
        "Buat cabang dan ubah graf (membuat versi baru tanpa mengubah versi lama)",
      fields: {
        id: {
          label: "ID graf",
          description: "UUID versi yang menjadi dasar cabang",
        },
        config: {
          label: "Konfigurasi",
          description: "Konfigurasi graf yang diperbarui",
        },
        name: { label: "Nama", description: "Nama yang diperbarui" },
        description: {
          label: "Deskripsi",
          description: "Deskripsi yang diperbarui",
        },
      },
      response: {
        id: "ID versi baru",
      },
      success: {
        title: "Graf dicabangkan",
        description: "Versi graf baru berhasil dibuat",
      },
      errors: {
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
        server: {
          title: "Kesalahan server",
          description: "Gagal mengubah graf",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        validation: {
          title: "Validasi gagal",
          description: "Konfigurasi tidak valid",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Graf tidak ditemukan",
        },
        conflict: { title: "Konflik", description: "Konflik sumber daya" },
        network: {
          title: "Kesalahan jaringan",
          description: "Permintaan jaringan gagal",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Simpan perubahan terlebih dahulu",
        },
      },
    },
    promote: {
      title: "Promosikan ke sistem",
      description:
        "Promosikan graf admin menjadi milik sistem (hanya baca, dibagikan)",
      fields: {
        id: { label: "ID graf", description: "UUID graf yang dipromosikan" },
      },
      response: {
        id: "ID graf",
      },
      success: {
        title: "Graf dipromosikan",
        description: "Graf berhasil dipromosikan ke sistem",
      },
      errors: {
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Memerlukan akses admin",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal mempromosikan graf",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        validation: { title: "Validasi gagal", description: "ID tidak valid" },
        notFound: {
          title: "Tidak ditemukan",
          description: "Graf tidak ditemukan",
        },
        conflict: { title: "Konflik", description: "Konflik sumber daya" },
        network: {
          title: "Kesalahan jaringan",
          description: "Permintaan jaringan gagal",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Simpan perubahan terlebih dahulu",
        },
      },
    },
    trigger: {
      title: "Picu graf",
      description: "Picu eksekusi graf secara manual sesuai permintaan",
      fields: {
        id: { label: "ID graf", description: "UUID graf yang dipicu" },
        rangeFrom: {
          label: "Dari",
          description: "Awal rentang (tanggal ISO)",
        },
        rangeTo: {
          label: "Hingga",
          description: "Akhir rentang (tanggal ISO)",
        },
      },
      response: {
        nodeCount: "Node dijalankan",
        errorCount: "Kesalahan",
        errors: "Kesalahan",
      },
      success: {
        title: "Graf dijalankan",
        description: "Graf berhasil dijalankan",
      },
      errors: {
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Memerlukan akses admin",
        },
        server: {
          title: "Kesalahan server",
          description: "Eksekusi graf gagal",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        validation: {
          title: "Validasi gagal",
          description: "Parameter tidak valid",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Graf tidak ditemukan",
        },
        conflict: { title: "Konflik", description: "Konflik sumber daya" },
        network: {
          title: "Kesalahan jaringan",
          description: "Permintaan jaringan gagal",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Simpan perubahan terlebih dahulu",
        },
      },
    },
    backtest: {
      title: "Jalankan backtest",
      description:
        "Jalankan backtest pada rentang historis (aksi hanya disimulasikan)",
      fields: {
        id: { label: "ID graf", description: "UUID versi graf" },
        rangeFrom: { label: "Dari", description: "Awal rentang backtest" },
        rangeTo: { label: "Hingga", description: "Akhir rentang backtest" },
        resolution: {
          label: "Resolusi",
          description: "Rentang waktu evaluasi",
        },
      },
      response: {
        runId: "ID eksekusi",
        eligible: "Memenuhi syarat",
        ineligibleNodes: "Node tidak memenuhi syarat",
      },
      success: {
        title: "Backtest selesai",
        description: "Backtest berhasil dijalankan",
      },
      errors: {
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Memerlukan akses admin",
        },
        server: { title: "Kesalahan server", description: "Backtest gagal" },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        validation: {
          title: "Validasi gagal",
          description: "Parameter tidak valid",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Graf tidak ditemukan",
        },
        conflict: { title: "Konflik", description: "Konflik sumber daya" },
        network: {
          title: "Kesalahan jaringan",
          description: "Permintaan jaringan gagal",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Simpan perubahan terlebih dahulu",
        },
      },
    },
    data: {
      title: "Data graf",
      description:
        "Ambil data deret waktu untuk suatu graf (eksekusi sesuai permintaan)",
      fields: {
        id: { label: "ID graf", description: "UUID graf" },
        rangeFrom: { label: "Dari", description: "Awal rentang" },
        rangeTo: { label: "Hingga", description: "Akhir rentang" },
      },
      response: {
        series: "Deret",
        signals: "Sinyal",
      },
      success: {
        title: "Data dimuat",
        description: "Data graf berhasil diambil",
      },
      errors: {
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
        server: {
          title: "Kesalahan server",
          description: "Gagal mengambil data",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        validation: {
          title: "Validasi gagal",
          description: "Parameter tidak valid",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Graf tidak ditemukan",
        },
        conflict: { title: "Konflik", description: "Konflik sumber daya" },
        network: {
          title: "Kesalahan jaringan",
          description: "Permintaan jaringan gagal",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Simpan perubahan terlebih dahulu",
        },
      },
    },
  },

  // Indicator node definitions
  indicators: {
    ema: {
      description:
        "Exponential Moving Average, memberi bobot lebih besar pada harga terbaru",
      input: { source: { label: "Sumber" } },
      output: { value: { label: "EMA" } },
      params: {
        period: { label: "Periode", description: "Jumlah periode (1-500)" },
      },
    },
    rsi: {
      description: "Relative Strength Index, osilator momentum (0-100)",
      input: { source: { label: "Sumber" } },
      output: { value: { label: "RSI" } },
      params: {
        period: { label: "Periode", description: "Periode lookback (2-100)" },
      },
    },
    bollinger: {
      description:
        "Bollinger Bands, amplop volatilitas di sekitar rata-rata bergerak",
      input: { source: { label: "Sumber" } },
      output: {
        upper: { label: "Batas atas" },
        middle: { label: "Batas tengah" },
        lower: { label: "Batas bawah" },
      },
      params: {
        period: {
          label: "Periode",
          description: "Periode rata-rata bergerak",
        },
        stdDev: {
          label: "Simpangan baku",
          description: "Pengali simpangan baku",
        },
      },
    },
    macd: {
      description: "MACD, indikator momentum pengikut tren",
      input: { source: { label: "Sumber" } },
      output: {
        macd: { label: "MACD" },
        signal: { label: "Sinyal" },
        histogram: { label: "Histogram" },
      },
      params: {
        fastPeriod: {
          label: "Periode cepat",
          description: "Periode EMA cepat",
        },
        slowPeriod: {
          label: "Periode lambat",
          description: "Periode EMA lambat",
        },
        signalPeriod: {
          label: "Periode sinyal",
          description: "Periode EMA sinyal",
        },
      },
    },
    ratio: {
      description: "Hitung A / B pada setiap stempel waktu",
      input: { a: { label: "Pembilang" }, b: { label: "Penyebut" } },
      output: { value: { label: "Rasio" } },
    },
    delta: {
      description: "Perubahan antarperiode",
      input: { source: { label: "Sumber" } },
      output: { value: { label: "Delta" } },
    },
    clamp: {
      description: "Batasi nilai dalam rentang [min, max]",
      input: { source: { label: "Sumber" } },
      output: { value: { label: "Dibatasi" } },
      params: {
        min: { label: "Min", description: "Batas bawah" },
        max: { label: "Maks", description: "Batas atas" },
      },
    },
    windowAvg: {
      description: "Rata-rata bergulir selama N periode",
      input: { source: { label: "Sumber" } },
      output: { value: { label: "Rata-rata" } },
      params: {
        size: { label: "Jendela", description: "Jumlah periode (1-500)" },
      },
    },
    windowSum: {
      description: "Jumlah bergulir selama N periode",
      input: { source: { label: "Sumber" } },
      output: { value: { label: "Jumlah" } },
      params: {
        size: { label: "Jendela", description: "Jumlah periode (1-500)" },
      },
    },
    windowMin: {
      description: "Minimum bergulir selama N periode",
      input: { source: { label: "Sumber" } },
      output: { value: { label: "Min" } },
      params: {
        size: { label: "Jendela", description: "Jumlah periode (1-500)" },
      },
    },
    windowMax: {
      description: "Maksimum bergulir selama N periode",
      input: { source: { label: "Sumber" } },
      output: { value: { label: "Maks" } },
      params: {
        size: { label: "Jendela", description: "Jumlah periode (1-500)" },
      },
    },
  },

  // Data source node definitions
  dataSources: {
    leadsCreated: {
      description: "Jumlah prospek baru yang dibuat per menit",
      output: { value: { label: "Prospek dibuat" } },
    },
    leadsConverted: {
      description: "Jumlah prospek yang terkonversi menjadi pengguna per menit",
      output: { value: { label: "Prospek terkonversi" } },
    },
    leadsActive: {
      description: "Total jumlah prospek aktif (snapshot per hari)",
      output: { value: { label: "Prospek aktif" } },
    },
    leadsBounced: {
      description: "Jumlah email prospek yang terpental per menit",
      output: { value: { label: "Prospek terpental" } },
    },
    leadsEngagements: {
      description: "Total interaksi prospek (buka email + klik) per menit",
      output: { value: { label: "Interaksi prospek" } },
    },
    leadsEmailsSent: {
      description: "Jumlah email kampanye terkirim per menit",
      output: { value: { label: "Email terkirim" } },
    },
    leadsUnsubscribed: {
      description: "Jumlah prospek yang berhenti berlangganan per menit",
      output: { value: { label: "Prospek berhenti berlangganan" } },
    },
    leadsEmailOpens: {
      description: "Jumlah email dibuka yang tercatat per menit",
      output: { value: { label: "Email dibuka" } },
    },
    leadsEmailClicks: {
      description: "Jumlah klik tautan email yang tercatat per menit",
      output: { value: { label: "Klik email" } },
    },
    leadsNewsletterSubscribers: {
      description:
        "Total prospek dengan langganan buletin terkonfirmasi (snapshot per hari)",
      output: { value: { label: "Pelanggan buletin" } },
    },
    leadsWebsiteUsers: {
      description:
        "Total prospek berstatus pengguna situs web (snapshot per hari)",
      output: { value: { label: "Pengguna situs web" } },
    },
    leadsCampaignRunning: {
      description:
        "Total prospek yang sedang berada dalam kampanye email aktif (snapshot per hari)",
      output: { value: { label: "Dalam kampanye" } },
    },
    leadsInContact: {
      description:
        "Total prospek yang sedang berstatus dalam kontak (snapshot per hari)",
      output: { value: { label: "Dalam kontak" } },
    },
    leadsWebsiteVisits: {
      description: "Jumlah interaksi kunjungan situs web per menit",
      output: { value: { label: "Kunjungan situs web" } },
    },
    leadsFormSubmits: {
      description: "Jumlah interaksi pengiriman formulir per menit",
      output: { value: { label: "Pengiriman formulir" } },
    },
    usersRegistered: {
      description: "Jumlah pendaftaran pengguna baru per menit",
      output: { value: { label: "Pengguna terdaftar" } },
    },
    usersActiveTotal: {
      description:
        "Total jumlah pengguna terverifikasi yang aktif (snapshot per hari)",
      output: { value: { label: "Pengguna aktif" } },
    },
    usersBanned: {
      description: "Jumlah pengguna yang diblokir per menit (perkiraan)",
      output: { value: { label: "Pengguna diblokir" } },
    },
    usersEmailVerified: {
      description:
        "Total pengguna dengan email terverifikasi (snapshot per hari)",
      output: { value: { label: "Email terverifikasi" } },
    },
    usersMarketingConsent: {
      description:
        "Total pengguna yang memberi persetujuan pemasaran (snapshot per hari)",
      output: { value: { label: "Persetujuan pemasaran" } },
    },
    usersWithStripe: {
      description:
        "Total pengguna yang terhubung ke pelanggan Stripe (snapshot per hari)",
      output: { value: { label: "Pengguna Stripe" } },
    },
    usersTwoFaEnabled: {
      description: "Total pengguna dengan 2FA aktif (snapshot per hari)",
      output: { value: { label: "2FA aktif" } },
    },
    usersLoginAttemptsTotal: {
      description: "Total percobaan masuk per menit",
      output: { value: { label: "Percobaan masuk" } },
    },
    usersLoginAttemptsFailed: {
      description: "Percobaan masuk yang gagal per menit",
      output: { value: { label: "Gagal masuk" } },
    },
    creditsSpentTotal: {
      description: "Total kredit yang terpakai per menit di semua dompet",
      output: { value: { label: "Kredit terpakai" } },
    },
    creditsSpentByUsers: {
      description:
        "Kredit yang terpakai oleh pengguna terautentikasi per menit",
      output: { value: { label: "Kredit terpakai (pengguna)" } },
    },
    creditsSpentByLeads: {
      description: "Kredit gratis yang terpakai oleh prospek per menit",
      output: { value: { label: "Kredit terpakai (prospek)" } },
    },
    creditsPurchased: {
      description:
        "Kredit yang dibeli atau ditambahkan lewat langganan per menit",
      output: { value: { label: "Kredit dibeli" } },
    },
    creditsFreeGrants: {
      description: "Pemberian kredit gratis ke prospek per menit",
      output: { value: { label: "Pemberian gratis" } },
    },
    creditsEarned: {
      description: "Kredit yang diperoleh lewat rujukan per menit",
      output: { value: { label: "Kredit diperoleh" } },
    },
    creditsExpired: {
      description: "Kredit kedaluwarsa per menit",
      output: { value: { label: "Kredit kedaluwarsa" } },
    },
    creditsRefunded: {
      description: "Kredit yang dikembalikan per menit",
      output: { value: { label: "Kredit dikembalikan" } },
    },
    creditsBalanceTotal: {
      description:
        "Total saldo kredit di seluruh dompet pengguna (snapshot per hari)",
      output: { value: { label: "Saldo kredit" } },
    },
    creditsSubscriptionRevenue: {
      description: "Kredit dari paket bertipe langganan per menit",
      output: { value: { label: "Pendapatan langganan" } },
    },
    creditsTransferVolume: {
      description: "Volume transfer kredit antardompet per menit",
      output: { value: { label: "Volume transfer" } },
    },
    creditsFreePoolUtilization: {
      description:
        "Persentase kuota kredit gratis yang terpakai (snapshot per hari)",
      output: { value: { label: "Pemakaian kuota gratis" } },
    },
  },

  // Evaluator node definitions
  evaluators: {
    threshold: {
      description:
        "Aktif saat nilai deret memenuhi perbandingan terhadap konstanta",
      input: {
        series: { label: "Deret" },
      },
      output: {
        signal: { label: "Sinyal" },
      },
      params: {
        op: {
          label: "Operator",
          description: "Operator perbandingan",
        },
        value: {
          label: "Nilai",
          description: "Konstanta pembanding",
        },
      },
    },
    and: {
      description:
        "Aktif saat semua sinyal masukan menyala pada stempel waktu yang sama",
      input: { signals: { label: "Sinyal" } },
      output: { signal: { label: "Sinyal" } },
    },
    or: {
      description:
        "Aktif saat salah satu sinyal masukan menyala pada stempel waktu tertentu",
      input: { signals: { label: "Sinyal" } },
      output: { signal: { label: "Sinyal" } },
    },
    not: {
      description: "Membalikkan aliran sinyal",
      input: { signal: { label: "Sinyal" } },
      output: { signal: { label: "Terbalik" } },
    },
    crossover: {
      description: "Aktif saat deret A melintas di atas deret B",
      input: {
        seriesA: { label: "Deret A" },
        seriesB: { label: "Deret B" },
      },
      output: { signal: { label: "Sinyal" } },
    },
    script: {
      description:
        "Evaluator kustom dalam sandbox, menerima deret masukan dan mengembalikan sinyal",
      input: { inputs: { label: "Masukan" } },
      output: { signal: { label: "Sinyal" } },
      params: {
        fn: {
          label: "Fungsi",
          description:
            "Isi fungsi JS yang menerima array deret masukan dan mengembalikan event sinyal",
        },
      },
    },
  },

  // Transformer node definitions
  transformers: {
    merge: {
      description: "Jumlahkan dua deret pada stempel waktu yang cocok",
      input: {
        a: { label: "Deret A" },
        b: { label: "Deret B" },
      },
      output: { value: { label: "Gabungan" } },
    },
    ratio: {
      description: "Hitung A / B pada setiap stempel waktu",
      input: {
        a: { label: "Pembilang" },
        b: { label: "Penyebut" },
      },
      output: { value: { label: "Rasio" } },
    },
    delta: {
      description: "Perubahan antarperiode",
      input: { source: { label: "Sumber" } },
      output: { value: { label: "Delta" } },
    },
    clamp: {
      description: "Batasi nilai dalam rentang [min, max]",
      input: { source: { label: "Sumber" } },
      output: { value: { label: "Dibatasi" } },
      params: {
        min: { label: "Min", description: "Batas bawah" },
        max: { label: "Maks", description: "Batas atas" },
      },
    },
    windowAvg: {
      description: "Rata-rata bergulir selama N periode",
      input: { source: { label: "Sumber" } },
      output: { value: { label: "Rata-rata" } },
      params: {
        size: { label: "Jendela", description: "Jumlah periode (1-500)" },
      },
    },
    windowSum: {
      description: "Jumlah bergulir selama N periode",
      input: { source: { label: "Sumber" } },
      output: { value: { label: "Jumlah" } },
      params: {
        size: { label: "Jendela", description: "Jumlah periode (1-500)" },
      },
    },
    windowMin: {
      description: "Minimum bergulir selama N periode",
      input: { source: { label: "Sumber" } },
      output: { value: { label: "Min" } },
      params: {
        size: { label: "Jendela", description: "Jumlah periode (1-500)" },
      },
    },
    windowMax: {
      description: "Maksimum bergulir selama N periode",
      input: { source: { label: "Sumber" } },
      output: { value: { label: "Maks" } },
      params: {
        size: { label: "Jendela", description: "Jumlah periode (1-500)" },
      },
    },
    fieldPick: {
      description: "Ekstrak bidang tertentu dari deret multinilai",
      input: { source: { label: "Multinilai" } },
      output: { value: { label: "Bidang" } },
      params: {
        field: {
          label: "Nama bidang",
          description: "Nama bidang yang akan diekstrak",
        },
      },
    },
    jsonPath: {
      description:
        "Ekstrak nilai melalui jalur notasi titik dari meta DataPoint",
      input: { source: { label: "Sumber" } },
      output: { value: { label: "Nilai" } },
      params: {
        path: {
          label: "Jalur",
          description: "Jalur notasi titik, mis. data.stats.total",
        },
      },
    },
    script: {
      description: "Transformasi skrip kustom dalam sandbox",
      input: { inputs: { label: "Masukan" } },
      output: { value: { label: "Hasil" } },
      params: {
        fn: {
          label: "Fungsi",
          description:
            "Fungsi panah JS yang menerima array deret masukan dan mengembalikan DataPoint[]",
        },
      },
    },
  },

  // Shared data-source chart widget UI
  dataSourceWidget: {
    latestValue: "Terbaru",
    browseGraphs: "Jelajahi graf",
    filters: "Filter",
    applyFilters: "Terapkan filter",
    expandPeriod: "Tampilkan {{period}}",
    period: "Periode",
    interval: "Kelompokkan per",
    loadError: "Grafik tidak dapat dimuat.",
    addToGraph: "Tambahkan ke graf",
    newGraph: "Graf baru",
    loading: "Memuat data…",
    noData: "Tidak ada data untuk periode ini",
  },

  // Cleanup task
  cleanup: {
    post: {
      title: "Pembersihan Vibe Sense",
      description:
        "Jalankan pembersihan retensi untuk datapoint dan kedaluwarsakan snapshot",
      success: {
        title: "Pembersihan selesai",
        description: "Pembersihan retensi selesai",
      },
      response: {
        nodesProcessed: "Node diproses",
        totalDeleted: "Baris dihapus",
        snapshotsDeleted: "Snapshot dihapus",
      },
      errors: {
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Memerlukan akses admin",
        },
        server: {
          title: "Kesalahan server",
          description: "Pembersihan gagal",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        validation: {
          title: "Validasi gagal",
          description: "Permintaan tidak valid",
        },
        notFound: { title: "Tidak ditemukan", description: "Tidak ditemukan" },
        conflict: { title: "Konflik", description: "Konflik" },
        network: {
          title: "Kesalahan jaringan",
          description: "Permintaan jaringan gagal",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Simpan perubahan terlebih dahulu",
        },
      },
    },
    name: "Pembersihan Vibe Sense",
    description:
      "Menghapus datapoint lama dan membersihkan cache snapshot yang kedaluwarsa",
  },
};
