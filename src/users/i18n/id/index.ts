import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengguna",
  tags: {
    create: "Buat",
    admin: "Admin",
    user: "Pengguna",
    view: "Lihat",
    stats: "Statistik",
  },
  create: {
    category: "Pengguna",
    tags: {
      create: "Buat",
      admin: "Admin",
    },
    post: {
      title: "Buat akun pengguna",
      description: "Buat akun pengguna baru",
      form: {
        title: "Formulir pembuatan akun",
        description: "Isi data untuk membuat akun pengguna baru",
      },
      email: {
        label: "Alamat email",
        description: "Alamat email pengguna untuk masuk dan menerima pesan",
      },
      password: {
        label: "Kata sandi",
        description: "Kata sandi yang aman untuk akun pengguna",
      },
      privateName: {
        label: "Nama lengkap",
        description: "Nama lengkap resmi pengguna (hanya bisa dilihat admin)",
      },
      publicName: {
        label: "Nama tampilan",
        description: "Nama yang ditampilkan kepada semua pengguna",
      },
      firstName: {
        label: "Nama depan",
        description: "Nama depan pengguna",
      },
      lastName: {
        label: "Nama belakang",
        description: "Nama belakang pengguna",
      },
      company: {
        label: "Perusahaan",
        description: "Perusahaan atau organisasi pengguna",
      },
      phone: {
        label: "Nomor telepon",
        description: "Nomor telepon untuk menghubungi pengguna",
      },
      preferredContactMethod: {
        label: "Cara menghubungi",
        description: "Cara yang dipilih pengguna untuk dihubungi",
      },
      roles: {
        label: "Peran pengguna",
        description: "Tetapkan peran pengguna",
      },
      imageUrl: {
        label: "URL foto profil",
        description: "URL foto profil pengguna",
      },
      bio: {
        label: "Bio",
        description: "Deskripsi singkat tentang pengguna",
      },
      website: {
        label: "Situs web",
        description: "Situs web pribadi pengguna atau situs perusahaannya",
      },
      jobTitle: {
        label: "Jabatan",
        description: "Jabatan atau posisi pengguna",
      },
      emailVerified: {
        label: "Email terverifikasi",
        description: "Status verifikasi email pengguna",
      },
      isActive: {
        label: "Status akun",
        description: "Menunjukkan apakah akun pengguna aktif",
      },
      leadId: {
        label: "ID prospek",
        description: "ID prospek yang terkait",
      },
      country: {
        label: "Negara",
        description: "Negara tempat tinggal pengguna",
      },
      language: {
        label: "Bahasa",
        description: "Bahasa pilihan pengguna",
      },
      response: {
        title: "Akun pengguna dibuat",
        description: "Detail akun pengguna yang baru dibuat",
        id: {
          content: "ID pengguna",
        },
        leadId: {
          content: "ID prospek terkait",
        },
        country: {
          label: "Negara",
          description: "Negara tempat tinggal pengguna",
        },
        language: {
          label: "Bahasa",
          description: "Bahasa pilihan pengguna",
        },
        email: {
          content: "Alamat email",
        },
        privateName: {
          content: "Nama lengkap",
        },
        publicName: {
          content: "Nama tampilan",
        },
        firstName: {
          content: "Nama depan",
        },
        lastName: {
          content: "Nama belakang",
        },
        company: {
          content: "Perusahaan",
        },
        phone: {
          content: "Nomor telepon",
        },
        preferredContactMethod: {
          content: "Cara menghubungi",
        },
        imageUrl: {
          content: "Foto profil",
        },
        bio: {
          content: "Bio",
        },
        website: {
          content: "Situs web",
        },
        jobTitle: {
          content: "Jabatan",
        },
        emailVerified: {
          content: "Email terverifikasi",
        },
        isActive: {
          content: "Status akun",
        },
        stripeCustomerId: {
          content: "ID pelanggan Stripe",
        },
        userRoles: {
          content: "Peran pengguna",
          id: {
            content: "ID peran",
          },
          role: {
            content: "Peran",
          },
        },
        createdAt: {
          content: "Waktu pembuatan",
        },
        updatedAt: {
          content: "Terakhir diperbarui",
        },
      },
      errors: {
        unauthorized: {
          title: "Akses tanpa autentikasi",
          description: "Masuk untuk membuat akun pengguna",
        },
        validation: {
          title: "Validasi gagal",
          description: "Periksa data pada formulir, lalu coba lagi",
        },
        server: {
          title: "Kesalahan server",
          description: "Akun pengguna gagal dibuat karena kesalahan server",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description:
            "Terjadi kesalahan tak terduga saat membuat akun pengguna",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Koneksi terputus saat membuat akun pengguna",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin untuk membuat akun pengguna",
        },
        notFound: {
          title: "Sumber daya tidak ditemukan",
          description:
            "Data yang diperlukan untuk membuat akun pengguna tidak ditemukan",
        },
        conflict: {
          title: "Pengguna sudah terdaftar",
          description: "Alamat email ini sudah digunakan oleh akun lain",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Perubahan yang belum disimpan akan hilang",
        },
        internal: {
          title: "Kesalahan internal",
          description: "Terjadi kesalahan internal saat membuat akun pengguna",
        },
      },
      sms: {
        errors: {
          welcome_failed: {
            title: "SMS sambutan gagal dikirim",
            description: "Gagal mengirim SMS sambutan kepada pengguna",
          },
          verification_failed: {
            title: "SMS verifikasi gagal dikirim",
            description: "Gagal mengirim SMS verifikasi kepada pengguna",
          },
        },
      },
      success: {
        title: "Akun pengguna berhasil dibuat",
        description: "Akun pengguna baru sudah dibuat",
        message: {
          content: "Akun pengguna berhasil dibuat",
        },
        created: {
          content: "Dibuat",
        },
      },
    },
    widget: {
      headerCreated: "Akun pengguna dibuat",
      headerCreate: "Buat akun pengguna",
      headerSubtitle: "Buat akun admin atau pelanggan baru",
      activeBadge: "Aktif",
      verifiedBadge: "Terverifikasi",
      copiedTooltip: "Tersalin!",
      copyUserIdTooltip: "Salin ID pengguna",
      copyIdButton: "Salin ID",
      copiedButton: "Tersalin!",
      viewUserButton: "Lihat pengguna",
      fullProfileButton: "Profil lengkap",
      creditHistoryButton: "Riwayat kredit",
      createAnotherButton: "Buat akun pengguna lagi",
      createdPrefix: "Dibuat",
    },
    email: {
      users: {
        welcome: {
          greeting: "Selamat datang, {{firstName}}!",
          preview: "Akun Anda sudah siap",
          subject: "Akun {{companyName}} Anda sudah siap!",
          introduction:
            "Halo {{firstName}}, akun Anda sudah siap. Sekarang Anda bisa menggunakan semua fitur.",
          accountDetails: "Detail akun",
          email: "Email",
          name: "Nama",
          publicName: "Nama tampilan",
          company: "Perusahaan",
          phone: "Telepon",
          nextSteps: "Langkah selanjutnya",
          loginButton: "Masuk ke akun",
          support: "Ada pertanyaan? Hubungi tim dukungan kami kapan saja.",
        },
        admin: {
          newUser: "Akun pengguna baru dibuat",
          preview: "Akun baru untuk {{firstName}} {{lastName}} sudah dibuat",
          subject: "Akun baru untuk {{firstName}} {{lastName}}",
          notification: "Akun pengguna baru sudah dibuat. Berikut detailnya.",
          userDetails: "Detail pengguna",
          viewUser: "Lihat profil pengguna",
        },
        errors: {
          missing_data: "Data pengguna untuk templat email belum lengkap",
        },
        error: {
          general: {
            internal_server_error: "Terjadi kesalahan internal pada server",
          },
        },
        labels: {
          id: "ID:",
          email: "Email:",
          name: "Nama:",
          privateName: "Nama lengkap:",
          publicName: "Nama tampilan:",
          company: "Perusahaan:",
          created: "Dibuat:",
          leadId: "ID prospek:",
        },
      },
    },
    sms: {
      welcome: {
        message:
          "Selamat datang, {{firstName}}! Akun Anda sudah siap. Buka {{appUrl}}",
      },
      verification: {
        message:
          "{{firstName}}, kode verifikasi Anda adalah {{code}}. Masukkan kode ini dalam 10 menit.",
      },
      errors: {
        welcome_failed: {
          title: "SMS sambutan gagal dikirim",
          description: "Gagal mengirim SMS sambutan kepada pengguna",
        },
        verification_failed: {
          title: "SMS verifikasi gagal dikirim",
          description: "Gagal mengirim SMS verifikasi kepada pengguna",
        },
      },
    },
  },
  list: {
    get: {
      title: "Daftar pengguna",
      description: "Cari dan filter pengguna",
      form: {
        title: "Pengelolaan pengguna",
        description: "Kelola dan filter pengguna",
      },
      actions: {
        refresh: "Muat ulang",
        refreshing: "Memuat ulang...",
      },
      // Search & Filters section
      searchFilters: {
        title: "Pencarian dan filter",
        description: "Cari dan filter pengguna dengan kriteria pilihan",
      },
      search: {
        label: "Cari",
        description: "Cari pengguna berdasarkan nama atau email",
        placeholder: "Cari pengguna...",
      },
      status: {
        label: "Status",
        description: "Filter pengguna berdasarkan status",
        placeholder: "Pilih status...",
      },
      role: {
        label: "Peran",
        description: "Filter pengguna berdasarkan peran",
        placeholder: "Pilih peran...",
      },
      subscription: {
        label: "Langganan",
        description: "Filter berdasarkan status langganan",
        placeholder: "Semua status langganan",
      },
      creditActivity: {
        label: "Aktivitas kredit",
        description: "Filter berdasarkan pembelian atau penggunaan kredit",
        placeholder: "Semua aktivitas kredit",
      },
      threads: {
        label: "Percakapan",
        description: "Filter berdasarkan ada atau tidaknya percakapan",
        placeholder: "Semua status percakapan",
      },
      referralActivity: {
        label: "Aktivitas rujukan",
        description:
          "Filter berdasarkan tautan rujukan, klik, pendaftaran, atau pelanggan berbayar",
        placeholder: "Semua aktivitas rujukan",
      },
      // Sorting section
      sortingOptions: {
        title: "Pengurutan",
        description: "Atur urutan hasil",
      },
      sortBy: {
        label: "Urutkan berdasarkan",
        description: "Kolom yang menjadi dasar pengurutan",
        placeholder: "Pilih kolom untuk pengurutan...",
      },
      sortOrder: {
        label: "Urutan",
        description: "Arah pengurutan",
        placeholder: "Pilih urutan...",
      },
      // Response section
      response: {
        title: "Pengguna",
        description: "Daftar pengguna yang sesuai dengan kriteria",
        users: {
          id: "ID pengguna",
          email: "Email",
          privateName: "Nama lengkap",
          publicName: "Nama tampilan",
          isActive: "Aktif",
          emailVerified: "Terverifikasi",
          createdAt: "Dibuat",
          updatedAt: "Diperbarui",
          referralCode: "Kode rujukan yang dipakai",
          referredByUserId: "Dirujuk oleh",
          totalReferrals: "Rujukan yang dibuat",
        },
        totalCount: "Jumlah pengguna",
        pageCount: "Jumlah halaman",
      },
      // Pagination section
      page: {
        label: "Halaman",
      },
      limit: {
        label: "Per halaman",
      },
      // Error messages
      errors: {
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk melihat pengguna",
        },
        validation: {
          title: "Validasi gagal",
          description: "Parameter tidak valid",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin untuk melihat pengguna",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal mengambil data pengguna",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan tak terduga",
        },
        conflict: {
          title: "Konflik data",
          description: "Gagal menampilkan daftar pengguna karena konflik data",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Gagal terhubung ke server",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Pengguna tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Masih ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Berhasil",
        description: "Data pengguna berhasil diambil",
      },
    },
    // Legacy keys for backward compatibility
    title: "Tampilkan daftar pengguna",
    description: "Tampilkan daftar pengguna atau cari dengan filter",
    category: "Pengguna",
    tag: "Daftar",
    container: {
      title: "Daftar pengguna",
      description: "Cari dan filter pengguna",
    },
    response: {
      summary: {
        title: "Ringkasan pengguna",
        description: "Ringkasan statistik untuk daftar pengguna",
      },
      users: {
        title: "Pengguna",
      },
      user: {
        title: "Pengguna",
        id: "ID pengguna",
        email: "Email",
        privateName: "Nama lengkap",
        publicName: "Nama tampilan",
        firstName: "Nama depan",
        lastName: "Nama belakang",
        company: "Perusahaan",
        phone: "Telepon",
        isActive: "Aktif",
        emailVerified: "Email terverifikasi",
        role: "Peran",
        createdAt: "Waktu pembuatan",
        updatedAt: "Terakhir diperbarui",
      },
      total: {
        content: "Jumlah pengguna",
      },
      page: {
        content: "Halaman saat ini",
      },
      limit: {
        content: "Pengguna per halaman",
      },
      totalPages: {
        content: "Jumlah halaman",
      },
    },
    errors: {
      unauthorized: {
        title: "Akses tanpa autentikasi",
        description: "Masuk untuk melihat pengguna",
      },
      validation: {
        title: "Validasi gagal",
        description: "Parameter untuk menampilkan daftar pengguna tidak valid",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melihat pengguna",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengambil data pengguna karena kesalahan server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description:
          "Terjadi kesalahan tak terduga saat menampilkan daftar pengguna",
      },
      conflict: {
        title: "Konflik data",
        description: "Gagal menampilkan daftar pengguna karena konflik data",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gagal terhubung ke server",
      },
      notFound: {
        title: "Pengguna tidak ditemukan",
        description: "Tidak ada pengguna yang sesuai dengan kriteria Anda",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan akan hilang",
      },
      internal: {
        title: "Kesalahan internal",
        description:
          "Terjadi kesalahan internal saat menampilkan daftar pengguna",
      },
    },
    post: {
      title: "Daftar",
      description: "Endpoint daftar",
      form: {
        title: "Pengaturan daftar",
        description: "Atur parameter daftar",
      },
      response: {
        title: "Respons",
        description: "Data respons daftar",
      },
      errors: {
        unauthorized: {
          title: "Perlu masuk",
          description: "Perlu autentikasi",
        },
        validation: {
          title: "Validasi gagal",
          description: "Parameter permintaan tidak valid",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal pada server",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan yang tidak diketahui",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Terjadi gangguan jaringan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses ditolak",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sumber daya tidak ditemukan",
        },
        conflict: {
          title: "Konflik",
          description: "Terjadi konflik data",
        },
      },
      success: {
        title: "Berhasil",
        description: "Operasi selesai",
      },
    },
    widget: {
      statusActive: "Aktif",
      statusInactive: "Nonaktif",
      statusUnverified: "Belum terverifikasi",
      joined: "Bergabung",
      creditHistory: "Riwayat kredit",
      view: "Lihat",
      edit: "Edit",
      delete: "Hapus",
      stats: "Statistik",
      graphs: "Grafik",
      newUser: "Pengguna baru",
      searchPlaceholder: "Cari nama atau email\u2026 (Ctrl+F)",
      roleFilterLabel: "Peran",
      sortLabel: "Urutkan:",
      clearFilters: "Hapus filter",
      noUsersMatchFilters: "Tidak ada pengguna yang cocok dengan filter ini.",
      noUsersFound: "Tidak ada pengguna yang ditemukan.",
      userStatistics: "Statistik pengguna",
      refresh: "Muat ulang",
      roleAll: "Semua",
      roleAdmin: "Admin",
      roleCustomer: "Pelanggan",
      rolePartnerAdmin: "Admin mitra",
      rolePartnerEmployee: "Karyawan mitra",
      statusAll: "Semua",
      sortNewest: "Terbaru",
      sortOldest: "Terlama",
      sortNameAZ: "Nama A-Z",
      sortNameZA: "Nama Z-A",
      sortEmailAZ: "Email A-Z",
      of: "dari",
      usersShown: "pengguna ditampilkan",
      paginationPage: "Halaman",
      paginationOf: "dari",
      paginationSeparator: "·",
      paginationUsers: "pengguna",
    },
    enums: {
      userSortField: {
        createdAt: "Waktu pembuatan",
        updatedAt: "Terakhir diperbarui",
        email: "Email",
        privateName: "Nama lengkap",
        publicName: "Nama tampilan",
        firstName: "Nama depan",
        lastName: "Nama belakang",
        company: "Perusahaan",
        lastLogin: "Terakhir masuk",
      },
      sortOrder: {
        asc: "Menaik",
        desc: "Menurun",
      },
      userStatusFilter: {
        all: "Semua",
        active: "Aktif",
        inactive: "Nonaktif",
        pending: "Tertunda",
        suspended: "Ditangguhkan",
        emailVerified: "Email terverifikasi",
        emailUnverified: "Email belum terverifikasi",
      },
      userStatus: {
        active: "Aktif",
        inactive: "Nonaktif",
        pending: "Tertunda",
        suspended: "Ditangguhkan",
      },
      userRoleFilter: {
        all: "Semua",
        user: "Pengguna",
        public: "Publik",
        customer: "Pelanggan",
        moderator: "Moderator",
        partnerAdmin: "Admin mitra",
        partnerEmployee: "Karyawan mitra",
        admin: "Admin",
        superAdmin: "Admin utama",
      },
      subscriptionPresenceFilter: {
        any: "Semua",
        hasActive: "Punya langganan aktif",
        hadAny: "Pernah berlangganan",
        never: "Belum pernah berlangganan",
      },
      creditActivityFilter: {
        any: "Semua",
        boughtPack: "Pernah membeli paket kredit",
        spentCredits: "Pernah menggunakan kredit",
        neverSpent: "Belum pernah menggunakan kredit",
      },
      threadsFilter: {
        any: "Semua",
        hasThreads: "Ada percakapan",
        noThreads: "Belum ada percakapan",
      },
      referralActivityFilter: {
        any: "Semua",
        hasCode: "Punya tautan rujukan",
        hasClicks: "Tautan rujukan pernah diklik",
        hasSignups: "Ada pendaftaran lewat rujukan",
        hasSubscribers: "Ada pelanggan berbayar dari rujukan",
      },
    },
  },
  stats: {
    title: "Statistik pengguna",
    description: "Analisis dan statistik lengkap pengguna",
    category: "Pengguna",
    tag: "Statistik",
    container: {
      title: "Dasbor statistik pengguna",
      description: "Lihat analisis dan statistik lengkap pengguna",
    },
    actions: {
      refresh: "Muat ulang",
      refreshing: "Memuat ulang...",
    },
    basicFilters: {
      title: "Filter dasar",
      description: "Filter pengguna berdasarkan status dan peran",
    },
    subscriptionFilters: {
      title: "Filter langganan",
      description: "Filter berdasarkan langganan dan pembayaran",
    },
    locationFilters: {
      title: "Filter lokasi",
      description: "Filter berdasarkan negara dan bahasa",
    },
    timePeriodOptions: {
      title: "Pilihan periode",
      description: "Atur periode dan tampilan grafik",
    },
    sections: {
      filterOptions: {
        title: "Pilihan filter",
        description: "Atur filter statistik pengguna",
      },
    },
    fields: {
      status: {
        label: "Filter status",
        description: "Filter statistik berdasarkan status pengguna",
      },
      role: {
        label: "Filter peran",
        description: "Filter statistik berdasarkan peran pengguna",
      },
      country: {
        label: "Filter negara",
        description: "Filter statistik berdasarkan negara",
        placeholder: "Pilih negara...",
      },
      language: {
        label: "Filter bahasa",
        description: "Filter statistik berdasarkan bahasa",
        placeholder: "Pilih bahasa...",
      },
      search: {
        label: "Cari",
        description: "Cari pengguna untuk keperluan statistik",
        placeholder: "Masukkan kata kunci...",
      },
      chartType: {
        label: "Jenis grafik",
        description: "Pilih jenis grafik yang ingin ditampilkan",
      },
      dateRangePreset: {
        label: "Rentang tanggal siap pakai",
        description: "Pilih salah satu rentang tanggal",
      },
      includeComparison: {
        label: "Tampilkan perbandingan",
        description: "Bandingkan dengan periode sebelumnya",
      },
      timePeriod: {
        label: "Periode",
        description: "Pilih periode statistik",
      },
      subscriptionStatus: {
        label: "Status langganan",
        description: "Filter berdasarkan status langganan",
      },
      paymentMethod: {
        label: "Metode pembayaran",
        description: "Filter berdasarkan metode pembayaran",
      },
    },
    response: {
      overviewStats: {
        title: "Ringkasan statistik",
        description: "Statistik umum pengguna",
        totalUsers: {
          label: "Jumlah pengguna",
        },
        activeUsers: {
          label: "Pengguna aktif",
        },
        inactiveUsers: {
          label: "Pengguna nonaktif",
        },
        newUsers: {
          label: "Pengguna baru",
        },
      },
      emailStats: {
        title: "Statistik email",
        description: "Statistik verifikasi email pengguna",
        emailVerifiedUsers: {
          label: "Email terverifikasi",
        },
        emailUnverifiedUsers: {
          label: "Email belum terverifikasi",
        },
        verificationRate: {
          label: "Persentase verifikasi",
        },
      },
      profileStats: {
        title: "Statistik profil",
        description: "Statistik kelengkapan profil pengguna",
        complete: {
          title: "Kelengkapan profil",
          description: "Rincian kelengkapan profil",
          usersWithPhone: {
            content: "Pengguna yang mengisi nomor telepon",
          },
          usersWithBio: {
            content: "Pengguna yang mengisi bio",
          },
          usersWithWebsite: {
            content: "Pengguna yang mengisi situs web",
          },
          usersWithJobTitle: {
            content: "Pengguna yang mengisi jabatan",
          },
          usersWithImage: {
            content: "Pengguna yang memasang foto profil",
          },
          completionRate: {
            content: "Persentase kelengkapan profil",
          },
        },
      },
      subscriptionStats: {
        title: "Statistik langganan",
        description: "Statistik sebaran langganan pengguna",
        activeSubscriptions: {
          label: "Aktif",
        },
        canceledSubscriptions: {
          label: "Dibatalkan",
        },
        expiredSubscriptions: {
          label: "Kedaluwarsa",
        },
        noSubscription: {
          label: "Tanpa langganan",
        },
        subscriptionChart: {
          label: "Sebaran langganan",
          description: "Grafik sebaran status langganan",
        },
      },
      paymentStats: {
        title: "Statistik pembayaran",
        description: "Statistik pendapatan dan transaksi",
        totalRevenue: {
          label: "Total pendapatan",
        },
        transactionCount: {
          label: "Transaksi",
        },
        averageOrderValue: {
          label: "Rata-rata nilai pesanan",
        },
        refundRate: {
          label: "Persentase pengembalian dana",
        },
      },
      roleStats: {
        title: "Statistik peran",
        description: "Statistik sebaran peran pengguna",
        publicUsers: {
          label: "Publik",
        },
        customerUsers: {
          label: "Pelanggan",
        },
        partnerAdminUsers: {
          label: "Admin mitra",
        },
        partnerEmployeeUsers: {
          label: "Staf mitra",
        },
        adminUsers: {
          label: "Admin",
        },
        roleChart: {
          label: "Sebaran peran",
          description: "Grafik sebaran pengguna menurut peran",
        },
      },
      timeStats: {
        title: "Statistik menurut waktu",
        description:
          "Statistik pendaftaran dan pertumbuhan pengguna dari waktu ke waktu",
        usersCreatedToday: {
          label: "Hari ini",
        },
        usersCreatedThisWeek: {
          label: "Minggu ini",
        },
        usersCreatedThisMonth: {
          label: "Bulan ini",
        },
        usersCreatedLastMonth: {
          label: "Bulan lalu",
        },
        growthRate: {
          label: "Laju pertumbuhan",
        },
      },
      companyStats: {
        title: "Statistik perusahaan",
        description: "Statistik pengguna berdasarkan perusahaan",
        uniqueCompanies: {
          content: "Jumlah perusahaan berbeda",
        },
      },
      // Keep the flat structure for backward compatibility
      totalUsers: {
        content: "Jumlah pengguna",
      },
      activeUsers: {
        content: "Pengguna aktif",
      },
      inactiveUsers: {
        content: "Pengguna nonaktif",
      },
      newUsers: {
        content: "Pengguna baru",
      },
      emailVerifiedUsers: {
        content: "Pengguna dengan email terverifikasi",
      },
      emailUnverifiedUsers: {
        content: "Pengguna dengan email yang belum terverifikasi",
      },
      verificationRate: {
        content: "Persentase verifikasi email",
      },
      usersWithPhone: {
        content: "Pengguna yang mengisi nomor telepon",
      },
      usersWithBio: {
        content: "Pengguna yang mengisi bio",
      },
      usersWithWebsite: {
        content: "Pengguna yang mengisi situs web",
      },
      usersWithJobTitle: {
        content: "Pengguna yang mengisi jabatan",
      },
      usersWithImage: {
        content: "Pengguna yang memasang foto profil",
      },
      usersWithStripeId: {
        content: "Pengguna dengan ID Stripe",
      },
      usersWithoutStripeId: {
        content: "Pengguna tanpa ID Stripe",
      },
      stripeIntegrationRate: {
        content: "Persentase pengguna yang terhubung ke Stripe",
      },
      usersWithLeadId: {
        content: "Pengguna dengan ID prospek",
      },
      usersWithoutLeadId: {
        content: "Pengguna tanpa ID prospek",
      },
      leadAssociationRate: {
        content: "Persentase pengguna yang terhubung ke prospek",
      },
      publicUsers: {
        content: "Pengguna publik",
      },
      customerUsers: {
        content: "Pengguna berperan pelanggan",
      },
      partnerAdminUsers: {
        content: "Pengguna berperan admin mitra",
      },
      partnerEmployeeUsers: {
        content: "Pengguna berperan karyawan mitra",
      },
      adminUsers: {
        content: "Pengguna berperan admin",
      },
      uniqueCompanies: {
        content: "Jumlah perusahaan berbeda",
      },
      usersCreatedToday: {
        content: "Akun yang dibuat hari ini",
      },
      usersCreatedThisWeek: {
        content: "Akun yang dibuat minggu ini",
      },
      usersCreatedThisMonth: {
        content: "Akun yang dibuat bulan ini",
      },
      usersCreatedLastMonth: {
        content: "Akun yang dibuat bulan lalu",
      },
      growthRate: {
        content: "Laju pertumbuhan",
      },
      leadToUserConversionRate: {
        content: "Persentase prospek yang menjadi pengguna",
      },
      retentionRate: {
        content: "Tingkat retensi pengguna",
      },
      generatedAt: {
        content: "Waktu pembuatan statistik",
      },
      growthMetrics: {
        title: "Metrik pertumbuhan",
        description: "Metrik pertumbuhan dan konversi pengguna",
        growthChart: {
          label: "Pertumbuhan pengguna dari waktu ke waktu",
          description: "Grafik tren pendaftaran pengguna",
        },
      },
      performanceRates: {
        title: "Indikator kinerja",
        description: "Metrik aktivitas dan konversi pengguna",
        growthRate: {
          label: "Laju pertumbuhan",
        },
        leadToUserConversionRate: {
          label: "Konversi prospek",
        },
        retentionRate: {
          label: "Tingkat retensi",
        },
      },
      businessInsights: {
        title: "Analisis bisnis",
        description: "Analisis data bisnis",
        uniqueCompanies: {
          label: "Jumlah perusahaan berbeda",
        },
        generatedAt: {
          label: "Waktu pembuatan",
        },
      },
    },
    errors: {
      validation: {
        title: "Validasi gagal",
        description: "Parameter statistik tidak valid",
      },
      unauthorized: {
        title: "Akses tanpa autentikasi",
        description: "Masuk untuk melihat statistik",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melihat statistik",
      },
      notFound: {
        title: "Statistik tidak ditemukan",
        description: "Statistik yang diminta tidak ditemukan",
      },
      conflict: {
        title: "Konflik data",
        description: "Gagal menghitung statistik karena konflik data",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gagal terhubung ke server",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan akan hilang",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menghitung statistik karena kesalahan server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga saat menghitung statistik",
      },
    },
    enums: {
      subscriptionStatusFilter: {
        all: "Semua",
        active: "Aktif",
        trialing: "Dalam masa uji coba",
        pastDue: "Lewat jatuh tempo",
        canceled: "Dibatalkan",
        unpaid: "Belum dibayar",
        paused: "Dijeda",
        noSubscription: "Tanpa langganan",
      },
      paymentMethodFilter: {
        all: "Semua",
        card: "Kartu",
        bankTransfer: "Transfer bank",
        paypal: "PayPal",
        applePay: "Apple Pay",
        googlePay: "Google Pay",
        sepaDebit: "Debit SEPA",
        crypto: "Kripto",
        noPaymentMethod: "Tanpa metode pembayaran",
      },
    },
    success: {
      title: "Statistik berhasil dihitung",
      description: "Statistik pengguna berhasil dihitung",
    },
    widget: {
      headerTitle: "Statistik pengguna",
      refresh: "Muat ulang",
      labelTotalUsers: "Jumlah pengguna",
      labelActiveUsers: "Pengguna aktif",
      labelNewToday: "Baru hari ini",
      labelNewThisWeek: "Baru minggu ini",
      labelNewThisMonth: "Baru bulan ini",
      labelTotalRevenue: "Total pendapatan",
      labelAvgRevenuePerUser: "Rata-rata pendapatan per pengguna",
      labelEmailVerified: "Email terverifikasi",
      labelVerificationRate: "Persentase verifikasi",
      labelEmailUnverified: "Email belum terverifikasi",
      labelGrowthRate: "Laju pertumbuhan",
      labelLeadUserCvr: "Konversi prospek \u2192 pengguna",
      labelRetentionRate: "Tingkat retensi",
      chartByRole: "Menurut peran",
      chartBySubscriptionStatus: "Menurut status langganan",
      chartGrowthOverTime: "Pertumbuhan dari waktu ke waktu",
      recentSignupsSummary: "Ringkasan pendaftaran terbaru",
      rowToday: "Hari ini",
      rowThisWeek: "Minggu ini",
      rowThisMonth: "Bulan ini",
      rowLastMonth: "Bulan lalu",
      generatedAt: "Dibuat pada:",
      filters: "Filter",
      filtersTitle: "Pilihan filter",
      applyFilters: "Terapkan filter",
      viewUsers: "Lihat pengguna",
      createUser: "Buat akun pengguna",
    },
  },
  user: {
    category: "Pengguna",
    tag: "Pengelolaan pengguna",
    errors: {
      not_found: {
        title: "Pengguna tidak ditemukan",
        description: "Pengguna yang diminta tidak ditemukan",
      },
      internal: {
        title: "Kesalahan internal",
        description:
          "Terjadi kesalahan internal saat memproses permintaan data pengguna",
      },
    },
    id: {
      category: "Pengguna",
      tag: "Pengelolaan pengguna",

      id: {
        roles: {
          post: {
            title: "Tambah peran pengguna",
            description: "Berikan peran kepada akun pengguna tertentu",
            container: {
              title: "Tambah peran",
              description:
                "Pilih peran yang ingin diberikan kepada pengguna ini",
            },
            id: {
              label: "ID pengguna",
              description: "ID unik pengguna yang akan menerima peran",
              placeholder: "Masukkan ID pengguna...",
            },
            role: {
              label: "Peran",
              description: "Peran yang akan diberikan kepada pengguna",
              placeholder: "Pilih peran...",
            },
            submit: {
              label: "Tambah peran",
            },
            response: {
              roleId: {
                content: "ID penetapan peran",
              },
              userId: {
                content: "ID pengguna",
              },
              assignedRole: {
                content: "Peran yang ditetapkan",
              },
            },
            errors: {
              unauthorized: {
                title: "Perlu masuk",
                description: "Masuk untuk mengelola peran pengguna",
              },
              validation: {
                title: "Validasi gagal",
                description: "Masukkan ID pengguna dan peran yang valid",
              },
              forbidden: {
                title: "Akses ditolak",
                description: "Hanya admin yang dapat mengelola peran pengguna",
              },
              notFound: {
                title: "Pengguna tidak ditemukan",
                description: "Pengguna dengan ID tersebut tidak ditemukan",
              },
              conflict: {
                title: "Peran sudah ditetapkan",
                description: "Pengguna ini sudah memiliki peran tersebut",
              },
              network: {
                title: "Gangguan jaringan",
                description: "Gagal terhubung ke server",
              },
              unsavedChanges: {
                title: "Perubahan belum disimpan",
                description: "Perubahan yang belum disimpan akan hilang",
              },
              server: {
                title: "Kesalahan server",
                description: "Gagal menambah peran karena kesalahan server",
              },
              unknown: {
                title: "Kesalahan tidak dikenal",
                description:
                  "Terjadi kesalahan tak terduga saat menambah peran",
              },
            },
            success: {
              title: "Peran ditambahkan",
              description: "Peran berhasil diberikan kepada pengguna",
            },
          },
          delete: {
            title: "Cabut peran pengguna",
            description: "Cabut peran dari akun pengguna tertentu",
            container: {
              title: "Cabut peran",
              description: "Pilih peran yang ingin dicabut dari pengguna ini",
            },
            id: {
              label: "ID pengguna",
              description: "ID unik pengguna yang perannya ingin dicabut",
              placeholder: "Masukkan ID pengguna...",
            },
            role: {
              label: "Peran",
              description: "Peran yang akan dicabut dari pengguna",
              placeholder: "Pilih peran...",
            },
            submit: {
              label: "Cabut peran",
            },
            response: {
              success: {
                content: "Peran dicabut",
              },
            },
            errors: {
              unauthorized: {
                title: "Perlu masuk",
                description: "Masuk untuk mengelola peran pengguna",
              },
              validation: {
                title: "Validasi gagal",
                description: "Masukkan ID pengguna dan peran yang valid",
              },
              forbidden: {
                title: "Akses ditolak",
                description: "Hanya admin yang dapat mengelola peran pengguna",
              },
              notFound: {
                title: "Pengguna tidak ditemukan",
                description: "Pengguna dengan ID tersebut tidak ditemukan",
              },
              conflict: {
                title: "Konflik data",
                description: "Gagal mencabut peran karena masih digunakan",
              },
              network: {
                title: "Gangguan jaringan",
                description: "Gagal terhubung ke server",
              },
              unsavedChanges: {
                title: "Perubahan belum disimpan",
                description: "Perubahan yang belum disimpan akan hilang",
              },
              server: {
                title: "Kesalahan server",
                description: "Gagal mencabut peran karena kesalahan server",
              },
              unknown: {
                title: "Kesalahan tidak dikenal",
                description:
                  "Terjadi kesalahan tak terduga saat mencabut peran",
              },
            },
            success: {
              title: "Peran dicabut",
              description: "Peran berhasil dicabut dari pengguna",
            },
          },
        },
        get: {
          title: "Ambil data pengguna",
          description: "Ambil informasi lengkap tentang pengguna tertentu",
          container: {
            title: "Detail pengguna",
            description: "Lihat detail pengguna",
          },
          id: {
            label: "ID pengguna",
            description: "ID unik pengguna",
            placeholder: "Masukkan ID pengguna...",
          },
          response: {
            userProfile: {
              title: "Profil pengguna",
              description: "Informasi lengkap profil pengguna",
              basicInfo: {
                title: "Informasi dasar",
                description: "Informasi utama pengguna",
                id: {
                  content: "ID pengguna",
                },
                email: {
                  content: "Alamat email",
                },
                privateName: {
                  content: "Nama lengkap",
                },
                publicName: {
                  content: "Nama tampilan",
                },
                firstName: {
                  content: "Nama depan",
                },
                lastName: {
                  content: "Nama belakang",
                },
                company: {
                  content: "Perusahaan",
                },
              },
              contactDetails: {
                title: "Detail kontak",
                description: "Informasi kontak pengguna",
                phone: {
                  content: "Nomor telepon",
                },
                preferredContactMethod: {
                  content: "Cara menghubungi",
                },
                website: {
                  content: "Situs web",
                },
              },
            },
            profileDetails: {
              title: "Detail profil",
              description: "Informasi tambahan pada profil",
              imageUrl: {
                content: "Foto profil",
              },
              bio: {
                content: "Bio",
              },
              jobTitle: {
                content: "Jabatan",
              },
              leadId: {
                content: "ID prospek terkait",
              },
            },
            accountStatus: {
              title: "Status akun",
              description: "Informasi status akun pengguna",
              isActive: {
                content: "Status akun",
              },
              emailVerified: {
                content: "Email terverifikasi",
              },
              stripeCustomerId: {
                content: "ID pelanggan Stripe",
              },
              userRoles: {
                content: "Peran pengguna",
              },
            },
            timestamps: {
              title: "Waktu pencatatan",
              description: "Waktu pembuatan dan pembaruan",
              createdAt: {
                content: "Waktu pembuatan",
              },
              updatedAt: {
                content: "Terakhir diperbarui",
              },
            },
            referralInfo: {
              title: "Info rujukan",
              description: "Rantai rujukan dan penghasilan",
              referredByUserId: {
                content: "Dirujuk oleh (ID pengguna)",
              },
              referredByCode: {
                content: "Kode rujukan yang dipakai",
              },
              totalReferrals: {
                content: "Pengguna yang dirujuk",
              },
              totalEarnedCents: {
                content: "Total penghasilan (sen)",
              },
            },
            leadId: {
              content: "ID prospek terkait",
            },
            email: {
              content: "Alamat email",
            },
            privateName: {
              content: "Nama lengkap",
            },
            publicName: {
              content: "Nama tampilan",
            },
            firstName: {
              content: "Nama depan",
            },
            lastName: {
              content: "Nama belakang",
            },
            company: {
              content: "Perusahaan",
            },
            phone: {
              content: "Nomor telepon",
            },
            preferredContactMethod: {
              content: "Cara menghubungi",
            },
            imageUrl: {
              content: "Foto profil",
            },
            bio: {
              content: "Bio",
            },
            website: {
              content: "Situs web",
            },
            jobTitle: {
              content: "Jabatan",
            },
            emailVerified: {
              content: "Email terverifikasi",
            },
            isActive: {
              content: "Status akun",
            },
            stripeCustomerId: {
              content: "ID pelanggan Stripe",
            },
            userRoles: {
              content: "Peran pengguna",
            },
            createdAt: {
              content: "Waktu pembuatan",
            },
            updatedAt: {
              content: "Terakhir diperbarui",
            },
          },
          errors: {
            unauthorized: {
              title: "Akses tanpa autentikasi",
              description: "Masuk untuk melihat detail pengguna",
            },
            validation: {
              title: "Validasi gagal",
              description: "ID pengguna tidak valid",
            },
            forbidden: {
              title: "Akses ditolak",
              description:
                "Anda tidak memiliki izin untuk melihat pengguna ini",
            },
            notFound: {
              title: "Pengguna tidak ditemukan",
              description: "Pengguna yang diminta tidak ditemukan",
            },
            conflict: {
              title: "Konflik data",
              description: "Gagal mengambil data pengguna karena konflik data",
            },
            network: {
              title: "Gangguan jaringan",
              description: "Gagal terhubung ke server",
            },
            unsavedChanges: {
              title: "Perubahan belum disimpan",
              description: "Perubahan yang belum disimpan akan hilang",
            },
            server: {
              title: "Kesalahan server",
              description:
                "Gagal mengambil data pengguna karena kesalahan server",
            },
            unknown: {
              title: "Kesalahan tidak dikenal",
              description:
                "Terjadi kesalahan tak terduga saat mengambil data pengguna",
            },
          },
          success: {
            title: "Data pengguna berhasil diambil",
            description: "Detail pengguna berhasil diambil",
          },
        },
        put: {
          title: "Perbarui pengguna",
          description: "Perbarui informasi dan detail profil pengguna",
          container: {
            title: "Perbarui pengguna",
            description: "Ubah informasi dan pengaturan pengguna",
          },
          id: {
            label: "ID pengguna",
            description: "ID unik pengguna yang ingin diperbarui",
            placeholder: "Masukkan ID pengguna...",
          },
          sections: {
            basicInfo: {
              title: "Informasi dasar",
              description: "Perbarui informasi dasar pengguna",
            },
            contactInfo: {
              title: "Informasi kontak",
              description: "Perbarui detail kontak",
            },
            profileDetails: {
              title: "Detail profil",
              description: "Perbarui informasi tambahan pada profil",
            },
            adminSettings: {
              title: "Pengaturan admin",
              description: "Perbarui pengaturan admin",
            },
          },
          email: {
            label: "Alamat email",
            description: "Alamat email pengguna untuk masuk dan menerima pesan",
            placeholder: "Masukkan alamat email...",
          },
          privateName: {
            label: "Nama lengkap",
            description:
              "Nama lengkap resmi pengguna (hanya bisa dilihat admin)",
          },
          publicName: {
            label: "Nama tampilan",
            description: "Nama yang ditampilkan kepada semua pengguna",
          },
          firstName: {
            label: "Nama depan",
            description: "Nama depan pengguna",
            placeholder: "Masukkan nama depan...",
          },
          lastName: {
            label: "Nama belakang",
            description: "Nama belakang pengguna",
            placeholder: "Masukkan nama belakang...",
          },
          company: {
            label: "Perusahaan",
            description: "Perusahaan atau organisasi pengguna",
            placeholder: "Masukkan nama perusahaan...",
          },
          phone: {
            label: "Nomor telepon",
            description: "Nomor telepon untuk menghubungi pengguna",
            placeholder: "Masukkan nomor telepon...",
          },
          preferredContactMethod: {
            label: "Cara menghubungi",
            description: "Cara yang dipilih pengguna untuk dihubungi",
          },
          bio: {
            label: "Bio",
            description: "Deskripsi singkat tentang pengguna",
            placeholder: "Tulis bio...",
          },
          website: {
            label: "Situs web",
            description: "Situs web pribadi pengguna atau situs perusahaannya",
            placeholder: "Masukkan URL situs web...",
          },
          jobTitle: {
            label: "Jabatan",
            description: "Jabatan atau posisi pengguna",
            placeholder: "Masukkan jabatan...",
          },
          emailVerified: {
            label: "Email terverifikasi",
            description: "Status verifikasi email pengguna",
          },
          isActive: {
            label: "Status akun",
            description: "Menunjukkan apakah akun pengguna aktif",
          },
          leadId: {
            label: "ID prospek",
            description: "ID prospek yang terkait",
            placeholder: "Masukkan ID prospek...",
          },
          isBanned: {
            label: "Diblokir",
            description:
              "Menunjukkan apakah akses pengguna ke platform diblokir",
          },
          bannedReason: {
            label: "Alasan pemblokiran",
            description: "Alasan pengguna diblokir",
          },
          response: {
            leadId: {
              content: "ID prospek terkait",
            },
            email: {
              content: "Alamat email",
            },
            privateName: {
              content: "Nama lengkap",
            },
            publicName: {
              content: "Nama tampilan",
            },
            firstName: {
              content: "Nama depan",
            },
            lastName: {
              content: "Nama belakang",
            },
            company: {
              content: "Perusahaan",
            },
            phone: {
              content: "Nomor telepon",
            },
            preferredContactMethod: {
              content: "Cara menghubungi",
            },
            imageUrl: {
              content: "Foto profil",
            },
            bio: {
              content: "Bio",
            },
            website: {
              content: "Situs web",
            },
            jobTitle: {
              content: "Jabatan",
            },
            emailVerified: {
              content: "Email terverifikasi",
            },
            isActive: {
              content: "Status akun",
            },
            stripeCustomerId: {
              content: "ID pelanggan Stripe",
            },
            userRoles: {
              content: "Peran pengguna",
            },
            createdAt: {
              content: "Waktu pembuatan",
            },
            updatedAt: {
              content: "Terakhir diperbarui",
            },
          },
          errors: {
            unauthorized: {
              title: "Akses tanpa autentikasi",
              description: "Masuk untuk memperbarui pengguna",
            },
            validation: {
              title: "Validasi gagal",
              description: "Periksa data pada formulir, lalu coba lagi",
            },
            forbidden: {
              title: "Akses ditolak",
              description:
                "Anda tidak memiliki izin untuk memperbarui pengguna ini",
            },
            notFound: {
              title: "Pengguna tidak ditemukan",
              description: "Pengguna yang ingin diperbarui tidak ditemukan",
            },
            conflict: {
              title: "Konflik pembaruan",
              description:
                "Data pengguna bertentangan dengan catatan yang sudah ada",
            },
            server: {
              title: "Kesalahan server",
              description: "Gagal memperbarui pengguna karena kesalahan server",
            },
            unknown: {
              title: "Kesalahan tidak dikenal",
              description:
                "Terjadi kesalahan tak terduga saat memperbarui pengguna",
            },
            network: {
              title: "Gangguan jaringan",
              description: "Gagal terhubung ke server",
            },
            unsavedChanges: {
              title: "Perubahan belum disimpan",
              description: "Perubahan yang belum disimpan akan hilang",
            },
          },
          success: {
            title: "Pengguna berhasil diperbarui",
            description: "Informasi pengguna berhasil diperbarui",
          },
        },
        delete: {
          title: "Hapus pengguna",
          description: "Hapus akun pengguna secara permanen",
          container: {
            title: "Hapus pengguna",
            description: "Hapus pengguna secara permanen dari sistem",
          },
          id: {
            label: "ID pengguna",
            description: "ID unik pengguna yang ingin dihapus",
            placeholder: "Masukkan ID pengguna...",
            helpText: "Peringatan: Tindakan ini tidak dapat dibatalkan",
          },
          submitButton: {
            label: "Hapus pengguna",
            loadingText: "Menghapus...",
          },
          response: {
            deletionResult: {
              title: "Hasil penghapusan",
              description: "Hasil proses penghapusan",
              success: {
                content: "Penghapusan berhasil",
              },
              message: {
                content: "Pesan penghapusan",
              },
              deletedAt: {
                content: "Waktu penghapusan",
              },
            },
            success: {
              content: "Penghapusan berhasil",
            },
            message: {
              content: "Pesan penghapusan",
            },
          },
          errors: {
            unauthorized: {
              title: "Akses tanpa autentikasi",
              description: "Masuk untuk menghapus pengguna",
            },
            validation: {
              title: "Validasi gagal",
              description: "ID pengguna yang ingin dihapus tidak valid",
            },
            forbidden: {
              title: "Akses ditolak",
              description: "Anda tidak memiliki izin untuk menghapus pengguna",
            },
            notFound: {
              title: "Pengguna tidak ditemukan",
              description: "Pengguna yang ingin dihapus tidak ditemukan",
            },
            server: {
              title: "Kesalahan server",
              description: "Gagal menghapus pengguna karena kesalahan server",
            },
            unknown: {
              title: "Kesalahan tidak dikenal",
              description:
                "Terjadi kesalahan tak terduga saat menghapus pengguna",
            },
            conflict: {
              title: "Konflik data",
              description:
                "Gagal menghapus pengguna karena datanya masih digunakan",
            },
            network: {
              title: "Gangguan jaringan",
              description: "Gagal terhubung ke server",
            },
            unsavedChanges: {
              title: "Perubahan belum disimpan",
              description: "Perubahan yang belum disimpan akan hilang",
            },
          },
          success: {
            title: "Pengguna berhasil dihapus",
            description: "Pengguna berhasil dihapus",
          },
        },
        widget: {
          userProfile: "Profil pengguna",
          active: "Aktif",
          inactive: "Nonaktif",
          leadId: "ID prospek:",
          viewLead: "Lihat prospek",
          created: "Dibuat",
          lastUpdated: "Terakhir diperbarui",
          fullProfile: "Profil lengkap",
          referrals: "Rujukan",
          subscription: "Langganan",
          creditHistory: "Riwayat kredit",
          deleteUser: "Hapus pengguna",
          userDeletedSuccessfully: "Pengguna berhasil dihapus",
          deletedAt: "Waktu penghapusan",
          confirmDeletion: "Konfirmasi penghapusan",
          confirmDeletionMessage:
            "Pengguna dan semua data terkait akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.",
          titleReferralCodes: "Lihat kode dan statistik rujukan",
          titleSubscription: "Lihat langganan",
          titleCopyUserId: "Salin ID pengguna",
        },
      },
    },
  },
  view: {
    category: "Pengguna",
    tags: {
      user: "Pengguna",
      view: "Lihat",
    },

    badge: "Detail pengguna",
    get: {
      title: "Lihat pengguna",
      description: "Lihat informasi lengkap tentang pengguna",
      userId: {
        label: "ID pengguna",
      },
    },
    errors: {
      validation: {
        title: "Permintaan tidak valid",
        description: "Periksa ID pengguna, lalu coba lagi",
      },
      network: {
        title: "Gangguan koneksi",
        description: "Gagal terhubung. Periksa koneksi internet Anda",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melihat detail pengguna",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melihat pengguna ini",
      },
      notFound: {
        title: "Pengguna tidak ditemukan",
        description: "Pengguna ini tidak ditemukan",
      },
      serverError: {
        title: "Terjadi kesalahan",
        description: "Gagal memuat detail pengguna. Coba lagi",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan tak terduga. Coba lagi",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik data",
        description: "Data pengguna sudah berubah. Muat ulang, lalu coba lagi",
      },
    },
    success: {
      title: "Data pengguna dimuat",
      description: "Detail pengguna berhasil dimuat",
    },
    empty: "Data pengguna tidak ditemukan",
    sections: {
      basicInfo: "Informasi dasar",
      chatActivity: "Aktivitas percakapan",
      credits: "Kredit",
      payments: "Pembayaran",
      newsletter: "Buletin",
      referrals: "Rujukan",
      recentActivity: "Aktivitas terbaru",
    },
    status: {
      active: "Aktif",
      banned: "Diblokir",
      inactive: "Nonaktif",
      verified: "Terverifikasi",
    },
    fields: {
      userId: "ID pengguna",
      locale: "Setelan bahasa dan wilayah",
      twoFactor: "Autentikasi dua faktor",
      enabled: "Aktif",
      disabled: "Nonaktif",
      marketing: "Pemasaran",
      optedIn: "Setuju menerima",
      optedOut: "Tidak menerima",
      created: "Dibuat",
      lastUpdated: "Terakhir diperbarui",
      banReason: "Alasan pemblokiran",
      roles: "Peran",
    },
    credits: {
      currentBalance: "Saldo saat ini",
      availableCredits: "Kredit tersedia",
      packBreakdown: "Rincian paket kredit",
      subscription: "Langganan",
      permanent: "Permanen",
      bonus: "Bonus",
      earned: "Diperoleh",
      expires: "Kedaluwarsa",
    },
    payment: {
      stripeCustomerId: "ID pelanggan Stripe",
      activeSubscription: "Langganan aktif",
      subscriptionPlan: "Paket",
      subscriptionStatus: "Status langganan",
      nextBilling: "Tagihan berikutnya",
    },
    common: {
      yes: "Ya",
      no: "Tidak",
    },
    newsletter: {
      status: "Status",
      subscribed: "Berlangganan",
      notSubscribed: "Tidak berlangganan",
      subscribedAt: "Mulai berlangganan",
      confirmedAt: "Waktu konfirmasi",
      lastEmailSent: "Pengiriman email terakhir",
    },
    referrals: {
      totalReferrals: "Jumlah rujukan",
      activeCodes: "Kode aktif",
      revenue: "Pendapatan",
      earnings: "Penghasilan",
    },
    activity: {
      lastLogin: "Terakhir masuk",
      lastThread: "Percakapan terakhir",
      lastMessage: "Pesan terakhir",
      lastPayment: "Pembayaran terakhir",
    },
    tabs: {
      overview: "Ringkasan",
      credits: "Kredit",
      referrals: "Rujukan",
      earnings: "Penghasilan",
      connections: "Koneksi",
      favorites: "Favorit",
      skills: "Skill",
    },
    modelUsage: {
      title: "Penggunaan model",
      model: "Model",
      spent: "Kredit terpakai",
      messages: "Pesan",
      noUsage: "Belum ada data penggunaan model",
    },
    connections: {
      title: "Koneksi",
      leadsTitle: "Prospek terkait",
      usersTitle: "Pengguna terkait",
      noLeads: "Tidak ada prospek terkait",
      noUsers: "Tidak ada pengguna terkait",
      leadEmail: "Email",
      leadBusiness: "Bisnis",
      leadStatus: "Status",
      ipAddress: "Alamat IP",
      device: "Perangkat",
      linkReason: "Alasan penautan",
      linkedAt: "Waktu penautan",
      userId: "ID pengguna",
      userEmail: "Email",
      userPublicName: "Nama pengguna",
      viewLead: "Lihat prospek",
      viewUser: "Lihat pengguna",
    },
    ban: {
      banUser: "Blokir pengguna",
      unbanUser: "Buka blokir pengguna",
    },
    widget: {
      actions: {
        edit: "Edit",
        delete: "Hapus",
        viewCreditHistory: "Lihat riwayat kredit",
        viewSubscription: "Lihat langganan",
        viewReferralCodes: "Lihat kode rujukan",
        viewReferralEarnings: "Lihat penghasilan dari rujukan",
        addCredits: "Tambah kredit",
        viewLead: "Lihat prospek",
        copyUserId: "Salin ID pengguna",
        copied: "Tersalin!",
      },
      sections: {
        quickActions: "Tindakan cepat",
      },
      stats: {
        totalThreads: "Jumlah percakapan",
        totalMessages: "Jumlah pesan",
        userMessages: "Pesan pengguna",
        lastActivity: "Aktivitas terakhir",
        never: "Belum pernah",
        freeCredits: "Kredit gratis",
        freePeriod: "Periode",
        totalSpent: "Total pengeluaran",
        totalPurchased: "Total pembelian",
        totalRevenue: "Total pendapatan",
        payments: "pembayaran",
        successful: "Berhasil",
        failed: "Gagal",
        totalRefunds: "Total pengembalian dana",
        lastPayment: "Pembayaran terakhir",
      },
    },
  },
};
