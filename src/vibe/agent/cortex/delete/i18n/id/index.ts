import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  delete: {
    title: "Hapus",
    titleShort: "Hapus file",
    description:
      "Memindahkan file atau folder ke sampah. Dari sana masih bisa dikembalikan. Skill dan file di mesin yang terhubung dihapus permanen.",
    dynamicTitle: "{{path}} dihapus",
    plannedTitle: "Hapus {{path}}",
    status: {
      loading: "Menghapus…",
      done: "Dihapus",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Path",
        description:
          "Jalur Cortex yang tepat. Gunakan cortex-preview dengan change=delete untuk memeriksa jalur, tautan Cortex, atau URL media terlebih dahulu.",
      },
      recursive: {
        label: "Sertakan isi folder",
        description: "Hapus semua yang ada di dalamnya juga",
      },
    },
    submitButton: {
      preview: "Periksa penghapusan",
      label: "Hapus",
      loadingText: "Menghapus…",
    },
    response: {
      path: { content: "Path" },
      usedIn: { content: "Masih ditautkan di" },
      nodesDeleted: { text: "Dihapus" },
    },
    errors: {
      invalidPath:
        "Jalur ini tidak valid. Gunakan {{listTool}} untuk mencari jalur persis item yang ingin dihapus.",
      recursiveRequired:
        "Menghapus folder juga akan menghapus isinya. Atur recursive ke true hanya jika Anda ingin menghapus semua isi folder.",
      validation: { title: "Input tidak valid", description: "Periksa path" },
      network: {
        title: "Tidak terhubung",
        description: "Server tidak dapat dijangkau",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk terlebih dahulu",
      },
      rootFolder:
        "{{path}} adalah folder utama dan tetap ada. Hapus file dan folder di dalamnya, {{listTool}} menampilkannya.",
      readOnly:
        "{{path}} hanya bisa dibaca dan tidak bisa dihapus. Yang bisa dihapus hanya file dan folder di memori dan dokumenmu.",
      forbidden: {
        title: "Akses ditolak",
        description: "Item ini tidak dapat dihapus",
      },
      notFoundAt:
        "Tidak ada apa pun di {{path}}. Tampilkan foldernya dengan cortex-list dan pakai path dari hasilnya.",
      notFoundSimilar:
        "Tidak ada apa pun di {{path}}. Path yang mirip: {{paths}}",
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada file atau folder di path ini",
      },
      server: { title: "Kesalahan server", description: "Terjadi kesalahan" },
      unknown: { title: "Kesalahan", description: "Terjadi kesalahan" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan terlebih dahulu",
      },
      conflict: {
        title: "Folder belum kosong",
        description:
          "Folder masih berisi file atau folder lain. Pilih Sertakan isi folder.",
      },
    },
    success: {
      title: "Dihapus",
      description: "Ada di sampah",
    },
  },
};
