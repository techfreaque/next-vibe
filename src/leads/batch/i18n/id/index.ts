import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Prospek",
  tags: {
    leads: "Prospek",
    batch: "Massal",
  },

  patch: {
    title: "Pembaruan massal",
    titleShort: "Perbarui massal",
    description: "Perbarui prospek secara massal sesuai kriteria filter",
    form: {
      title: "Konfigurasi pembaruan massal",
      description: "Atur parameter pembaruan massal",
    },
    search: {
      label: "Cari",
      description: "Cari prospek menurut email atau nama bisnis",
      placeholder: "Masukkan email atau nama bisnis",
    },
    status: {
      label: "Filter status",
      description: "Filter prospek menurut status saat ini",
    },
    currentCampaignStage: {
      label: "Filter tahap kampanye",
      description: "Filter prospek menurut tahap kampanye saat ini",
    },
    source: {
      label: "Filter sumber",
      description: "Filter prospek menurut sumber",
    },
    scope: {
      label: "Cakupan operasi",
      description: "Tentukan cakupan operasi massal",
    },
    dryRun: {
      label: "Simulasi",
      description: "Tinjau perubahan tanpa menerapkannya",
    },
    maxRecords: {
      label: "Batas data",
      description: "Jumlah maksimum data yang diproses",
    },
    updates: {
      title: "Kolom pembaruan",
      description: "Pilih kolom yang ingin diperbarui",
      status: {
        label: "Status baru",
        description: "Ubah status prospek ke nilai ini",
      },
      currentCampaignStage: {
        label: "Tahap kampanye baru",
        description: "Ubah tahap kampanye ke nilai ini",
      },
      source: {
        label: "Sumber baru",
        description: "Ubah sumber prospek ke nilai ini",
      },
      notes: {
        label: "Catatan",
        description: "Tambahkan atau perbarui catatan prospek",
      },
    },
    response: {
      title: "Hasil pembaruan",
      description: "Data hasil pembaruan massal",
      success: "Berhasil",
      totalMatched: "Total cocok",
      totalProcessed: "Total diproses",
      totalUpdated: "Total diperbarui",
      preview: "Pratinjau",
      errors: "Kesalahan",
    },
    errors: {
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan untuk operasi massal",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan untuk pembaruan massal tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan server internal saat pembaruan massal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tidak terduga saat pembaruan massal",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi gangguan jaringan saat pembaruan massal",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk operasi massal",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Data untuk pembaruan massal tidak ditemukan",
      },
      conflict: {
        title: "Konflik data",
        description: "Terjadi konflik data saat pembaruan massal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan pada pembaruan massal",
      },
    },
    success: {
      title: "Pembaruan berhasil",
      description: "Operasi pembaruan massal selesai",
    },
  },
  delete: {
    title: "Hapus massal",
    titleShort: "Hapus massal",
    description: "Hapus prospek secara massal sesuai kriteria filter",
    form: {
      title: "Konfigurasi hapus massal",
      description: "Atur parameter penghapusan massal",
    },
    search: {
      label: "Cari",
      description: "Cari prospek menurut email atau nama bisnis",
    },
    status: {
      label: "Filter status",
      description: "Filter prospek menurut status saat ini",
    },
    confirmDelete: {
      label: "Konfirmasi hapus",
      description: "Konfirmasikan bahwa Anda ingin menghapus prospek terpilih",
    },
    dryRun: {
      label: "Simulasi",
      description: "Tinjau penghapusan tanpa benar-benar menghapus data",
    },
    maxRecords: {
      label: "Batas data",
      description: "Jumlah maksimum data yang dihapus",
    },
    response: {
      title: "Hasil penghapusan",
      description: "Data hasil penghapusan massal",
      success: "Berhasil",
      totalMatched: "Total cocok",
      totalProcessed: "Total diproses",
      totalDeleted: "Total dihapus",
      preview: "Pratinjau",
      errors: "Kesalahan",
    },
    errors: {
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan untuk penghapusan massal",
      },
      validation: {
        title: "Kesalahan validasi",
        description:
          "Parameter permintaan untuk penghapusan massal tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan server internal saat penghapusan massal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tidak terduga saat penghapusan massal",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi gangguan jaringan saat penghapusan massal",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk penghapusan massal",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Data untuk penghapusan massal tidak ditemukan",
      },
      conflict: {
        title: "Konflik data",
        description: "Terjadi konflik data saat penghapusan massal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description:
          "Ada perubahan yang belum disimpan pada penghapusan massal",
      },
    },
    success: {
      title: "Penghapusan berhasil",
      description: "Operasi penghapusan massal selesai",
    },
  },
  widget: {
    update: {
      headerTitle: "Pembaruan massal prospek",
      emptyStateTitle: "Pembaruan massal prospek",
      emptyStateDescription:
        "Perbarui kolom pada banyak prospek sekaligus sesuai filter. Gunakan",
      emptyStateDescriptionStrong: "Simulasi",
      emptyStateDescriptionSuffix:
        "untuk memeriksa prospek yang terdampak sebelum perubahan diterapkan.",
      emptyStateTip1:
        "Atur filter lalu klik Kirim untuk menjalankan pratinjau simulasi dulu",
      emptyStateTip2: "Hapus centang Simulasi untuk menerapkan perubahan nyata",
      highVolumeTitle: "Batch besar: {{count}} prospek cocok",
      highVolumeDescription:
        "Operasi ini akan mengubah banyak data sekaligus. Periksa pratinjau dengan teliti sebelum menonaktifkan Simulasi dan menjalankan perubahan nyata.",
      partialBatchTitle: "Sebagian batch diproses",
      partialBatchDescription:
        "{{processed}} dari {{matched}} prospek yang cocok telah diproses. Naikkan Batas data atau jalankan lagi untuk memproses sisanya.",
      successTitle: "Operasi massal selesai",
      failureTitle: "Operasi massal gagal",
      statMatched: "Cocok",
      statProcessed: "Diproses",
      statUpdated: "Diperbarui",
      btnRunAgain: "Jalankan lagi",
      btnViewAllAffected: "Lihat semua prospek terdampak",
      btnViewInList: "Lihat di daftar",
      dryRunPreviewTitle:
        "Pratinjau simulasi ({{count}} prospek akan terdampak)",
      leadFallback: "Prospek {{number}}",
      errorsTitle: "{{count}} kesalahan",
      errorRow: "Prospek {{leadId}}: {{error}}",
      sectionFilter: "Kriteria filter",
      sectionUpdates: "Kolom pembaruan",
      sectionSettings: "Pengaturan operasi",
      activeFiltersLabel: "Filter aktif dari daftar (terisi otomatis)",
      filterSearch: "Cari",
      submitButton: "Terapkan pembaruan",
      submitButtonLoading: "Menerapkan...",
    },
    delete: {
      headerTitle: "Hapus massal prospek",
      warningTitle: "Peringatan: {{count}} prospek akan dihapus permanen",
      warningTitlePlural: "Peringatan: {{count}} prospek akan dihapus permanen",
      warningDescription:
        "Tindakan ini tidak dapat dibatalkan. Semua data untuk prospek yang cocok akan dihapus permanen. Nonaktifkan Simulasi dan konfirmasi untuk melanjutkan.",
      successTitle: "Penghapusan selesai",
      failureTitle: "Penghapusan gagal",
      statMatched: "Cocok",
      statDeleted: "Dihapus",
      btnRunAgain: "Jalankan lagi",
      btnViewRemainingLeads: "Lihat prospek tersisa",
      previewTitle: "{{count}} prospek akan dihapus permanen",
      leadFallback: "Prospek {{number}}",
      errorRow: "Prospek {{leadId}}: {{error}}",
      sectionFilter: "Kriteria filter",
      sectionSettings: "Pengaturan hapus",
      activeFiltersLabel: "Filter aktif dari daftar (terisi otomatis)",
      filterSearch: "Cari",
      submitButton: "Hapus prospek",
      submitButtonLoading: "Menghapus...",
    },
  },
  enums: {
    batchOperationScope: {
      currentPage: "Halaman ini",
      allPages: "Semua halaman",
    },
    leadStatus: {
      new: "Baru",
      pending: "Menunggu",
      campaignRunning: "Kampanye berjalan",
      websiteUser: "Pengguna situs",
      newsletterSubscriber: "Pelanggan buletin",
      inContact: "Sedang dihubungi",
      signedUp: "Sudah mendaftar",
      subscriptionConfirmed: "Langganan terkonfirmasi",
      unsubscribed: "Berhenti berlangganan",
      bounced: "Mental",
      invalid: "Tidak valid",
    },
    emailCampaignStage: {
      notStarted: "Belum dimulai",
      initial: "Kontak awal",
      followup1: "Tindak lanjut 1",
      followup2: "Tindak lanjut 2",
      followup3: "Tindak lanjut 3",
      nurture: "Pembinaan",
      reactivation: "Aktivasi ulang",
    },
    leadSource: {
      website: "Situs web",
      socialMedia: "Media sosial",
      emailCampaign: "Kampanye email",
      referral: "Rujukan",
      csvImport: "Impor CSV",
    },
  },
  email: {
    admin: {
      batchUpdate: {
        title: "Pembaruan massal selesai",
        subject: "Hasil pembaruan massal",
        preview: "{{totalProcessed}} prospek telah diproses",
        message:
          "Operasi pembaruan massal selesai dengan {{totalProcessed}} prospek diproses.",
        operationSummary: "Ringkasan operasi",
        totalMatched: "Total cocok",
        totalProcessed: "Total diproses",
        totalUpdated: "Total diperbarui",
        errors: "Kesalahan",
        dryRunNote: "Ini hanya simulasi. Tidak ada perubahan yang diterapkan.",
        viewLeads: "Lihat prospek diperbarui",
        error: {
          noData: "Data pembaruan massal tidak tersedia",
        },
      },
      batchDelete: {
        title: "Penghapusan massal selesai",
        subject: "Hasil penghapusan massal",
        preview: "{{totalProcessed}} prospek diproses untuk dihapus",
        message:
          "Operasi penghapusan massal selesai dengan {{totalProcessed}} prospek diproses.",
        operationSummary: "Ringkasan operasi",
        totalMatched: "Total cocok",
        totalProcessed: "Total diproses",
        totalDeleted: "Total dihapus",
        errors: "Kesalahan",
        dryRunNote:
          "Ini hanya simulasi. Tidak ada data yang benar-benar dihapus.",
        viewLeads: "Lihat prospek",
        error: {
          noData: "Data penghapusan massal tidak tersedia",
        },
      },
    },
    error: {
      general: {
        internal_server_error: "Terjadi kesalahan server internal",
      },
    },
  },
};
