import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    folders: "Folder",
  },
  delete: {
    title: "Hapus file referensi",
    titleShort: "Hapus file",
    description: "Hapus file referensi dari proyek di folder ini",
    container: {
      title: "Hapus file referensi",
      description:
        "AI tidak bisa lagi memakai file ini sebagai referensi di folder ini.",
    },
    id: { label: "ID folder", description: "Folder tempat file ini tersimpan" },
    fileId: { label: "ID file", description: "File yang akan dihapus" },
    response: { removedPath: "Dihapus" },
    backButton: { label: "Kembali" },
    submitButton: { label: "Hapus file", loadingText: "Menghapus…" },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melanjutkan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk mengedit proyek ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder atau file tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan. Coba lagi.",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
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
        description: "Proyek sudah diubah dari tempat lain",
      },
      notSupported: {
        title: "Tidak didukung",
        description:
          "Proyek hanya tersedia di folder pribadi dan folder bersama",
      },
    },
    success: {
      title: "Disimpan",
      description: "Selesai",
    },
  },
};
