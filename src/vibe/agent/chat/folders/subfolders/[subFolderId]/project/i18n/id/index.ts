import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    folders: "Folder",
  },
  get: {
    title: "Pengaturan proyek",
    titleShort: "Proyek",
    description: "Instruksi dan berkas pengetahuan untuk proyek di folder",
    id: { label: "ID folder", description: "Folder yang ingin dibaca" },
    response: {
      folderName: "Folder",
      instructions: "Instruksi",
      canManage: "Bisa mengelola",
      knowledgePath: "Jalur berkas pengetahuan",
      files: {
        id: "ID",
        name: "Nama",
        path: "Jalur",
        size: "Ukuran",
        updatedAt: "Diperbarui",
      },
    },
    heading: "Proyek",
    subheading:
      "Instruksi berlaku untuk semua chat di folder ini dan subfoldernya. AI bisa mengakses berkas pengetahuan.",
    instructionsTitle: "Instruksi",
    noInstructions:
      "Belum ada instruksi. Beri tahu AI cara merespons di folder ini.",
    editInstructions: "Edit instruksi",
    addInstructions: "Tambah instruksi",
    knowledgeTitle: "Berkas pengetahuan",
    noFiles:
      "Belum ada berkas pengetahuan. Tambahkan catatan, arahan, atau dokumen sebagai referensi AI.",
    addFile: "Tambah berkas",
    removeFile: "Hapus",
    bytes: "karakter",
    noData: "Memuat proyek…",
    noAccess: "Hanya editor folder yang bisa mengubah pengaturan proyek.",
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Akses tidak sah",
        description: "Masuk untuk melanjutkan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk mengedit proyek ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder atau berkas tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan. Coba lagi.",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung ke server",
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
        description: "Proyek diubah dari tempat lain",
      },
      notSupported: {
        title: "Tidak didukung",
        description:
          "Proyek hanya tersedia di folder privat dan folder bersama",
      },
    },
    success: {
      title: "Tersimpan",
      description: "Selesai",
    },
  },
  patch: {
    title: "Edit instruksi proyek",
    titleShort: "Instruksi",
    description:
      "Atur instruksi yang akan diikuti AI di semua chat dalam folder ini",
    container: {
      title: "Instruksi proyek",
      description: "Berlaku untuk semua chat di folder ini dan subfoldernya",
    },
    id: { label: "ID folder", description: "Folder yang ingin diperbarui" },
    instructions: {
      label: "Instruksi",
      description:
        "Tentukan cara AI merespons, informasi yang perlu diketahui, gaya bahasa, dan format. Kosongkan untuk menghapus instruksi.",
      placeholder:
        "Contoh: Tulis materi peluncuran untuk saya. Gunakan kalimat singkat dan jawab dalam bentuk poin.",
    },
    response: { folderId: "Folder", hasInstructions: "Instruksi aktif" },
    backButton: { label: "Kembali" },
    submitButton: { label: "Simpan instruksi", loadingText: "Menyimpan…" },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Akses tidak sah",
        description: "Masuk untuk melanjutkan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk mengedit proyek ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder atau berkas tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan. Coba lagi.",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung ke server",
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
        description: "Proyek diubah dari tempat lain",
      },
      notSupported: {
        title: "Tidak didukung",
        description:
          "Proyek hanya tersedia di folder privat dan folder bersama",
      },
    },
    success: {
      title: "Tersimpan",
      description: "Selesai",
    },
  },
};
