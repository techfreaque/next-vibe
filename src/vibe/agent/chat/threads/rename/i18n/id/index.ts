import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    threads: "Percakapan",
  },
  patch: {
    title: "Ubah judul percakapan",
    titleShort: "Ubah judul percakapan",
    description: "Perbarui judul dan pratinjau percakapan",
    container: {
      title: "Ubah judul percakapan",
      description: "Masukkan judul atau pratinjau baru untuk percakapan",
    },
    threadId: {
      label: "ID percakapan",
      description: "ID percakapan yang judulnya ingin diubah",
    },
    threadTitle: {
      label: "Judul",
      description: "Judul baru percakapan",
      placeholder: "Masukkan judul percakapan…",
    },
    preview: {
      label: "Pratinjau",
      description: "Deskripsi singkat atau teks pratinjau percakapan",
      placeholder: "Masukkan teks pratinjau…",
    },
    response: {
      threadId: {
        content: "ID percakapan",
      },
      title: {
        content: "Judul",
      },
      preview: {
        content: "Pratinjau",
      },
      updatedAt: {
        content: "Diperbarui pada",
      },
    },
    errors: {
      validation: {
        title: "Masukan tidak valid",
        description:
          "Pastikan threadId adalah UUID yang valid dan setidaknya satu kolom terisi",
        noActiveThread: "Tidak ada percakapan aktif dalam konteks stream",
        folderUnresolved: "Folder percakapan tidak dapat ditentukan",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk mengubah judul percakapan",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Anda tidak punya izin untuk mengubah judul percakapan ini",
      },
      notFound: {
        title: "Percakapan tidak ditemukan",
        description: "Tidak ada percakapan dengan ID ini",
        detail: "Percakapan tidak ditemukan: {{threadId}}",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengubah judul percakapan",
        detail: "Kesalahan server: {{error}}",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Server tidak dapat dijangkau",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Orang lain sudah mengubah percakapan ini",
      },
    },
    success: {
      title: "Judul percakapan berhasil diubah",
      description: "Judul dan pratinjau percakapan sudah diperbarui",
    },
    backButton: {
      label: "Batal",
    },
    submitButton: {
      label: "Simpan",
      loadingText: "Menyimpan…",
    },
    dynamicTitle: "Ubah judul percakapan: {{title}}",
  },
};
