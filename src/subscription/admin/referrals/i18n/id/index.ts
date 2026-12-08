import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  acquisition: {
    title: "Akuisisi prospek",
    fields: { currency: "Mata uang pendapatan" },
  },
  get: {
    title: "Dasbor rujukan",
    titleShort: "Aktivitas rujukan",
    description: "Kode rujukan, komisi, dan pencairan",
    form: {
      title: "Pengelolaan rujukan",
      description: "Kelola program rujukan",
    },
    searchFilters: {
      title: "Pencarian dan filter",
      description: "Saring data rujukan",
    },
    search: {
      label: "Cari",
      description: "Cari berdasarkan email pengguna",
      placeholder: "Cari rujukan...",
    },
    payoutStatus: {
      label: "Status pencairan",
      description: "Saring berdasarkan status permintaan pencairan",
      placeholder: "Semua status",
    },
    dateFrom: {
      label: "Dari",
      description: "Saring mulai tanggal ini",
    },
    dateTo: {
      label: "Kepada",
      description: "Saring hingga tanggal ini",
    },
    sortingOptions: {
      title: "Pengurutan",
      description: "Atur urutan hasil",
    },
    sortBy: {
      label: "Urutkan berdasarkan",
      description: "Kolom pengurutan",
      placeholder: "Pilih kolom pengurutan...",
    },
    sortOrder: {
      label: "Urutan",
      description: "Arah pengurutan",
      placeholder: "Pilih urutan...",
    },
    response: {
      title: "Rujukan",
      description: "Data program rujukan",
      summary: {
        title: "Ringkasan",
        description: "Ringkasan statistik rujukan",
        totalCodes: { label: "Jumlah kode" },
        totalSignups: { label: "Jumlah pendaftaran" },
        totalEarned: { label: "Total komisi" },
        totalPaidOut: { label: "Total dicairkan" },
        pendingPayouts: { label: "Pencairan tertunda" },
      },
      codes: {
        code: "Kode",
        ownerEmail: "Pemilik",
        ownerName: "Nama",
        currentUses: "Pemakaian kode",
        totalSignups: "Pendaftaran",
        totalEarned: "Komisi",
        isActive: "Aktif",
        createdAt: "Dibuat",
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
        createdAt: "Diminta pada",
        processedAt: "Diproses pada",
      },
      totalCount: "Total",
      pageCount: "Total halaman",
    },
    page: { label: "Halaman" },
    limit: { label: "Per halaman" },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Masuk dulu",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses admin diperlukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat data rujukan",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Kesalahan tidak terduga",
      },
      conflict: { title: "Konflik", description: "Konflik data" },
      network: {
        title: "Gangguan jaringan",
        description: "Gagal terhubung",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Data rujukan tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan belum disimpan",
      },
    },
    success: { title: "Berhasil", description: "Data rujukan dimuat" },
  },
  post: {
    title: "Tindakan pencairan",
    titleShort: "Tindakan pencairan",
    description: "Setujui, tolak, atau selesaikan permintaan pencairan",
    form: {
      title: "Tindakan pencairan",
      description: "Proses permintaan pencairan",
    },
    requestId: {
      label: "ID permintaan",
      description: "Permintaan pencairan yang akan diproses",
      placeholder: "Masukkan ID permintaan...",
    },
    action: {
      label: "Tindakan",
      description: "Tindakan yang akan dilakukan",
      placeholder: "Pilih tindakan...",
    },
    adminNotes: {
      label: "Catatan admin",
      description: "Catatan opsional",
      placeholder: "Tambahkan catatan...",
    },
    rejectionReason: {
      label: "Alasan penolakan",
      description: "Wajib diisi jika permintaan ditolak",
      placeholder: "Masukkan alasan...",
    },
    response: {
      title: "Hasil",
      description: "Hasil tindakan",
      success: "Berhasil",
      message: "Pesan",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Masuk dulu",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses admin diperlukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memproses pencairan",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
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
        title: "Perubahan belum disimpan",
        description: "Perubahan belum disimpan",
      },
    },
    success: { title: "Berhasil", description: "Pencairan diproses" },
  },
  widget: {
    noReferrals: "Tidak ada kode rujukan.",
    noPayouts: "Belum ada permintaan pencairan.",
    approve: "Setujui",
    reject: "Tolak",
    complete: "Selesaikan",
    sectionCodes: "Kode rujukan",
    sectionPayouts: "Permintaan pencairan",
    refresh: "Muat ulang",
    previousPage: "Halaman sebelumnya",
    nextPage: "Halaman berikutnya",
    codeActive: "Aktif",
    codeInactive: "Nonaktif",
    clicks: "klik",
    signups: "pendaftaran",
    earned: "komisi",
    confirm: {
      title: "Konfirmasi tindakan pencairan",
      description:
        "Lanjutkan tindakan pencairan ini? Tindakan ini tidak dapat dibatalkan.",
      cancel: "Batal",
      proceed: "Lanjutkan",
    },
  },
  enums: {
    currency: { eur: "EUR", usd: "USD", pln: "PLN" },
    payoutStatusFilter: {
      all: "Semua",
      pending: "Menunggu",
      approved: "Disetujui",
      rejected: "Ditolak",
      processing: "Pemrosesan",
      completed: "Selesai",
      failed: "Gagal",
    },
    referralSortField: {
      createdAt: "Dibuat pada",
      earnings: "Total komisi",
      signups: "Pendaftaran",
    },
    sortOrder: {
      asc: "Menaik",
      desc: "Menurun",
    },
    payoutAction: {
      approve: "Setujui",
      reject: "Tolak",
      complete: "Selesaikan",
    },
  },
};
