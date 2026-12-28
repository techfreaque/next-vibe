import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Langganan",
  tags: {
    admin: "Admin",
    stats: "Statistik",
    list: "Daftar",
    purchases: "Pembelian",
    referrals: "Rujukan",
  },
  // Stats endpoint translations
  stats: {
    get: {
      title: "Statistik langganan",
      description: "Metrik pendapatan, langganan, kredit, dan rujukan",
      form: {
        title: "Dasbor statistik",
        description: "Ringkasan metrik bisnis",
      },
      timePeriodOptions: {
        title: "Periode",
        description: "Atur rentang waktu",
      },
      timePeriod: {
        label: "Periode",
        description: "Interval pengelompokan",
      },
      dateRangePreset: {
        label: "Rentang tanggal",
        description: "Pilihan rentang tanggal",
      },
      response: {
        revenueStats: {
          title: "Pendapatan",
          description: "Metrik pendapatan",
          mrr: { label: "MRR" },
          arr: { label: "ARR" },
          totalRevenue: { label: "Total pendapatan" },
          avgOrderValue: { label: "Rata-rata nilai pesanan" },
        },
        subscriptionStats: {
          title: "Langganan",
          description: "Jumlah langganan",
          activeCount: { label: "Aktif" },
          trialingCount: { label: "Masa uji coba" },
          canceledCount: { label: "Dibatalkan" },
          churnRate: { label: "Tingkat berhenti berlangganan" },
        },
        intervalStats: {
          title: "Interval penagihan",
          description: "Perbandingan bulanan dan tahunan",
          monthlyCount: { label: "Bulanan" },
          yearlyCount: { label: "Tahunan" },
          yearlyRevenuePct: { label: "Persentase pendapatan tahunan" },
        },
        creditStats: {
          title: "Kredit",
          description: "Metrik paket kredit",
          totalPurchased: { label: "Tanggal pembelian" },
          totalSpent: { label: "Terpakai" },
          packsSold: { label: "Paket terjual" },
          avgPackSize: { label: "Rata-rata jumlah kredit per paket" },
        },
        referralStats: {
          title: "Rujukan",
          description: "Metrik program rujukan",
          totalReferrals: { label: "Total rujukan" },
          conversionRate: { label: "Konversi" },
          totalEarned: { label: "Total penghasilan" },
          pendingPayouts: { label: "Pencairan tertunda" },
        },
        growthMetrics: {
          title: "Pertumbuhan",
          description: "Tren pendapatan dan langganan",
          revenueChart: {
            label: "Pendapatan dari waktu ke waktu",
            description: "Tren pendapatan",
          },
          subscriptionChart: {
            label: "Pertumbuhan langganan",
            description: "Tren langganan aktif",
          },
        },
        businessInsights: {
          title: "Wawasan",
          description: "Metrik hasil perhitungan",
          generatedAt: { label: "Waktu pembuatan" },
        },
      },
      errors: {
        unauthorized: {
          title: "Perlu autentikasi",
          description: "Masuk untuk melihat statistik",
        },
        validation: {
          title: "Validasi gagal",
          description: "Parameter tidak valid",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Perlu akses admin",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal membuat statistik",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        conflict: { title: "Konflik", description: "Konflik data" },
        network: {
          title: "Gangguan jaringan",
          description: "Gagal terhubung",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Statistik tidak tersedia",
        },
        unsavedChanges: {
          title: "Perubahan belum tersimpan",
          description: "Ada perubahan yang belum Anda simpan",
        },
      },
      success: { title: "Berhasil", description: "Statistik sudah dibuat" },
    },
    widget: {
      refresh: "Muat ulang",
      filters: "Filter",
    },
  },
  // List endpoint translations
  list: {
    get: {
      title: "Daftar langganan",
      description: "Lihat semua langganan",
      form: {
        title: "Pengelolaan langganan",
        description: "Filter dan lihat daftar langganan",
      },
      searchFilters: {
        title: "Pencarian dan filter",
        description: "Filter langganan",
      },
      search: {
        label: "Cari",
        description: "Cari berdasarkan email atau nama pengguna",
        placeholder: "Cari langganan…",
      },
      status: {
        label: "Status",
        description: "Filter berdasarkan status langganan",
        placeholder: "Pilih status…",
      },
      interval: {
        label: "Interval penagihan",
        description: "Filter berdasarkan interval penagihan",
        placeholder: "Semua interval",
      },
      provider: {
        label: "Penyedia",
        description: "Filter berdasarkan penyedia pembayaran",
        placeholder: "Semua penyedia",
      },
      dateFrom: {
        label: "Dari",
        description: "Tanggal awal",
      },
      dateTo: {
        label: "Sampai",
        description: "Tanggal akhir",
      },
      sortingOptions: {
        title: "Pengurutan",
        description: "Atur urutan hasil",
      },
      sortBy: {
        label: "Urutkan berdasarkan",
        description: "Kolom acuan pengurutan",
        placeholder: "Pilih kolom pengurutan…",
      },
      sortOrder: {
        label: "Arah pengurutan",
        description: "Urutan naik atau turun",
        placeholder: "Pilih arah pengurutan…",
      },
      response: {
        title: "Langganan",
        description: "Langganan yang cocok",
        subscriptions: {
          id: "ID",
          userEmail: "Email",
          userName: "Nama",
          planId: "Paket",
          billingInterval: "Interval",
          status: "Status",
          createdAt: "Tanggal mulai",
          currentPeriodEnd: "Akhir periode",
          cancelAtPeriodEnd: "Batalkan di akhir periode",
          canceledAt: "Waktu pembatalan",
          cancellationReason: "Alasan pembatalan",
          provider: "Penyedia",
          providerSubscriptionId: "ID penyedia",
        },
        totalCount: "Total langganan",
        pageCount: "Total halaman",
      },
      page: { label: "Halaman" },
      limit: { label: "Per halaman" },
      errors: {
        unauthorized: {
          title: "Perlu autentikasi",
          description: "Masuk terlebih dahulu",
        },
        validation: {
          title: "Validasi gagal",
          description: "Parameter tidak valid",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Perlu akses admin",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal memuat langganan",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Kesalahan tidak terduga",
        },
        conflict: { title: "Konflik", description: "Konflik data" },
        network: {
          title: "Gangguan jaringan",
          description: "Gagal terhubung",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Tidak ada langganan yang ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum tersimpan",
          description: "Perubahan belum tersimpan",
        },
      },
      success: { title: "Berhasil", description: "Langganan sudah dimuat" },
    },
    widget: {
      noSubscriptions: "Tidak ada langganan yang ditemukan.",
      noMatchingSubscriptions:
        "Tidak ada langganan yang cocok dengan filter Anda.",
      searchPlaceholder: "Cari berdasarkan email atau nama…",
      refresh: "Muat ulang",
      viewStats: "Statistik",
    },
  },
  // Purchases endpoint translations
  purchases: {
    get: {
      title: "Pembelian kredit",
      description: "Riwayat pembelian paket kredit",
      form: {
        title: "Riwayat pembelian",
        description: "Lihat pembelian paket kredit",
      },
      searchFilters: {
        title: "Pencarian dan filter",
        description: "Filter pembelian",
      },
      search: {
        label: "Cari",
        description: "Cari berdasarkan email pengguna",
        placeholder: "Cari pembelian…",
      },
      packType: {
        label: "Jenis paket",
        description: "Filter berdasarkan jenis paket kredit",
        placeholder: "Semua jenis",
      },
      source: {
        label: "Sumber",
        description: "Filter berdasarkan sumber pembelian",
        placeholder: "Semua sumber",
      },
      dateFrom: {
        label: "Dari",
        description: "Tanggal awal",
      },
      dateTo: {
        label: "Sampai",
        description: "Tanggal akhir",
      },
      sortingOptions: {
        title: "Pengurutan",
        description: "Atur urutan hasil",
      },
      sortBy: {
        label: "Urutkan berdasarkan",
        description: "Kolom acuan pengurutan",
        placeholder: "Pilih kolom pengurutan…",
      },
      sortOrder: {
        label: "Arah pengurutan",
        description: "Urutan naik atau turun",
        placeholder: "Pilih arah pengurutan…",
      },
      response: {
        title: "Pembelian",
        description: "Riwayat pembelian paket kredit",
        purchases: {
          id: "ID",
          userEmail: "Email",
          userName: "Nama",
          packType: "Jenis",
          source: "Sumber",
          originalAmount: "Jumlah",
          remaining: "Sisa",
          expiresAt: "Kedaluwarsa pada",
          createdAt: "Tanggal pembelian",
        },
        totalCount: "Total pembelian",
        pageCount: "Total halaman",
      },
      page: { label: "Halaman" },
      limit: { label: "Per halaman" },
      errors: {
        unauthorized: {
          title: "Perlu autentikasi",
          description: "Masuk terlebih dahulu",
        },
        validation: {
          title: "Validasi gagal",
          description: "Parameter tidak valid",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Perlu akses admin",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal memuat pembelian",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Kesalahan tidak terduga",
        },
        conflict: { title: "Konflik", description: "Konflik data" },
        network: {
          title: "Gangguan jaringan",
          description: "Gagal terhubung",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Tidak ada pembelian yang ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum tersimpan",
          description: "Perubahan belum tersimpan",
        },
      },
      success: { title: "Berhasil", description: "Pembelian sudah dimuat" },
    },
    widget: {
      noPurchases: "Belum ada pembelian paket kredit.",
      noMatchingPurchases: "Tidak ada pembelian yang cocok dengan filter Anda.",
      searchPlaceholder: "Cari berdasarkan email…",
      refresh: "Muat ulang",
      expired: "Kedaluwarsa",
      neverExpires: "Tanpa kedaluwarsa",
    },
  },
  // Referrals endpoint translations
  referrals: {
    get: {
      title: "Dasbor rujukan",
      description: "Kode rujukan, penghasilan, dan pencairan",
      form: {
        title: "Pengelolaan rujukan",
        description: "Kelola program rujukan",
      },
      searchFilters: {
        title: "Pencarian dan filter",
        description: "Filter data rujukan",
      },
      search: {
        label: "Cari",
        description: "Cari berdasarkan email pengguna",
        placeholder: "Cari rujukan…",
      },
      payoutStatus: {
        label: "Status pencairan",
        description: "Filter berdasarkan status permintaan pencairan",
        placeholder: "Semua status",
      },
      dateFrom: {
        label: "Dari",
        description: "Tanggal awal",
      },
      dateTo: {
        label: "Sampai",
        description: "Tanggal akhir",
      },
      sortingOptions: {
        title: "Pengurutan",
        description: "Atur urutan hasil",
      },
      sortBy: {
        label: "Urutkan berdasarkan",
        description: "Kolom acuan pengurutan",
        placeholder: "Pilih kolom pengurutan…",
      },
      sortOrder: {
        label: "Arah pengurutan",
        description: "Urutan naik atau turun",
        placeholder: "Pilih arah pengurutan…",
      },
      response: {
        title: "Rujukan",
        description: "Data program rujukan",
        summary: {
          title: "Ringkasan",
          description: "Ringkasan statistik rujukan",
          totalCodes: { label: "Total kode" },
          totalSignups: { label: "Total pendaftaran" },
          totalEarned: { label: "Total penghasilan" },
          totalPaidOut: { label: "Total dana dicairkan" },
          pendingPayouts: { label: "Pencairan tertunda" },
        },
        codes: {
          code: "Kode",
          ownerEmail: "Pemilik",
          ownerName: "Nama",
          currentUses: "Klik",
          totalSignups: "Pendaftaran",
          totalEarned: "Perolehan",
          isActive: "Aktif",
          createdAt: "Tanggal dibuat",
        },
        payoutRequests: {
          id: "ID",
          userEmail: "Pengguna",
          amountCents: "Jumlah",
          currency: "Mata uang",
          status: "Status",
          walletAddress: "Dompet",
          adminNotes: "Catatan",
          rejectionReason: "Alasan penolakan",
          createdAt: "Waktu pengajuan",
          processedAt: "Waktu pemrosesan",
        },
        totalCount: "Total",
        pageCount: "Total halaman",
      },
      page: { label: "Halaman" },
      limit: { label: "Per halaman" },
      errors: {
        unauthorized: {
          title: "Perlu autentikasi",
          description: "Masuk terlebih dahulu",
        },
        validation: {
          title: "Validasi gagal",
          description: "Parameter tidak valid",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Perlu akses admin",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal memuat rujukan",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Kesalahan tidak terduga",
        },
        conflict: { title: "Konflik", description: "Konflik data" },
        network: {
          title: "Gangguan jaringan",
          description: "Gagal terhubung",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Tidak ada data rujukan yang ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum tersimpan",
          description: "Perubahan belum tersimpan",
        },
      },
      success: { title: "Berhasil", description: "Rujukan sudah dimuat" },
    },
    post: {
      title: "Tindakan pencairan",
      description: "Setujui, tolak, atau selesaikan permintaan pencairan",
      form: {
        title: "Tindakan pencairan",
        description: "Proses permintaan pencairan",
      },
      requestId: {
        label: "ID permintaan",
        description: "Permintaan pencairan yang akan diproses",
        placeholder: "Masukkan ID permintaan…",
      },
      action: {
        label: "Tindakan",
        description: "Pilih tindakan yang akan dijalankan",
        placeholder: "Pilih tindakan…",
      },
      adminNotes: {
        label: "Catatan admin",
        description: "Catatan opsional",
        placeholder: "Tambahkan catatan…",
      },
      rejectionReason: {
        label: "Alasan penolakan",
        description: "Alasan wajib diisi saat menolak",
        placeholder: "Masukkan alasan…",
      },
      response: {
        title: "Hasil",
        description: "Hasil tindakan",
        success: "Berhasil",
        message: "Pesan",
      },
      errors: {
        unauthorized: {
          title: "Perlu autentikasi",
          description: "Masuk terlebih dahulu",
        },
        validation: {
          title: "Validasi gagal",
          description: "Parameter tidak valid",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Perlu akses admin",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal memproses pencairan",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Kesalahan tidak terduga",
        },
        conflict: {
          title: "Konflik",
          description: "Pencairan sudah diproses",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Gagal terhubung",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Permintaan pencairan tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum tersimpan",
          description: "Perubahan belum tersimpan",
        },
      },
      success: { title: "Berhasil", description: "Pencairan sudah diproses" },
    },
    widget: {
      noReferrals: "Belum ada kode rujukan.",
      noPayouts: "Belum ada permintaan pencairan.",
      approve: "Setujui",
      reject: "Tolak",
      complete: "Selesaikan",
      sectionCodes: "Kode rujukan",
      sectionPayouts: "Permintaan pencairan",
      refresh: "Muat ulang",
      codeActive: "Aktif",
      codeInactive: "Tidak aktif",
      clicks: "klik",
      signups: "pendaftaran",
      earned: "diperoleh",
      confirm: {
        title: "Konfirmasi tindakan pencairan",
        description:
          "Lanjutkan tindakan pencairan ini? Tindakan ini tidak bisa dibatalkan.",
        cancel: "Batal",
        proceed: "Lanjutkan",
      },
    },
  },
  // Enum translations
  enums: {
    subscriptionStatusFilter: {
      incomplete: "Belum lengkap",
      incompleteExpired: "Belum lengkap dan sudah kedaluwarsa",
      all: "Semua",
      active: "Aktif",
      trialing: "Masa uji coba",
      pastDue: "Lewat jatuh tempo",
      canceled: "Dibatalkan",
      unpaid: "Belum dibayar",
      paused: "Dijeda",
    },
    billingIntervalFilter: {
      any: "Semua",
      monthly: "Bulanan",
      yearly: "Tahunan",
    },
    providerFilter: {
      any: "Semua",
      stripe: "Stripe",
      whop: "Whop",
      nowpayments: "NowPayments",
    },
    subscriptionSortField: {
      periodEnd: "Akhir periode",
      createdAt: "Tanggal dibuat",
      status: "Status",
      interval: "Interval",
      userEmail: "Email pengguna",
    },
    sortOrder: {
      asc: "Urutan naik",
      desc: "Urutan turun",
    },
    creditPackTypeFilter: {
      any: "Semua",
      subscription: "Langganan",
      permanent: "Permanen",
      bonus: "Bonus",
      earned: "Perolehan",
    },
    creditPackSourceFilter: {
      any: "Semua",
      stripePurchase: "Pembelian lewat Stripe",
      stripeSubscription: "Kredit dari langganan",
      adminGrant: "Kredit dari admin",
      referralEarning: "Penghasilan rujukan",
    },
    purchaseSortField: {
      createdAt: "Tanggal dibuat",
      amount: "Jumlah",
      type: "Jenis",
      userEmail: "Email pengguna",
    },
    payoutStatusFilter: {
      all: "Semua",
      pending: "Tertunda",
      approved: "Disetujui",
      rejected: "Ditolak",
      processing: "Sedang diproses",
      completed: "Selesai",
      failed: "Gagal",
    },
    referralSortField: {
      createdAt: "Tanggal dibuat",
      earnings: "Total penghasilan",
      signups: "Pendaftaran",
    },
    payoutAction: {
      approve: "Setujui",
      reject: "Tolak",
      complete: "Selesaikan",
    },
  },
};
