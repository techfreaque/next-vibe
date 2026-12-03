import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Akun",
  tags: {
    remoteConnection: "Koneksi jarak jauh",
  },
  widget: {
    title: "Sinkronisasi balik",
    description:
      "Endpoint sistem. Instans pemrakarsa memanggilnya untuk menerapkan perubahan syncScope di instans jarak jauh.",
    note: "Endpoint internal yang dipanggil otomatis saat setelan koneksi diperbarui.",
  },
  patch: {
    title: "Perbarui koneksi balik",
    titleShort: "Perbarui koneksi balik",
    description:
      "Instans pemrakarsa memanggil endpoint ini untuk menyinkronkan setelan koneksi ke instans lain",
    syncScope: {
      label: "Cakupan sinkronisasi",
      description: "Kelompok data yang akan disinkronkan lewat koneksi ini",
    },
    newInstanceId: {
      label: "Nama instans baru",
      description:
        "Nama baru instans pemanggil untuk memperbarui labelnya di sini",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa data yang dimasukkan lalu coba lagi",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk memperbarui koneksi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk memperbarui koneksi ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada koneksi balik untuk instans ini",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan saat memperbarui koneksi",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat memperbarui koneksi",
      },
    },
    success: {
      title: "Koneksi diperbarui",
      description: "Setelan koneksi balik sudah diperbarui",
    },
  },
};
