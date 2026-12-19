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
    userRequested: {
      label: "Judul permintaan pengguna",
      description:
        "Isi true hanya jika pengguna secara tegas meminta judul ini atau menamai percakapan ini sendiri di chat ini. Judul lalu tetap sampai pengguna meminta lagi. Kosongkan untuk judul yang kamu pilih sendiri.",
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
      note: {
        content: "Catatan",
      },
    },
    errors: {
      validation: {
        title: "Masukan tidak valid",
        description:
          "Pastikan threadId adalah UUID yang valid dan setidaknya satu kolom terisi",
        noActiveThread: "Tidak ada percakapan aktif dalam konteks stream",
        folderUnresolved: "Folder percakapan tidak dapat ditentukan",
        titleRequired: "Percakapan ini belum punya judul. Kirim judul.",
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
        titleSetByUser:
          "Judul ini dipilih pengguna. Biarkan. Ganti nama hanya jika pengguna meminta judul baru, lalu isi userRequested dengan true.",
      },
    },
    unchanged: {
      kept: 'Tidak ada yang berubah: tidak ada judul atau teks pratinjau baru yang dikirim. Judulnya tetap "{{title}}".',
      untitled:
        "Tidak ada yang berubah: tidak ada judul yang dikirim, dan percakapan ini belum punya judul.",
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
