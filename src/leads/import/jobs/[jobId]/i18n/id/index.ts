import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Impor data",
  tags: {
    leads: "Prospek",
    management: "Pengelolaan",
  },

  get: {
    title: "Ambil detail tugas impor",
    titleShort: "Tugas impor",
    description: "Ambil detail tugas impor tertentu",
    actions: {
      retry: "Coba lagi",
      stop: "Hentikan",
      viewLeads: "Lihat calon pelanggan",
    },
    jobId: {
      label: "ID tugas",
      description: "ID unik tugas impor",
    },
    form: {
      title: "Status tugas impor",
      description: "Status dan progres tugas impor saat ini",
    },
    response: {
      title: "Informasi tugas",
      description: "Detail tugas impor saat ini",
      info: {
        title: "Informasi tugas",
        description: "Detail dasar tugas",
      },
      id: {
        content: "ID tugas",
      },
      fileName: {
        content: "Nama file",
      },
      status: {
        content: "Status tugas",
      },
      progress: {
        title: "Progres impor",
        description: "Progres dan statistik impor saat ini",
      },
      totalRows: {
        content: "Total baris",
      },
      processedRows: {
        content: "Baris yang diproses",
      },
      successfulImports: {
        content: "Berhasil diimpor",
      },
      failedImports: {
        content: "Gagal diimpor",
      },
      duplicateEmails: {
        content: "Alamat email duplikat",
      },
      configuration: {
        title: "Konfigurasi tugas",
        description: "Pengaturan tugas saat ini",
      },
      currentBatchStart: {
        content: "Baris awal batch saat ini",
      },
      batchSize: {
        content: "Ukuran batch",
      },
      retryCount: {
        content: "Jumlah percobaan ulang",
      },
      maxRetries: {
        content: "Maksimal percobaan ulang",
      },
      error: {
        content: "Pesan kesalahan",
      },
      timestamps: {
        title: "Riwayat waktu tugas",
        description: "Waktu setiap tahap tugas",
      },
      createdAt: {
        content: "Waktu dibuat",
      },
      updatedAt: {
        content: "Terakhir diperbarui",
      },
      startedAt: {
        content: "Waktu mulai",
      },
      completedAt: {
        content: "Waktu selesai",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID tugas tidak valid",
      },
      unauthorized: {
        title: "Tidak memiliki izin",
        description: "Masuk untuk melihat tugas",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk melihat tugas ini",
      },
      notFound: {
        title: "Tugas tidak ditemukan",
        description: "Tugas impor dengan ID tersebut tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengambil detail tugas",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan Anda belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengambil detail tugas",
      },
    },
    success: {
      title: "Berhasil",
      description: "Detail tugas impor berhasil diambil",
    },
  },
  patch: {
    title: "Perbarui tugas impor",
    titleShort: "Edit tugas impor",
    description: "Perbarui pengaturan tugas impor",
    jobId: {
      label: "ID tugas",
      description: "ID unik tugas impor",
    },
    form: {
      title: "Perbarui pengaturan tugas",
      description: "Ubah konfigurasi tugas impor",
    },
    settings: {
      title: "Pengaturan tugas",
      description: "Pengaturan untuk menjalankan tugas impor",
    },
    batchSize: {
      label: "Ukuran batch",
      description: "Jumlah baris yang diproses per batch",
      placeholder: "100",
    },
    maxRetries: {
      label: "Maksimal percobaan ulang",
      description: "Jumlah percobaan ulang maksimal untuk baris yang gagal",
      placeholder: "3",
    },
    response: {
      title: "Informasi tugas terbaru",
      description: "Detail tugas impor setelah diperbarui",
      info: {
        title: "Informasi tugas",
        description: "Detail dasar tugas",
      },
      id: {
        content: "ID tugas",
      },
      fileName: {
        content: "Nama file",
      },
      status: {
        content: "Status tugas",
      },
      progress: {
        title: "Progres impor",
        description: "Progres dan statistik impor saat ini",
      },
      totalRows: {
        content: "Total baris",
      },
      processedRows: {
        content: "Baris yang diproses",
      },
      successfulImports: {
        content: "Berhasil diimpor",
      },
      failedImports: {
        content: "Gagal diimpor",
      },
      duplicateEmails: {
        content: "Alamat email duplikat",
      },
      configuration: {
        title: "Konfigurasi tugas",
        description: "Pengaturan tugas saat ini",
      },
      currentBatchStart: {
        content: "Baris awal batch saat ini",
      },
      batchSize: {
        content: "Ukuran batch",
      },
      retryCount: {
        content: "Jumlah percobaan ulang",
      },
      maxRetries: {
        content: "Maksimal percobaan ulang",
      },
      error: {
        content: "Pesan kesalahan",
      },
      timestamps: {
        title: "Riwayat waktu tugas",
        description: "Waktu setiap tahap tugas",
      },
      createdAt: {
        content: "Waktu dibuat",
      },
      updatedAt: {
        content: "Terakhir diperbarui",
      },
      startedAt: {
        content: "Waktu mulai",
      },
      completedAt: {
        content: "Waktu selesai",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Tidak memiliki izin",
        description: "Masuk untuk memperbarui tugas",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk memperbarui tugas ini",
      },
      notFound: {
        title: "Tugas tidak ditemukan",
        description: "Tugas impor dengan ID tersebut tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memperbarui tugas",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan Anda belum disimpan",
      },
      conflict: {
        title: "Konflik pembaruan",
        description: "Pengguna lain telah mengubah tugas ini",
      },
    },
    success: {
      title: "Berhasil",
      description: "Tugas impor berhasil diperbarui",
    },
  },
  delete: {
    title: "Hapus tugas impor",
    titleShort: "Hapus tugas impor",
    description: "Hapus tugas impor tertentu",
    jobId: {
      label: "ID tugas",
      description: "ID unik tugas impor yang akan dihapus",
    },
    form: {
      title: "Hapus tugas impor",
      description: "Konfirmasi penghapusan tugas impor",
    },
    response: {
      title: "Hasil penghapusan",
      description: "Hasil dari proses penghapusan",
      success: {
        content: "Status keberhasilan",
      },
      message: {
        content: "Pesan penghapusan",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID tugas tidak valid",
      },
      unauthorized: {
        title: "Tidak memiliki izin",
        description: "Masuk untuk menghapus tugas",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk menghapus tugas ini",
      },
      notFound: {
        title: "Tugas tidak ditemukan",
        description: "Tugas impor dengan ID tersebut tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menghapus tugas",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan Anda belum disimpan",
      },
      conflict: {
        title: "Konflik penghapusan",
        description: "Tugas yang sedang diproses tidak bisa dihapus",
      },
    },
    success: {
      title: "Berhasil",
      description: "Tugas impor berhasil dihapus",
    },
  },
  retry: {
    category: "Impor data",
    tags: {
      leads: "Calon pelanggan",
      management: "Pengelolaan",
    },

    post: {
      title: "Jalankan ulang tugas impor",
      description: "Coba lagi tugas impor yang sebelumnya gagal",
      jobId: {
        label: "ID tugas",
        description: "ID unik tugas impor yang akan dijalankan ulang",
      },
      form: {
        title: "Jalankan ulang tugas impor",
        description: "Jalankan ulang tugas impor yang gagal",
      },
      response: {
        title: "Hasil percobaan ulang",
        description: "Hasil setelah tugas dicoba ulang",
        success: {
          content: "Status keberhasilan",
        },
        message: {
          content: "Pesan percobaan ulang",
        },
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "ID tugas tidak valid",
        },
        unauthorized: {
          title: "Tidak memiliki izin",
          description: "Masuk untuk menjalankan ulang tugas",
        },
        forbidden: {
          title: "Akses ditolak",
          description:
            "Anda tidak punya izin untuk menjalankan ulang tugas ini",
        },
        notFound: {
          title: "Tugas tidak ditemukan",
          description: "Tugas impor dengan ID tersebut tidak ditemukan",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal menjalankan ulang tugas",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Tidak dapat terhubung ke server",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Perubahan Anda belum disimpan",
        },
        conflict: {
          title: "Konflik percobaan ulang",
          description: "Tugas yang sedang diproses belum bisa dijalankan ulang",
        },
      },
      success: {
        title: "Berhasil",
        description: "Tugas impor berhasil dijalankan ulang",
      },
    },
    widget: {
      title: "Jalankan ulang tugas impor",
      successMessage: "Percobaan ulang tugas sudah dimulai",
    },
  },
  stop: {
    category: "Impor data",
    tags: {
      leads: "Calon pelanggan",
      management: "Pengelolaan",
    },

    post: {
      title: "Hentikan tugas impor",
      description: "Hentikan tugas impor yang sedang berjalan",
      jobId: {
        label: "ID tugas",
        description: "ID unik tugas impor yang akan dihentikan",
      },
      form: {
        title: "Hentikan tugas impor",
        description: "Hentikan tugas impor yang tengah berjalan",
      },
      response: {
        title: "Hasil penghentian",
        description: "Hasil dari proses penghentian",
        success: {
          content: "Status keberhasilan",
        },
        message: {
          content: "Pesan penghentian",
        },
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "ID tugas tidak valid",
        },
        unauthorized: {
          title: "Tidak memiliki izin",
          description: "Masuk untuk menghentikan tugas",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya izin untuk menghentikan tugas ini",
        },
        notFound: {
          title: "Tugas tidak ditemukan",
          description: "Tugas impor dengan ID tersebut tidak ditemukan",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal menghentikan tugas",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Tidak dapat terhubung ke server",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Perubahan Anda belum disimpan",
        },
        conflict: {
          title: "Konflik penghentian",
          description: "Hanya tugas yang sedang diproses yang bisa dihentikan",
        },
      },
      success: {
        title: "Berhasil",
        description: "Tugas impor berhasil dihentikan",
      },
    },
    widget: {
      title: "Hentikan tugas impor",
      successMessage: "Tugas berhasil dihentikan",
    },
  },
  widget: {
    status: {
      title: "Status tugas impor",
      jobId: "ID tugas",
      loadingJobStatus: "Memuat status tugas…",
      totalRows: "Total baris",
      processed: "Diproses",
      imported: "Diimpor",
      failed: "Gagal",
      duplicates: "Duplikat",
      progress: "Progres",
      configurationTitle: "Konfigurasi",
      batchSize: "Ukuran batch",
      batchStart: "Baris awal batch",
      retries: "Percobaan ulang",
      timestampsTitle: "Riwayat waktu",
      created: "Dibuat",
      started: "Dimulai",
      completed: "Selesai",
      jobStatus: {
        enums: {
          csvImportJobStatus: {
            pending: "Menunggu",
            processing: "Sedang diproses",
            completed: "Selesai",
            failed: "Gagal",
          },
        },
      },
    },
    retry: {
      title: "Jalankan ulang tugas impor",
      loadingRetrying: "Menjalankan ulang tugas…",
      successMessage: "Tugas berhasil dijalankan ulang",
      failureMessage: "Gagal menjalankan ulang",
      viewJobStatus: "Lihat status tugas",
      viewLeads: "Lihat calon pelanggan",
    },
    stop: {
      title: "Hentikan tugas impor",
      loadingStopping: "Menghentikan tugas…",
      successMessage: "Tugas berhasil dihentikan",
      failureMessage: "Gagal menghentikan tugas",
      viewLeads: "Lihat calon pelanggan",
      startNewImport: "Mulai impor baru",
    },
  },
};
