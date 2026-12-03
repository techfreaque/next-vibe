import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pindahkan pesan",
  titleShort: "Pindahkan pesan",
  description: "Pindahkan pesan ke folder lain",
  tag: "Kotak masuk",

  container: {
    title: "Pindahkan pesan",
    description: "Pilih folder tujuan untuk memindahkan pesan",
  },

  accountId: {
    label: "Akun",
    description: "Akun messenger",
    placeholder: "UUID akun",
  },
  uid: {
    label: "UID pesan",
    description: "UID pesan yang akan dipindahkan",
    placeholder: "12345",
  },
  fromFolder: {
    label: "Folder asal",
    description: "Jalur folder tempat pesan berada",
    placeholder: "INBOX",
  },
  toFolder: {
    label: "Folder tujuan",
    description: "Jalur folder tujuan",
    placeholder: "Archive",
  },

  moved: { label: "Dipindahkan" },

  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Periksa kembali isian Anda",
    },
    unauthorized: {
      title: "Belum terautentikasi",
      description: "Masuk untuk melanjutkan",
    },
    server: {
      title: "Kesalahan server",
      description: "Kesalahan server internal",
      detail: "Gagal memindahkan pesan: {{error}}",
    },
    unknown: {
      title: "Kesalahan tidak diketahui",
      description: "Kesalahan tak terduga",
    },
    forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
    network: { title: "Kesalahan jaringan", description: "Kesalahan jaringan" },
    notFound: {
      title: "Akun tidak ditemukan",
      description: "Akun messenger tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Permintaan bertentangan dengan data yang ada",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
  },

  success: {
    title: "Pesan dipindahkan",
    description: "Pesan sudah ada di folder tujuan",
  },
};
