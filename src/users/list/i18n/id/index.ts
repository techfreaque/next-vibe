import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Pengguna",
  get: {
    title: "Cari pelanggan",
    titleShort: "Pengguna",
    description:
      "Cari menurut nama, email, atau awal ID akun. Buka akun untuk melihat tagihan, langganan, dan kredit.",
    fields: {
      hasSpentCredits: "Pernah memakai kredit",
      requiredState: {
        label: "Status wajib",
        description: "Wajibkan juga status akun ini",
      },
      accountLocale: {
        label: "Lokal akun",
        description: "Lokal akun persis, seperti en-US",
      },
      attributedRefCode: {
        label: "Kode rujukan terhubung",
        description:
          "Kode rujukan yang diperhitungkan, atau kode kunjungan pertama jika belum ada rujukan tercatat",
      },
      search: {
        label: "Cari akun",
        description: "Email, nama, atau awal ID pengguna",
        placeholder: "Cari nama, email, atau ID akun",
      },
      roles: {
        label: "Peran",
        description: "Pengguna dengan salah satu peran ini",
        placeholder: "Semua peran",
      },
      accountState: {
        label: "Status akun",
        description:
          "Aktif, nonaktif, diblokir, terverifikasi, atau belum terverifikasi",
        placeholder: "Semua status",
      },
      payer: {
        label: "Berbayar atau gratis",
        description:
          "Berbayar = minimal satu pembayaran berhasil sepanjang waktu",
        placeholder: "Berbayar atau gratis",
      },
      subscription: {
        label: "Langganan",
        description:
          "Langganan aktif sekarang, pernah berlangganan, atau tidak pernah",
        placeholder: "Semua langganan",
      },
      lastActive: {
        label: "Terakhir aktif",
        description:
          "Aktivitas = pemakaian kredit, masuk akun, atau pembayaran",
        placeholder: "Kapan saja",
      },
      signupFrom: {
        label: "Mendaftar dari",
        description: "Tanggal daftar pertama yang disertakan",
      },
      signupTo: {
        label: "Mendaftar sampai",
        description: "Tanggal daftar terakhir yang disertakan",
      },
      creditsMin: {
        label: "Kredit minimal",
        description: "Saldo dompet minimum",
      },
      creditsMax: {
        label: "Kredit maksimal",
        description: "Saldo dompet maksimum",
      },
      source: {
        label: "Sumber",
        description:
          "Kanal sentuhan pertama, sumber/media/kampanye UTM, host perujuk, atau kode rujukan",
        placeholder: "google, ref:, newsletter...",
      },
      referralActivity: {
        label: "Sebagai perujuk",
        description: "Pengguna yang membagikan tautan rujukan beserta hasilnya",
        placeholder: "Semua",
      },
      audience: {
        label: "Audiens",
        description:
          "Hanya manusia menyaring admin dan alamat uji (example.com, .invalid, fixture .test)",
        placeholder: "Semua orang",
      },
      channel: {
        label: "Kanal",
        description:
          "Kanal sentuhan pertama, cocok persis (google, youtube, direct). Pakai none untuk akun tanpa riwayat kunjungan",
        placeholder: "youtube",
      },
      channelType: {
        label: "Jenis kanal",
        description: "Cara kunjungan pertama tiba di situs",
        placeholder: "Semua jenis",
      },
      refCode: {
        label: "Kode rujukan",
        description:
          "Kode rujukan dari kunjungan pertama atau rujukan terhitung, cocok persis",
        placeholder: "FRIEND2024",
      },
      plan: {
        label: "Paket",
        description: "Langganan aktif atau uji coba pada paket ini",
        placeholder: "Semua paket",
      },
      activeFrom: {
        label: "Pemakaian kredit dari",
        description: "Memakai kredit pada atau setelah hari ini",
      },
      activeTo: {
        label: "Pemakaian kredit sampai",
        description: "Memakai kredit pada atau sebelum hari ini",
      },
      spentMin: {
        label: "Terpakai minimal",
        description:
          "Total kredit terpakai sepanjang waktu. Gabungkan dengan Belum pernah bayar untuk menemukan pemakai kredit gratis berat",
      },
      paidFrom: {
        label: "Membayar dari",
        description: "Memiliki pembayaran berhasil pada atau setelah hari ini",
      },
      paidTo: {
        label: "Membayar sampai",
        description: "Memiliki pembayaran berhasil pada atau sebelum hari ini",
      },
      sortBy: {
        label: "Urutkan menurut",
        description: "Kolom pengurutan",
      },
      sortOrder: {
        label: "Urutan",
        description: "Naik atau turun",
      },
      page: {
        label: "Halaman",
        description: "Nomor halaman, mulai dari 1",
      },
      limit: {
        label: "Per halaman",
        description: "Jumlah pengguna per halaman (maks 200)",
      },
    },
    response: {
      users: "Pengguna",
      summary: "Ringkasan",
    },
    errors: {
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk melihat pengguna",
      },
      validation: {
        title: "Filter tidak valid",
        description: "Periksa nilai filter lalu coba lagi",
      },
      forbidden: {
        title: "Khusus admin",
        description: "Anda memerlukan peran admin untuk melihat pengguna",
      },
      server: {
        title: "Gagal memuat pengguna",
        description: "Server gagal memuat daftar pengguna",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan saat memuat pengguna",
      },
      conflict: {
        title: "Konflik",
        description: "Permintaan berbenturan dengan data saat ini",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      notFound: {
        title: "Tidak ada pengguna",
        description: "Tidak ada pengguna yang cocok dengan filter ini",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Anda memiliki perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Pengguna dimuat",
      description: "Daftar pengguna berhasil dimuat",
    },
  },
  enums: {
    audience: {
      all: "Semua orang",
      humans: "Hanya manusia",
    },
    channelType: {
      campaign: "Kampanye",
      referral: "Rujukan",
      organic: "Organik",
      aiAssistant: "Asisten AI",
      direct: "Langsung",
    },
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
    sortOrder: {
      asc: "Naik",
      desc: "Turun",
    },
    role: {
      admin: "Admin",
      customer: "Pelanggan",
      partnerAdmin: "Admin mitra",
      partnerEmployee: "Staf mitra",
      public: "Publik",
    },
    subscription: {
      any: "Semua",
      hasActive: "Aktif sekarang",
      hadAny: "Pernah berlangganan",
      never: "Belum pernah berlangganan",
    },
    referrer: {
      any: "Semua",
      hasCode: "Punya tautan rujukan",
      hasClicks: "Tautan mendapat klik",
      hasSignups: "Tautan membawa pendaftaran",
      hasSubscribers: "Tautan membawa pelanggan berbayar",
    },
    sortField: {
      createdAt: "Tanggal daftar",
      lastActive: "Terakhir aktif",
      credits: "Saldo kredit",
      totalPaid: "Total dibayar",
      creditsSpent: "Kredit terpakai",
      email: "Email",
      name: "Nama",
    },
    accountState: {
      active: "Aktif",
      inactive: "Nonaktif",
      banned: "Diblokir",
      verified: "Email terverifikasi",
      unverified: "Email belum terverifikasi",
    },
    payer: {
      any: "Berbayar atau gratis",
      paid: "Berbayar",
      free: "Belum pernah bayar",
    },
    lastActive: {
      any: "Kapan saja",
      day: "24 jam terakhir",
      week: "7 hari terakhir",
      month: "30 hari terakhir",
      dormant: "Tidak aktif 30+ hari",
      never: "Belum pernah aktif",
    },
  },
  widget: {
    directoryHint: "Cari menurut nama atau email untuk membuka akun pelanggan.",
    rankingHint:
      "Diurutkan berdasarkan total pembayaran berhasil sepanjang umur tiap akun. Nominal adalah perkiraan dalam USD.",
    planStatus: "Paket",
    accountActive: "Aktif",
    accountInactive: "Nonaktif",
    none: "Tidak ada",
    creditAmount: "{{count}} kredit",
    spent30d: "{{count}} dalam 30h",
    notTracked: "tidak terlacak",
    oneOff: "Kredit saja",
    refCode: "ref:{{code}}",
    chips: {
      paid: "Membayar",
      signedUp: "Mendaftar",
      spentCredits: "Memakai kredit",
      remove: "Hapus filter {{label}}",
    },
    creditsAny: "Semua",
    titleWithCount: "Pengguna ({{count}})",
    loading: "Memuat pengguna...",
    never: "Belum pernah",
    referredBy: "melalui {{email}}",
    actions: {
      open: "Buka",
      select: "Pilih",
      openUser: "Buka akun {{email}}",
      selectUser: "Pilih {{email}}",
      stats: "Laporan pendaftaran",
      refresh: "Muat ulang",
      newUser: "Pengguna baru",
      clearFilters: "Hapus filter",
      moreFilters: "Filter",
    },
    kpi: {
      activeSpentHint: "{{credits}} kredit terpakai dalam 30 hari",
      matchingHint:
        "Pendaftaran per minggu, 12 minggu penuh terakhir. Minggu lalu: {{last}}, minggu ini sejauh ini: {{count}}",
      verified: "Email terverifikasi",
      verifiedHint: "Terverifikasi: {{count}}",
      active: "Aktif 30h",
      matching: "Pengguna cocok",
      paying: "Berbayar",
      payingShare: "{{percent}}% dari yang cocok",
      revenue: "Pendapatan total",
      revenueHint: "Pembayaran berhasil, USD",
      credits: "Kredit tersimpan",
      creditsHint: "Total saldo dompet",
    },
    quick: {
      freeBurn: "Pemakai gratis {{min}}+ ({{count}})",
      banned: "Diblokir ({{count}})",
      humans: "Hanya manusia",
      paying: "Berbayar ({{count}})",
      free: "Belum pernah bayar",
      activeWeek: "Aktif 7h",
      dormant: "Pasif 30h+",
      never: "Belum pernah aktif",
    },
    columns: {
      flags: "Penanda",
      user: "Pengguna",
      joined: "Bergabung",
      lastActive: "Terakhir aktif",
      credits: "Saldo",
      spent: "Terpakai (total)",
      paid: "Dibayar",
      subscription: "Paket",
      source: "Sumber",
      id: "ID",
    },
    compact: {
      joined: "bergabung {{date}}",
      active: "aktif {{when}}",
      neverActive: "belum pernah aktif",
      paid: "bayar {{amount}}",
      free: "belum pernah bayar",
      spent: "{{count}} kredit terpakai",
    },
    flags: {
      freeBurn: "Pemakai gratis",
      admin: "admin",
      banned: "Diblokir",
      verified: "Terverifikasi",
      unverified: "Belum terverifikasi",
    },
    empty: {
      none: "Belum ada pengguna",
      filtered: "Tidak ada pengguna yang cocok dengan filter ini",
      filteredHint:
        "Periksa nama atau email, atau hapus filter untuk mencari akun lainnya.",
    },
    pagination: {
      previous: "Halaman sebelumnya",
      next: "Halaman berikutnya",
      showing: "{{start}}-{{end}} dari {{total}}",
    },
    text: {
      subheader:
        "{{verified}} terverifikasi | {{active}} aktif 30h | {{banned}} diblokir | daftar/minggu (12m): {{weekly}}",
      header:
        "{{total}} pengguna | {{paying}} berbayar | {{paid}} pendapatan total",
      pageHint: "Halaman {{page}}/{{pages}}. Berikutnya: --page={{next}}",
      detailHint: "Detail: vibe users-view --userId=<ID>",
    },
    planFree: "Gratis",
  },
};
