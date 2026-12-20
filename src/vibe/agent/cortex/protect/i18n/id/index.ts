import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Lindungi Jalur Cortex",
    titleShort: "Lindungi",
    dynamicTitle: "Lindungi: {{path}}",
    description:
      "Atur perlindungan tulis AI untuk berkas atau folder Cortex. Jalur terlindungi memblokir suntingan AI atau memerlukan konfirmasi di obrolan.",
    tags: {
      cortex: "Cortex",
    },
    status: {
      loading: "Memperbarui perlindungan...",
      done: "Perlindungan diperbarui",
    },
    fields: {
      path: {
        label: "Jalur",
        description:
          "Jalur berkas atau folder Cortex (di bawah /memories atau /documents)",
        placeholder: "/documents/rules",
      },
      protectionMode: {
        label: "Mode Perlindungan",
        description:
          "Tidak ada mengizinkan suntingan AI. Konfirmasi memerlukan persetujuan di obrolan. Blokir menolak semua suntingan AI.",
      },
    },
    response: {
      path: {
        content: "Jalur",
      },
      protectionMode: {
        text: "Perlindungan",
      },
    },
    modes: {
      none: "Tidak terlindungi",
      confirm: "Konfirmasi di obrolan",
      block: "Diblokir untuk AI",
    },
    submitButton: {
      label: "Simpan Perlindungan",
      loadingText: "Menyimpan...",
    },
    errors: {
      aiForbidden:
        "Alat AI tidak dapat mengubah pengaturan perlindungan Cortex. Hanya pengguna yang dapat mengubahnya.",
      invalidPath:
        "Hanya berkas dan folder di bawah /memories atau /documents yang dapat dilindungi.",
      validation: {
        title: "Kesalahan Validasi",
        description: "Jalur atau mode perlindungan tidak valid",
      },
      network: {
        title: "Kesalahan Jaringan",
        description: "Kesalahan jaringan saat memperbarui perlindungan",
      },
      unauthorized: {
        title: "Tidak Diizinkan",
        description: "Masuk untuk mengubah perlindungan Cortex",
      },
      forbidden: {
        title: "Dilarang",
        description: "Anda tidak dapat mengubah perlindungan jalur ini",
      },
      notFound: {
        title: "Tidak Ditemukan",
        description: "Jalur tidak ditemukan",
      },
      server: {
        title: "Kesalahan Server",
        description: "Gagal memperbarui perlindungan",
      },
      unknown: {
        title: "Kesalahan Tidak Diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan Belum Disimpan",
        description: "Anda memiliki perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik saat memperbarui perlindungan",
      },
    },
    success: {
      title: "Perlindungan Diperbarui",
      description: "Perlindungan tulis AI telah diperbarui untuk jalur ini",
    },
  },
};
