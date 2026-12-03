import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    folders: "Folder",
  },

  patch: {
    title: "Ganti nama folder",
    titleShort: "Ganti nama folder",
    description: "Ubah nama folder yang sudah ada",
    id: {
      label: "ID folder",
      description: "ID unik folder yang ingin diganti namanya",
    },
    name: {
      label: "Nama",
      description: "Nama baru folder",
    },
    icon: {
      label: "Ikon",
      description: "Nama ikon dari Lucide atau Simple Icons",
    },
    response: {
      folder: {
        id: {
          content: "ID",
        },
        updatedAt: {
          content: "Terakhir diperbarui",
        },
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data yang diberikan tidak valid",
        circularReference:
          "Folder tidak bisa menjadi induk bagi dirinya sendiri",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk mengganti nama folder",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk mengganti nama folder ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder yang diminta tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengganti nama folder",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Sudah ada folder dengan nama itu",
      },
    },
    success: {
      title: "Berhasil",
      description: "Nama folder sudah diganti",
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Ganti nama",
      loadingText: "Mengganti nama…",
    },
  },
};
