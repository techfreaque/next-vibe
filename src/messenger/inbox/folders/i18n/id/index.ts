import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Tampilkan daftar folder",
  titleShort: "Folder",
  description: "Tampilkan folder yang tersedia di akun messenger",
  tag: "Kotak masuk",

  container: {
    title: "Folder",
    description: "Folder yang tersedia di akun terpilih",
  },

  accountId: {
    label: "Akun",
    description: "Akun messenger yang foldernya ingin ditampilkan",
    placeholder: "UUID akun",
  },

  folders: {
    label: "Folder",
    path: { label: "Jalur" },
    name: { label: "Nama" },
    displayName: { label: "Nama tampilan" },
    specialUseType: { label: "Jenis" },
    messageCount: { label: "Pesan" },
    unseenCount: { label: "Belum dibaca" },
  },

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
      detail: "Gagal memuat folder: {{error}}",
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
    title: "Daftar folder tersedia",
    description: "Daftar folder berhasil dimuat",
  },
};
