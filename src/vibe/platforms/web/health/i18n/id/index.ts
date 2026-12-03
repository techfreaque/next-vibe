import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Manajemen server",

  tag: "Kesehatan",
  get: {
    title: "Cek kesehatan",
    titleShort: "Cek kesehatan",
    description: "Ambil status kesehatan server dan diagnostik",
    form: {
      title: "Opsi cek kesehatan",
      description: "Atur parameter cek kesehatan",
    },
    fields: {
      detailed: {
        title: "Laporan lengkap",
        description: "Sertakan informasi sistem secara rinci",
      },
      includeDatabase: {
        title: "Sertakan database",
        description: "Sertakan pemeriksaan kesehatan database",
      },
      includeTasks: {
        title: "Sertakan tugas",
        description: "Sertakan pemeriksaan kesehatan task runner",
      },
      includeSystem: {
        title: "Sertakan sistem",
        description: "Sertakan informasi sumber daya sistem",
      },
    },
    widget: {
      refresh: "Jalankan cek kesehatan",
      health: {
        healthy: "Sehat",
        warning: "Peringatan",
        critical: "Kritis",
        unknown: "Tidak diketahui",
      },
      results: {
        pass: "Lulus",
        warn: "Peringatan",
        fail: "Gagal",
      },
      checks: {
        traffic: "Kesiapan trafik",
        process: "Proses server",
      },
      messages: {
        draining: "Sedang mengosongkan antrean. {{count}} stream masih aktif.",
        accepting: "Menerima trafik. {{count}} stream aktif.",
        memory: "Pemakaian memori tinggi ({{usage}}).",
        processOk: "Server berjalan normal.",
        databaseOk: "Koneksi database berhasil.",
        databaseFailed: "Koneksi database gagal.",
        tasksDisabled: "Task runner dinonaktifkan di lingkungan ini.",
        tasksOk: "Task runner tersedia.",
        systemOk: "Sumber daya sistem dalam kondisi sehat.",
      },
    },
    response: {
      status: {
        title: "Status",
        description: "Status kesehatan keseluruhan",
      },
      timestamp: {
        title: "Diperiksa pada",
        description: "Waktu pemeriksaan kesehatan",
      },
      uptime: {
        title: "Waktu aktif",
        description: "Durasi sejak proses server dimulai",
      },
      revision: {
        title: "Commit build",
      },
      environment: {
        title: "Lingkungan",
        description: "Informasi lingkungan server",
        name: {
          title: "Nama lingkungan",
        },
        nodeEnv: {
          title: "Lingkungan Node",
        },
        platform: {
          title: "Platform",
        },
        supportsTaskRunners: {
          title: "Mendukung task runner",
        },
      },
      database: {
        title: "Status database",
        description: "Status koneksi database",
        status: {
          title: "Status koneksi",
        },
        responseTime: {
          title: "Waktu respons (ms)",
        },
        error: {
          title: "Pesan kesalahan",
        },
      },
      tasks: {
        title: "Status tugas",
        description: "Status task runner",
        runnerStatus: {
          title: "Status runner",
        },
        activeTasks: {
          title: "Tugas aktif",
        },
        totalTasks: {
          title: "Total tugas",
        },
        errors: {
          title: "Jumlah kesalahan",
        },
        lastError: {
          title: "Kesalahan terakhir",
        },
      },
      system: {
        title: "Info sistem",
        description: "Informasi sumber daya sistem",
        memory: {
          title: "Pemakaian memori",
          description: "Informasi memori sistem",
          used: {
            title: "Memori terpakai",
          },
          total: {
            title: "Total memori",
          },
          percentage: {
            title: "Pemakaian memori %",
          },
        },
        cpu: {
          title: "Pemakaian CPU",
          description: "Informasi CPU sistem",
          usage: {
            title: "Pemakaian CPU %",
          },
          loadAverage: {
            title: "Rata-rata beban",
          },
        },
        disk: {
          title: "Pemakaian disk",
          description: "Informasi disk sistem",
          available: {
            title: "Ruang tersedia",
          },
          total: {
            title: "Total ruang",
          },
          percentage: {
            title: "Pemakaian disk %",
          },
        },
      },
      checks: {
        title: "Pemeriksaan kesehatan",
        description: "Pemeriksaan kesehatan per komponen",
        item: {
          title: "Pemeriksaan kesehatan",
          description: "Hasil pemeriksaan kesehatan komponen",
          name: {
            title: "Nama pemeriksaan",
          },
          status: {
            title: "Status pemeriksaan",
          },
          message: {
            title: "Pesan pemeriksaan",
          },
          duration: {
            title: "Durasi (ms)",
          },
        },
      },
    },
    errors: {
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan server internal",
        checkFailed: "Cek kesehatan gagal: {{error}}",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses tidak diizinkan",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Cek kesehatan selesai",
    },
  },
};
