import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistem",
  tags: {
    remoteSync: "Sinkronisasi jarak jauh",
  },
  taskReport: {
    post: {
      title: "Laporan tugas",
      titleShort: "Laporan",
      description: "Terima hasil eksekusi tugas dari instans jarak jauh.",
      taskId: {
        label: "ID tugas",
        description: "ID tugas yang dilaporkan",
      },
      executionId: {
        label: "ID eksekusi",
        description: "ID untuk eksekusi ini",
      },
      status: {
        label: "Status",
        description: "Status akhir eksekusi tugas",
      },
      durationMs: {
        label: "Durasi (ms)",
        description: "Durasi eksekusi dalam milidetik",
      },
      summary: {
        label: "Ringkasan",
        description: "Ringkasan hasil eksekusi yang mudah dibaca",
      },
      error: {
        label: "Kesalahan",
        description: "Pesan kesalahan jika eksekusi gagal",
      },
      serverTimezone: {
        label: "Zona waktu server",
        description: "Zona waktu server yang menjalankan tugas",
      },
      executedByInstance: {
        label: "Dijalankan oleh",
        description: "ID instans yang menjalankan tugas",
      },
      output: {
        label: "Keluaran",
        description: "Data keluaran terstruktur dari tugas",
      },
      startedAt: {
        label: "Waktu mulai",
        description: "Stempel waktu ISO saat eksekusi dimulai",
      },
      wakeUpContext: {
        label: "Konteks pelanjutan utas",
        description:
          "Konteks pelanjutan utas dari permintaan pengiriman tugas dikembalikan agar pemanggil bisa melanjutkan utas tanpa catatan tugas lokal",
      },
      processed: {
        label: "Diproses",
        description: "Menunjukkan apakah laporan diterima",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Payload laporan tidak valid",
        },
        unauthorized: {
          title: "Akses ditolak",
          description: "Perlu autentikasi",
        },
        internal: {
          title: "Kesalahan pemrosesan",
          description: "Terjadi kesalahan saat memproses laporan",
        },
        notOwner: {
          title:
            "Tugas ini milik pengguna lain. Hanya proses pemiliknya yang bisa melaporkannya.",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin untuk mengirim laporan",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Tugas tidak ditemukan",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Endpoint laporan tidak dapat dijangkau",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan tak terduga",
        },
        unsaved: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik",
          description: "Terdeteksi konflik laporan",
        },
      },
      success: {
        title: "Laporan diterima",
        description: "Laporan tugas berhasil diproses",
      },
    },
  },
};
