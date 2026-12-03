import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Tandai sudah dibaca",
  titleShort: "Tandai sudah dibaca",
  description: "Tandai pesan sebagai sudah atau belum dibaca",
  tag: "Kotak masuk",

  container: {
    title: "Tandai pesan",
    description: "Ubah status baca pesan",
  },

  accountId: {
    label: "Akun",
    description: "Akun messenger",
    placeholder: "UUID akun",
  },
  uid: {
    label: "UID pesan",
    description: "UID pesan yang akan ditandai",
    placeholder: "12345",
  },
  folderPath: {
    label: "Folder",
    description: "Jalur folder tempat pesan berada",
    placeholder: "INBOX",
  },
  isRead: {
    label: "Tandai sudah dibaca",
    description:
      "Pilih true untuk menandai pesan sudah dibaca atau false untuk menandainya belum dibaca",
  },

  updated: { label: "Diperbarui" },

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
      detail: "Gagal memperbarui status baca: {{error}}",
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
    title: "Pesan diperbarui",
    description: "Status baca pesan berhasil diperbarui",
  },
};
