import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    import: "Impor",
    leads: "Prospek",
    csv: "CSV",
  },

  category: "Impor data",
  post: {
    title: "Impor prospek",
    titleShort: "Impor prospek",
    description: "Impor prospek dari file CSV",
    form: {
      title: "Pengaturan impor",
      description: "Atur cara data prospek diimpor",
    },
    file: {
      label: "File CSV",
      description: "Isi file CSV dalam format base64",
      placeholder: "Tempel isi CSV dalam format base64",
      helpText: "Unggah file CSV berisi data prospek",
    },
    fileName: {
      label: "Nama file",
      description: "Nama file CSV",
      placeholder: "leads.csv",
      helpText: "Gunakan nama file yang menjelaskan isinya",
    },
    skipDuplicates: {
      label: "Lewati duplikat",
      description: "Lewati prospek dengan alamat email duplikat",
      helpText:
        "Jika aktif, alamat email yang sudah ada akan dilewati secara otomatis",
    },
    updateExisting: {
      label: "Perbarui prospek yang sudah ada",
      description: "Perbarui data prospek yang sudah ada",
      helpText: "Jika aktif, prospek yang sudah ada akan diperbarui",
    },
    defaultCountry: {
      label: "Negara bawaan",
      description: "Negara untuk prospek yang kolom negaranya kosong",
      helpText: "Pilih kode negara bawaan",
    },
    defaultLanguage: {
      label: "Bahasa bawaan",
      description: "Bahasa untuk prospek yang kolom bahasanya kosong",
      helpText: "Pilih kode bahasa bawaan",
    },
    defaultStatus: {
      label: "Status bawaan",
      description: "Status awal prospek yang diimpor",
      helpText: "Pilih status awal prospek baru",
    },
    defaultCampaignStage: {
      label: "Tahap kampanye bawaan",
      description: "Tahap kampanye email awal untuk prospek yang diimpor",
      helpText: "Pilih tahap awal kampanye",
    },
    defaultSource: {
      label: "Sumber bawaan",
      description: "Sumber yang dicatat untuk prospek yang diimpor",
      helpText: "Pilih sumber prospek untuk pelacakan",
    },
    useChunkedProcessing: {
      label: "Proses per batch",
      description:
        "Bagi impor besar menjadi beberapa batch yang diproses di latar belakang",
      helpText: "Aktifkan untuk file dengan lebih dari 1.000 baris",
    },
    batchSize: {
      label: "Ukuran batch",
      description: "Jumlah baris yang diproses per batch",
      helpText: "Disarankan 2.000 baris per batch",
    },
    response: {
      batchId: "ID batch",
      totalRows: "Total baris",
      successfulImports: "Impor berhasil",
      failedImports: "Impor gagal",
      duplicateEmails: "Alamat email duplikat",
      errors: "Kesalahan impor",
      summary: "Ringkasan impor",
      isChunkedProcessing: "Memproses per batch",
      jobId: "ID tugas latar belakang",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter impor atau format CSV tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk mengimpor prospek",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk mengimpor prospek",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "File CSV tidak ditemukan atau tidak valid",
      },
      conflict: {
        title: "Konflik",
        description: "Ada data yang bentrok saat impor",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server saat impor",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui saat impor",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat impor",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan di formulir impor",
      },
    },
    success: {
      title: "Impor dimulai",
      description: "Impor prospek sudah dimulai",
    },
    widget: {
      headerTitle: "Impor prospek dari CSV",
      exportTemplateButton: "Ekspor templat",
      importGuideTitle: "Panduan impor",
      importGuideSubtitle: "Unggah file CSV dengan kolom berikut:",
      importGuideNote:
        "Hanya {{email}} yang wajib diisi. Kolom lain boleh dikosongkan. Impor akan memakai pengaturan bawaan di bawah.",
      fileRequirementsTitle: "Persyaratan file",
      fileRequirementFormat:
        "Format CSV (nilai dipisahkan dengan koma, pengodean UTF-8)",
      fileRequirementHeader: "Baris pertama wajib berisi nama kolom",
      fileRequirementSize: "Ukuran yang disarankan maksimal 50 MB per unggahan",
      fileRequirementChunked:
        "Untuk file dengan lebih dari sekitar 5.000 baris, aktifkan {{chunkedProcessing}} agar pemrosesan tidak kehabisan waktu",
      chunkedProcessingLabel: "Pemrosesan per batch",
      downloadTemplateLink: "Unduh templat CSV",
      loadingText: "Mengimpor prospek…",
      backgroundProcessingTitle: "Pemrosesan di latar belakang",
      backgroundProcessingNote:
        "Impor besar masuk antrean dengan ID tugas {{jobId}}. {{totalRows}} baris diproses di latar belakang.",
      checkJobStatusButton: "Cek status tugas",
      stopJobButton: "Hentikan tugas",
      retryFailedButton: "Ulangi yang gagal",
      statTotalRows: "Total baris",
      statImported: "Diimpor",
      statDuplicates: "Duplikat",
      statFailed: "Gagal",
      viewImportedLeadsButton: "Lihat prospek yang diimpor",
      retryFailedWithCountButton: "Ulangi yang gagal ({{count}})",
      summaryTitle: "Ringkasan",
      summaryNewLeads: "Prospek baru",
      summaryUpdated: "Diperbarui",
      summarySkipped: "Dilewati",
      successRateLabel: "Tingkat keberhasilan",
      importErrorsTitle: "{{count}} kesalahan impor",
      errorRowLabel: "Baris {{row}}",
      findLeadButton: "Cari prospek",
    },
  },
  process: {
    tag: "Pemrosesan impor",
    post: {
      title: "Jalankan tugas impor",
      titleShort: "Jalankan impor",
      description: "Jalankan tugas impor CSV yang menunggu",
      container: {
        title: "Pengaturan pemrosesan impor",
        description: "Atur cara tugas impor diproses",
      },
      fields: {
        maxJobsPerRun: {
          label: "Maksimum tugas per eksekusi",
          description:
            "Jumlah maksimal tugas yang diproses setiap kali dijalankan",
        },
        maxRetriesPerJob: {
          label: "Maksimum percobaan ulang per tugas",
          description: "Jumlah maksimal percobaan ulang untuk setiap tugas",
        },
        dryRun: {
          label: "Simulasi",
          description: "Jalankan tanpa menerapkan perubahan",
        },
        selfTaskId: {
          label: "ID tugas ini",
          description:
            "ID internal agar tugas bisa membersihkan datanya sendiri setelah selesai",
        },
      },
      response: {
        jobsProcessed: "Tugas yang diproses",
        totalRowsProcessed: "Total baris yang diproses",
        successfulImports: "Impor berhasil",
        failedImports: "Impor gagal",
      },
      errors: {
        unauthorized: {
          title: "Perlu masuk",
          description: "Perlu masuk",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses ditolak",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan saat memproses impor",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak diketahui",
        },
        validation: {
          title: "Kesalahan validasi",
          description: "Parameter permintaan tidak valid",
        },
      },
      success: {
        title: "Pemrosesan impor selesai",
        description: "Tugas impor berhasil diproses",
      },
    },
  },
  widget: {
    header: {
      title: "Tugas impor",
      newImport: "Impor baru",
    },
    filter: {
      all: "Semua",
      completed: "Selesai",
      failed: "Gagal",
      pending: "Menunggu",
      running: "Sedang berjalan",
    },
    loading: "Memuat tugas impor…",
    empty: {
      title: "Tidak ada tugas impor yang ditemukan",
      withFilter: "Coba filter lain atau mulai impor baru.",
      withoutFilter: "Mulai impor pertama agar muncul di sini.",
      newImport: "Impor baru",
    },
  },
  jobs: {
    jobId: {
      category: "Impor data",
      tags: {
        leads: "Prospek",
        management: "Pengelolaan",
      },

      get: {
        title: "Ambil tugas impor",
        description: "Ambil rincian tugas impor tertentu",
        actions: {
          retry: "Coba lagi",
          stop: "Berhenti",
          viewLeads: "Lihat prospek",
        },
        jobId: {
          label: "ID tugas",
          description: "ID unik untuk tugas impor",
        },
        form: {
          title: "Status tugas impor",
          description: "Status dan progres tugas impor saat ini",
        },
        response: {
          title: "Informasi tugas",
          description: "Rincian tugas impor saat ini",
          info: {
            title: "Informasi tugas",
            description: "Rincian dasar tugas",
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
            content: "Impor berhasil",
          },
          failedImports: {
            content: "Impor gagal",
          },
          duplicateEmails: {
            content: "Alamat email duplikat",
          },
          configuration: {
            title: "Konfigurasi tugas",
            description: "Konfigurasi tugas saat ini",
          },
          currentBatchStart: {
            content: "Awal batch saat ini",
          },
          batchSize: {
            content: "Ukuran batch",
          },
          retryCount: {
            content: "Jumlah percobaan ulang",
          },
          maxRetries: {
            content: "Maksimum percobaan ulang",
          },
          error: {
            content: "Pesan kesalahan",
          },
          timestamps: {
            title: "Waktu aktivitas tugas",
            description: "Catatan waktu di setiap tahap tugas",
          },
          createdAt: {
            content: "Waktu dibuat",
          },
          updatedAt: {
            content: "Terakhir diperbarui",
          },
          startedAt: {
            content: "Waktu dimulai",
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
            title: "Perlu masuk",
            description: "Masuk untuk melihat tugas",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak punya izin untuk melihat tugas ini",
          },
          notFound: {
            title: "Tugas tidak ditemukan",
            description: "Tidak ada tugas impor dengan ID tersebut",
          },
          server: {
            title: "Kesalahan server",
            description: "Terjadi kesalahan saat mengambil tugas",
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
            description: "Ada perubahan yang belum disimpan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik saat mengambil tugas",
          },
        },
        success: {
          title: "Berhasil",
          description: "Tugas impor berhasil diambil",
        },
      },
      patch: {
        title: "Perbarui tugas impor",
        description: "Perbarui pengaturan tugas impor",
        jobId: {
          label: "ID tugas",
          description: "ID unik untuk tugas impor",
        },
        form: {
          title: "Perbarui pengaturan tugas",
          description: "Ubah konfigurasi tugas impor",
        },
        settings: {
          title: "Pengaturan tugas",
          description: "Konfigurasi untuk tugas impor",
        },
        batchSize: {
          label: "Ukuran batch",
          description: "Jumlah baris yang diproses dalam satu batch",
          placeholder: "100",
        },
        maxRetries: {
          label: "Maksimum percobaan ulang",
          description: "Batas percobaan ulang untuk baris yang gagal",
          placeholder: "3",
        },
        response: {
          title: "Informasi tugas terbaru",
          description: "Rincian tugas impor terbaru",
          info: {
            title: "Informasi tugas",
            description: "Rincian dasar tugas",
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
            content: "Impor berhasil",
          },
          failedImports: {
            content: "Impor gagal",
          },
          duplicateEmails: {
            content: "Alamat email duplikat",
          },
          configuration: {
            title: "Konfigurasi tugas",
            description: "Konfigurasi tugas saat ini",
          },
          currentBatchStart: {
            content: "Awal batch saat ini",
          },
          batchSize: {
            content: "Ukuran batch",
          },
          retryCount: {
            content: "Jumlah percobaan ulang",
          },
          maxRetries: {
            content: "Maksimum percobaan ulang",
          },
          error: {
            content: "Pesan kesalahan",
          },
          timestamps: {
            title: "Waktu aktivitas tugas",
            description: "Catatan waktu di setiap tahap tugas",
          },
          createdAt: {
            content: "Waktu dibuat",
          },
          updatedAt: {
            content: "Terakhir diperbarui",
          },
          startedAt: {
            content: "Waktu dimulai",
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
            title: "Perlu masuk",
            description: "Masuk untuk memperbarui tugas",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak punya izin untuk memperbarui tugas ini",
          },
          notFound: {
            title: "Tugas tidak ditemukan",
            description: "Tidak ada tugas impor dengan ID tersebut",
          },
          server: {
            title: "Kesalahan server",
            description: "Terjadi kesalahan saat memperbarui tugas",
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
            description: "Ada perubahan yang belum disimpan",
          },
          conflict: {
            title: "Konflik pembaruan",
            description: "Tugas ini sudah diubah oleh pengguna lain",
          },
        },
        success: {
          title: "Berhasil",
          description: "Tugas impor berhasil diperbarui",
        },
      },
      delete: {
        title: "Hapus tugas impor",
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
          description: "Hasil dari permintaan penghapusan",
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
            title: "Perlu masuk",
            description: "Masuk untuk menghapus tugas",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak punya izin untuk menghapus tugas ini",
          },
          notFound: {
            title: "Tugas tidak ditemukan",
            description: "Tidak ada tugas impor dengan ID tersebut",
          },
          server: {
            title: "Kesalahan server",
            description: "Terjadi kesalahan saat menghapus tugas",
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
            description: "Ada perubahan yang belum disimpan",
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
          leads: "Prospek",
          management: "Pengelolaan",
        },

        post: {
          title: "Ulangi tugas impor",
          description: "Ulangi tugas impor yang gagal",
          jobId: {
            label: "ID tugas",
            description: "ID unik tugas impor yang akan diulangi",
          },
          form: {
            title: "Ulangi tugas impor",
            description: "Jalankan kembali tugas impor yang gagal",
          },
          response: {
            title: "Hasil percobaan ulang",
            description: "Hasil dari permintaan percobaan ulang",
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
              title: "Perlu masuk",
              description: "Masuk untuk mengulangi tugas",
            },
            forbidden: {
              title: "Akses ditolak",
              description: "Anda tidak punya izin untuk mengulangi tugas ini",
            },
            notFound: {
              title: "Tugas tidak ditemukan",
              description: "Tidak ada tugas impor dengan ID tersebut",
            },
            server: {
              title: "Kesalahan server",
              description: "Terjadi kesalahan saat mengulangi tugas",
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
              description: "Ada perubahan yang belum disimpan",
            },
            conflict: {
              title: "Konflik percobaan ulang",
              description: "Tugas yang masih berjalan tidak bisa diulangi",
            },
          },
          success: {
            title: "Berhasil",
            description: "Tugas impor berhasil dijalankan ulang",
          },
        },
        widget: {
          title: "Ulangi tugas impor",
          successMessage: "Percobaan ulang tugas sudah dimulai",
        },
      },
      stop: {
        category: "Impor data",
        tags: {
          leads: "Prospek",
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
            description: "Hentikan tugas impor yang masih berjalan",
          },
          response: {
            title: "Hasil penghentian",
            description: "Hasil dari permintaan penghentian",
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
              title: "Perlu masuk",
              description: "Masuk untuk menghentikan tugas",
            },
            forbidden: {
              title: "Akses ditolak",
              description: "Anda tidak punya izin untuk menghentikan tugas ini",
            },
            notFound: {
              title: "Tugas tidak ditemukan",
              description: "Tidak ada tugas impor dengan ID tersebut",
            },
            server: {
              title: "Kesalahan server",
              description: "Terjadi kesalahan saat menghentikan tugas",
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
              description: "Ada perubahan yang belum disimpan",
            },
            conflict: {
              title: "Konflik penghentian",
              description:
                "Tugas yang tidak sedang berjalan tidak bisa dihentikan",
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
          loadingJobStatus: "Memuat status tugas…",
          totalRows: "Total baris",
          processed: "Diproses",
          imported: "Diimpor",
          failed: "Gagal",
          duplicates: "Duplikat",
          progress: "Progres",
          configurationTitle: "Konfigurasi",
          batchSize: "Ukuran batch",
          batchStart: "Awal batch",
          retries: "Percobaan ulang",
          timestampsTitle: "Catatan waktu",
          created: "Dibuat",
          started: "Dimulai",
          completed: "Selesai",
          jobStatus: {
            enums: {
              csvImportJobStatus: {
                pending: "Menunggu",
                processing: "Memproses",
                completed: "Selesai",
                failed: "Gagal",
              },
            },
          },
        },
        retry: {
          title: "Ulangi tugas impor",
          loadingRetrying: "Mengulangi tugas…",
          successMessage: "Tugas berhasil dijalankan ulang",
          failureMessage: "Ulangi yang gagal",
          viewJobStatus: "Lihat status tugas",
          viewLeads: "Lihat prospek",
        },
        stop: {
          title: "Hentikan tugas impor",
          loadingStopping: "Menghentikan tugas…",
          successMessage: "Tugas berhasil dihentikan",
          failureMessage: "Gagal menghentikan",
          viewLeads: "Lihat prospek",
          startNewImport: "Mulai impor baru",
        },
      },
    },
  },
  status: {
    category: "Impor data",
    tags: {
      import: "Impor",
      jobs: "Tugas",
      list: "Daftar",
    },

    get: {
      title: "Status tugas impor",
      titleShort: "Tugas impor",
      description: "Lihat dan pantau tugas impor CSV",
      actions: {
        refresh: "Segarkan",
        refreshing: "Menyegarkan…",
      },
      form: {
        title: "Filter tugas",
        description:
          "Saring tugas impor menurut status dan bagi hasilnya per halaman",
      },
      filters: {
        title: "Filter",
        description: "Pilihan filter tugas impor",
      },
      status: {
        label: "Status tugas",
        description: "Saring menurut status tugas",
        placeholder: "Pilih status",
      },
      limit: {
        label: "Hasil per halaman",
        description: "Jumlah tugas yang ditampilkan",
        placeholder: "50",
      },
      offset: {
        label: "Ofset halaman",
        description: "Jumlah tugas yang dilewati",
        placeholder: "0",
      },
      response: {
        title: "Tugas impor",
        description: "Daftar tugas impor beserta status terkininya",
        statusCounts: "Jumlah per status",
        items: {
          title: "Daftar tugas",
        },
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Parameter filter tidak valid",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk melihat tugas impor",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya akses ke tugas impor",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Tidak ada tugas impor yang ditemukan",
        },
        server: {
          title: "Kesalahan server",
          description:
            "Terjadi kesalahan internal server saat mengambil daftar tugas",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak diketahui",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Terjadi gangguan jaringan saat mengambil daftar tugas",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik",
          description: "Terjadi konflik data",
        },
      },
      success: {
        title: "Daftar tugas diterima",
        description: "Daftar tugas impor berhasil diambil",
      },
    },
    widget: {
      status: {
        pending: "Menunggu",
        running: "Sedang berjalan",
        completed: "Selesai",
        failed: "Gagal",
        stopped: "Dihentikan",
      },
      filter: {
        all: "Semua",
        pending: "Menunggu",
        running: "Sedang berjalan",
        completed: "Selesai",
        failed: "Gagal",
      },
      progress: {
        rows: "baris",
      },
      job: {
        total: "Total:",
        processed: "Diproses:",
        ok: "Berhasil:",
        fail: "Gagal:",
        created: "Dibuat:",
        done: "Selesai:",
      },
      header: {
        title: "Tugas impor",
        newImport: "Impor baru",
      },
      loading: "Memuat tugas impor…",
      empty: {
        title: "Tidak ada tugas impor yang ditemukan",
        withFilter: "Coba filter lain atau mulai impor baru.",
        withoutFilter: "Mulai impor pertama agar muncul di sini.",
        newImport: "Impor baru",
      },
    },
  },
  csv: {
    post: {
      title: "Impor data CSV",
      description:
        "Impor data dari file CSV dengan pemrosesan dan validasi data",
      form: {
        title: "Pengaturan impor CSV",
        description: "Sesuaikan pengaturan untuk impor CSV",
      },
      fileSection: {
        title: "Unggah file",
        description: "Pilih file CSV dan jenis data tujuan",
      },
      file: {
        label: "File CSV",
        description: "Pilih file CSV untuk diunggah (maks. 10 MB)",
        placeholder: "Pilih file CSV…",
        helpText:
          "Gunakan CSV dengan nilai yang dipisahkan koma. Isi baris pertama dengan nama kolom.",
      },
      fileName: {
        label: "Nama file",
        description: "Beri nama proses impor ini agar mudah dicari",
        placeholder: "Misalnya, impor prospek Januari 2024",
      },
      domain: {
        label: "Jenis data impor",
        description: "Jenis data apa yang akan diimpor?",
        placeholder: "Pilih jenis data…",
      },
      processingSection: {
        title: "Pilihan pemrosesan",
        description: "Atur cara data diproses",
      },
      skipDuplicates: {
        label: "Lewati duplikat",
        description: "Lewati entri dengan alamat email duplikat",
        helpText: "Disarankan agar satu kontak tidak terimpor dua kali",
      },
      updateExisting: {
        label: "Perbarui prospek yang sudah ada",
        description: "Perbarui entri yang sudah ada dengan data baru dari CSV",
        helpText: "Jika tidak dicentang, entri yang sudah ada tidak berubah",
      },
      useChunkedProcessing: {
        label: "Pemrosesan di latar belakang",
        description: "Proses file besar di latar belakang",
        helpText: "Disarankan untuk file dengan lebih dari 500 entri",
      },
      batchSize: {
        label: "Ukuran batch",
        description: "Jumlah entri yang diproses sekaligus",
        placeholder: "100",
        helpText: "Batch kecil lebih stabil, batch besar lebih cepat",
      },
      defaultsSection: {
        title: "Nilai bawaan (opsional)",
        description: "Atur nilai bawaan untuk entri yang datanya belum lengkap",
      },
      defaultCountry: {
        label: "Negara bawaan",
        description: "Negara untuk entri tanpa lokasi",
        placeholder: "Pilih negara…",
      },
      defaultLanguage: {
        label: "Bahasa bawaan",
        description: "Bahasa untuk entri tanpa preferensi bahasa",
        placeholder: "Pilih bahasa…",
      },
      response: {
        title: "Hasil impor",
        description: "Ringkasan proses impor CSV",
        basicResults: {
          title: "Hasil utama",
          description: "Statistik utama impor",
        },
        batchId: {
          label: "ID batch",
        },
        totalRows: {
          label: "Total baris",
        },
        isChunkedProcessing: {
          label: "Pemrosesan di latar belakang",
        },
        jobId: {
          label: "ID tugas",
        },
        statistics: {
          title: "Statistik impor",
          description: "Rincian proses impor",
        },
        successfulImports: {
          label: "Impor berhasil",
        },
        failedImports: {
          label: "Impor gagal",
        },
        duplicateEmails: {
          label: "Alamat email duplikat",
        },
        processingTimeMs: {
          label: "Waktu pemrosesan (ms)",
        },
        summary: {
          title: "Ringkasan impor",
          description: "Ikhtisar hasil impor",
        },
        newRecords: {
          label: "Entri baru",
        },
        updatedRecords: {
          label: "Entri yang diperbarui",
        },
        skippedDuplicates: {
          label: "Duplikat yang dilewati",
        },
        errors: {
          title: "Rincian kesalahan",
          row: {
            label: "Baris",
          },
          email: {
            label: "Email",
          },
          error: {
            label: "Kesalahan",
          },
        },
        nextSteps: {
          title: "Langkah selanjutnya",
          item: {
            label: "Langkah berikutnya",
          },
        },
      },
      errors: {
        validation: {
          title: "Data impor tidak valid",
          description: "Periksa file CSV dan pengaturannya",
          emptyFile: "Isi file CSV wajib diisi",
          emptyFileName: "Beri nama untuk proses impor ini",
          invalidDomain: "Pilih jenis data impor yang valid",
          invalidBatchSize: "Ukuran batch harus antara 10 dan 1.000",
          fileTooLarge:
            "Ukuran file melebihi 10 MB. Coba proses di latar belakang.",
        },
        unauthorized: {
          title: "Akses ditolak",
          description: "Anda tidak punya izin untuk mengimpor data",
        },
        fileTooLarge: {
          title: "File terlalu besar",
          description: "Ukuran file yang dipilih melebihi batas 10 MB",
        },
        server: {
          title: "Impor gagal",
          description: "Terjadi kesalahan saat memproses impor. Coba lagi.",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Koneksi jaringan terputus saat impor",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya izin untuk menjalankan impor ini",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sumber daya impor tidak ditemukan",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik data",
          description: "Terjadi konflik dengan data yang sudah ada",
        },
      },
      success: {
        title: "Impor berhasil",
        description: "Data CSV sudah berhasil diimpor",
      },
    },
  },
  enum: {
    status: {
      pending: {
        label: "Menunggu",
        description: "Tugas menunggu diproses",
      },
      processing: {
        label: "Memproses",
        description: "Tugas sedang diproses",
      },
      completed: {
        label: "Selesai",
        description: "Tugas selesai",
      },
      failed: {
        label: "Gagal",
        description: "Terjadi kesalahan pada tugas",
      },
      cancelled: {
        label: "Dibatalkan",
        description: "Tugas dibatalkan oleh pengguna",
      },
      paused: {
        label: "Dijeda",
        description: "Pemrosesan tugas dijeda sementara",
      },
    },
    domain: {
      leads: {
        label: "Prospek",
        description: "Calon pelanggan dan kontak bisnis",
      },
      contacts: {
        label: "Kontak",
        description: "Informasi kontak umum dan buku alamat",
      },
      businessData: {
        label: "Data bisnis",
        description: "Informasi perusahaan dan profil bisnis",
      },
      emails: {
        label: "Daftar email",
        description: "Daftar pemasaran email dan kampanye",
      },
      users: {
        label: "Pengguna",
        description: "Pengguna sistem dan informasi akun",
      },
      templates: {
        label: "Templat",
        description: "Templat dan isi email",
      },
    },
    format: {
      csv: {
        label: "File CSV",
        description: "Nilai yang dipisahkan dengan koma (paling umum)",
      },
      xlsx: {
        label: "File Excel",
        description: "Lembar kerja Microsoft Excel",
      },
      json: {
        label: "File JSON",
        description: "Data JavaScript Object Notation",
      },
      tsv: {
        label: "File TSV",
        description: "Nilai yang dipisahkan dengan tab",
      },
    },
    processing: {
      immediate: {
        label: "Proses sekarang",
        description: "Langsung proses file (paling cepat)",
      },
      background: {
        label: "Latar belakang",
        description: "Proses di latar belakang (untuk file besar)",
      },
      scheduled: {
        label: "Jadwalkan untuk nanti",
        description: "Jadwalkan pemrosesan pada waktu tertentu",
      },
    },
    errorType: {
      validation: {
        label: "Kesalahan validasi",
        description: "Data tidak memenuhi format atau aturan yang berlaku",
      },
      duplicate: {
        label: "Data duplikat",
        description: "Entri sudah ada di sistem",
      },
      format: {
        label: "Kesalahan format",
        description: "Format file salah atau file rusak",
      },
      processing: {
        label: "Kesalahan pemrosesan",
        description: "Terjadi kesalahan saat data diproses",
      },
      system: {
        label: "Kesalahan sistem",
        description: "Kesalahan internal sistem",
      },
    },
    batchSize: {
      small: {
        label: "Kecil (50)",
        description: "Cocok untuk pengujian atau impor kecil",
      },
      medium: {
        label: "Sedang (100)",
        description: "Disarankan untuk sebagian besar impor",
      },
      large: {
        label: "Besar (250)",
        description: "Cocok untuk file besar dengan data sederhana",
      },
      xlarge: {
        label: "Ekstra besar (500)",
        description: "Untuk file yang sangat besar (pengguna berpengalaman)",
      },
    },
  },
  nextSteps: {
    reviewErrors: "Lihat rincian kesalahan untuk menemukan penyebabnya",
    checkDuplicates: "Coba sesuaikan pengaturan untuk duplikat",
    reviewLeads: "Periksa prospek yang diimpor di bagian pengelolaan prospek",
    startCampaign: "Coba mulai kampanye email untuk prospek baru",
    reviewContacts: "Periksa kontak yang diimpor di bagian kontak",
    organizeContacts: "Kelompokkan kontak atau beri tag",
    reviewImported: "Periksa data yang diimpor di bagian terkait",
    monitorProgress: "Pantau progres di riwayat tugas",
    checkJobsList: "Cek daftar tugas untuk melihat rincian status terbaru",
  },
  errors: {
    cancel: {
      server: "Tugas impor gagal dibatalkan",
    },
    retry: {
      server: "Tugas impor gagal dijalankan ulang",
    },
    delete: {
      server: "Tugas impor gagal dihapus",
    },
    status: {
      server: "Status tugas gagal diambil",
    },
  },
  error: {
    default: "Terjadi kesalahan",
  },
  enums: {
    csvImportJobStatus: {
      pending: "Menunggu",
      processing: "Memproses",
      completed: "Selesai",
      failed: "Gagal",
    },
    csvImportJobAction: {
      retry: "Coba lagi",
      delete: "Hapus",
      stop: "Berhenti",
    },
    importMode: {
      createOnly: "Hanya buat",
      updateOnly: "Hanya perbarui",
      createOrUpdate: "Buat atau perbarui",
      skipDuplicates: "Lewati duplikat",
    },
    importFormat: {
      csv: "CSV",
      tsv: "TSV",
      json: "JSON",
    },
    importProcessingType: {
      immediate: "Langsung",
      chunked: "Per batch",
      scheduled: "Terjadwal",
    },
    importErrorType: {
      validationError: "Kesalahan validasi",
      duplicateEmail: "Email duplikat",
      invalidFormat: "Format tidak valid",
      missingRequiredField: "Kolom wajib belum diisi",
      processingError: "Kesalahan pemrosesan",
      systemError: "Kesalahan sistem",
    },
    batchProcessingStatus: {
      pending: "Menunggu",
      processing: "Memproses",
      completed: "Selesai",
      failed: "Gagal",
      retrying: "Mencoba lagi",
    },
    importPriority: {
      low: "Rendah",
      normal: "Umum",
      high: "Tinggi",
      urgent: "Mendesak",
    },
    importSource: {
      webUpload: "Unggahan web",
      apiUpload: "Unggahan API",
      scheduledImport: "Impor terjadwal",
      bulkOperation: "Operasi massal",
    },
    csvDelimiter: {
      comma: "Koma",
      semicolon: "Titik koma",
      tab: "Tab",
      pipe: "Garis vertikal",
    },
    importValidationLevel: {
      strict: "Ketat",
      moderate: "Sedang",
      lenient: "Longgar",
    },
    importNotificationType: {
      email: "Email",
      inApp: "Dalam aplikasi",
      webhook: "Webhook",
      none: "Tidak ada",
    },
    leadStatus: {
      new: "Terbaru",
      pending: "Menunggu",
      campaignRunning: "Kampanye berjalan",
      websiteUser: "Pengguna situs web",
      newsletterSubscriber: "Pelanggan buletin",
      inContact: "Sedang dihubungi",
      signedUp: "Sudah mendaftar",
      subscriptionConfirmed: "Langganan dikonfirmasi",
      unsubscribed: "Berhenti berlangganan",
      bounced: "Email gagal terkirim",
      invalid: "Tidak valid",
    },
    emailCampaignStage: {
      notStarted: "Belum dimulai",
      initial: "Kontak awal",
      followup1: "Tindak lanjut 1",
      followup2: "Tindak lanjut 2",
      followup3: "Tindak lanjut 3",
      nurture: "Pelihara hubungan",
      reactivation: "Aktivasi kembali",
    },
    leadSource: {
      website: "Situs web",
      socialMedia: "Media sosial",
      emailCampaign: "Kampanye email",
      referral: "Referral",
      csvImport: "Impor CSV",
    },
  },
  countries: {
    ...regionalCountryNames("id"),
    global: "Global",
    de: "Jerman",
    pl: "Polandia",
    fr: "Prancis",
    us: "Amerika Serikat",
  },
  languages: {
    it: "Italia",
    es: "Spanyol",
    sk: "Slovak",
    hi: "Hindi",
    pt: "Portugis",
    id: "Bahasa Indonesia",
    en: "Inggris",
    de: "Jerman",
    pl: "Polandia",
    fr: "Prancis",
  },
};
