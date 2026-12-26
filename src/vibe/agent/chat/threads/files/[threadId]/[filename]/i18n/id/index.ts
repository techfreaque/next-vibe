import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    files: "Berkas",
  },
  get: {
    title: "Ambil berkas",
    titleShort: "Berkas percakapan",
    description: "Ambil berkas yang diunggah",
    success: {
      title: "Berkas diambil",
      description: "Berkas berhasil diambil",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan berkas tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal mengambil berkas karena gangguan jaringan",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk terlebih dahulu untuk mengakses berkas ini",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk mengakses berkas ini",
      },
      notFound: {
        title: "Berkas tidak ditemukan",
        description: "Berkas yang diminta tidak ditemukan atau akses ditolak",
      },
      linkExpired: {
        title: "Tautan ini sudah kedaluwarsa",
        description:
          "Tautan berkas hanya berlaku beberapa jam. Buka lagi berkasnya dari obrolan asalnya.",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengambil berkas karena kesalahan server",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
    },
  },
  errors: {
    fileNotFound: "Berkas tidak ditemukan atau akses ditolak",
  },
};
