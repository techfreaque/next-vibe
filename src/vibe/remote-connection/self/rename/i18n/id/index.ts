import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Akun",
  tags: {
    remoteConnection: "Koneksi jarak jauh",
  },
  patch: {
    title: "Ganti nama instans ini",
    titleShort: "Ganti nama instans",
    description: "Ubah nama tampilan instans Anda",
    renaming: "Mengganti nama…",
    newInstanceId: {
      label: "Nama baru instans",
      description:
        "Instans yang terhubung akan melihat server ini dengan nama tersebut. Gunakan nama yang unik, maksimal 32 karakter.",
      placeholder: "hermes",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk mengganti nama instans ini",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Anda tidak memiliki izin untuk mengganti nama instans ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Identitas instans tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengganti nama instans",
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
        title: "Konflik",
        description: "Terjadi konflik",
      },
    },
    success: {
      title: "Nama diganti",
      description: "Nama instans berhasil diganti",
    },
  },
};
