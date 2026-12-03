import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Akun",
  tags: {
    remoteConnection: "Koneksi jarak jauh",
  },
  post: {
    title: "Daftarkan instans lokal",
    titleShort: "Daftarkan instans",
    description:
      "Instans lokal memanggil endpoint ini saat menyiapkan koneksi untuk mendaftarkan diri ke cloud",
    instanceId: {
      label: "Nama instans",
      description: "Pengenal unik instans lokal",
      placeholder: "hermes",
      validation: {
        invalid: "Gunakan hanya huruf kecil, angka, dan tanda hubung",
      },
    },
    localUrl: {
      label: "URL lokal",
      description: "URL aplikasi instans lokal",
      placeholder: "http://localhost:3000",
      validation: {
        required: "Masukkan URL lokal",
        invalid: "Masukkan URL yang valid",
      },
    },
    reverseToken: {
      label: "Token koneksi balik",
      description:
        "Token JWT yang dipakai instans jarak jauh untuk mengautentikasi diri saat menyambung kembali ke instans ini",
    },
    reverseLeadId: {
      label: "ID lead koneksi balik",
      description: "ID lead untuk koneksi balik",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda lalu coba lagi",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk mendaftarkan instans",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk mendaftarkan instans",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan saat mendaftarkan instans",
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
        title: "ID instans sudah terdaftar",
        description:
          "Instans dengan ID ini sudah terdaftar di akun Anda. Pilih ID instans lain.",
      },
    },
    success: {
      title: "Instans berhasil didaftarkan",
      description: "Instans lokal sudah terdaftar",
    },
  },
};
