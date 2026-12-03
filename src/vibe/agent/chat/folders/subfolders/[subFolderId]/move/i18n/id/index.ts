import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    folders: "Folder",
  },

  patch: {
    title: "Pindahkan folder",
    titleShort: "Pindahkan folder",
    description: "Pindahkan folder ke folder induk lain",
    id: {
      label: "ID folder",
      description: "ID unik folder yang akan dipindahkan",
    },
    parentId: {
      label: "Folder induk",
      description:
        "Pindahkan folder ke induk lain (gunakan null untuk tingkat teratas)",
    },
    response: {
      folder: {
        id: {
          content: "ID",
        },
        updatedAt: {
          content: "Diperbarui pada",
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
        description: "Masuk untuk memindahkan folder",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk memindahkan folder ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder yang diminta tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan saat memindahkan folder",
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
        description: "Folder tidak bisa dipindahkan ke lokasi ini",
      },
    },
    success: {
      title: "Berhasil",
      description: "Folder sudah dipindahkan",
    },
    backButton: { label: "Kembali" },
    submitButton: { label: "Pindahkan folder", loadingText: "Memindahkan…" },
  },
  widget: {
    moveFolder: {
      description: "Pilih folder tujuan",
      rootLevel: "(tingkat teratas)",
    },
  },
};
