import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Endpoint API",
  tags: {
    tasks: "Tugas",
    cron: "Cron",
    bulk: "Massal",
  },
  post: {
    title: "Tindakan massal pada tugas",
    titleShort: "Kelola beberapa tugas",
    description:
      "Terapkan satu tindakan ke beberapa tugas cron: hapus, aktifkan, nonaktifkan, atau jalankan",
    fields: {
      ids: {
        label: "ID tugas",
        description: "Daftar ID tugas yang ingin diproses",
      },
      action: {
        label: "Tindakan",
        description: "Tindakan yang diterapkan ke tugas terpilih",
        options: {
          delete: "Hapus",
          enable: "Aktifkan",
          disable: "Nonaktifkan",
          run: "Jalankan sekarang",
        },
      },
      succeeded: {
        label: "Berhasil",
        description: "Jumlah tugas yang berhasil diproses",
      },
      failed: {
        label: "Gagal",
        description: "Jumlah tugas yang gagal diproses",
      },
      errors: {
        label: "Kesalahan",
        description: "Daftar kesalahan untuk tiap tugas",
      },
    },
    errors: {
      fetchFailed: "Gagal mengambil ID tugas untuk tindakan massal",
      validation: {
        title: "Validasi gagal",
        description: "Data tindakan massal tidak valid",
      },
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Anda tidak punya izin untuk menjalankan tindakan massal",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Terjadi kesalahan saat menjalankan tindakan massal",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ke sumber daya ini ditolak",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat memproses tindakan massal",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Satu atau beberapa tugas tidak ditemukan",
      },
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      completed: {
        title: "Tindakan massal selesai",
        description: "Tindakan massal sudah diterapkan ke tugas terpilih",
      },
    },
  },
};
