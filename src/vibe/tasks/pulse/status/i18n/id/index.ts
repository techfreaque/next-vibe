import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Status Pulse",
  tags: {
    status: "Status",
  },
  get: {
    title: "Status Pulse",
    titleShort: "Status Pulse",
    description: "Lihat riwayat eksekusi Pulse dan tingkat keberhasilannya.",
    container: {
      title: "Kondisi Pulse",
      description: "Pantau kondisi dan statistik eksekusi Pulse",
    },
    widget: {
      refresh: "Muat ulang",
      noData: "Belum pernah dijalankan",
    },
    fields: {
      status: {
        title: "Status",
        label: "Status Pulse",
        description: "Kondisi Pulse saat ini",
      },
      lastPulseAt: {
        title: "Eksekusi Pulse terakhir",
        label: "Pulse terakhir",
        description: "Waktu eksekusi Pulse terakhir",
      },
      successRate: {
        title: "Tingkat keberhasilan",
        label: "Tingkat keberhasilan",
        description: "Persentase eksekusi Pulse yang berhasil",
      },
      totalExecutions: {
        title: "Total eksekusi",
        label: "Total eksekusi",
        description: "Jumlah seluruh eksekusi Pulse",
      },
    },
    examples: {
      basic: {
        title: "Permintaan status dasar",
      },
      success: {
        title: "Respons status berhasil",
      },
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Terjadi kesalahan server internal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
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
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
    },
    success: {
      title: "Berhasil",
      description: "Operasi berhasil",
    },
  },
};
