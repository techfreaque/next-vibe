import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    streaming: "Respons langsung",
  },
  post: {
    title: "Hentikan respons AI",
    titleShort: "Hentikan respons",
    description: "Hentikan respons AI yang sedang ditulis",
    container: {
      title: "Hentikan respons",
      description: "Hentikan respons AI yang sedang ditulis dalam percakapan",
    },
    form: {
      title: "Hentikan respons",
      description:
        "Masukkan ID percakapan untuk menghentikan respons yang sedang ditulis",
    },
    threadId: {
      label: "ID percakapan",
      description: "ID percakapan yang responsnya akan dihentikan",
    },
    messageId: {
      label: "ID pesan",
      description:
        "Pesan yang jawabannya ingin dihentikan, meski jawabannya belum dimulai",
    },
    runId: {
      label: "ID jawaban",
      description:
        "Hentikan jawaban ini saja. Jawaban yang lebih baru di obrolan yang sama tetap berjalan",
    },
    pageLeft: {
      label: "Halaman ditinggalkan",
      description:
        "Halaman chat incognito ditutup: hentikan jawabannya kecuali sebentar lagi ada halaman yang menampilkan chat itu lagi",
    },
    withdraw: {
      label: "Tarik kembali",
      description:
        "Tarik pesan ini: kalau baru tiba nanti, pesan tidak disimpan dan tidak dijawab. Jawaban yang sedang berjalan tetap lanjut",
    },
    response: {
      title: "Hasil penghentian",
      description: "Hasil operasi penghentian",
      cancelled:
        "Menunjukkan apakah ada respons aktif yang berhasil dihentikan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data permintaan penghentian tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Masuk untuk menghentikan respons",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Anda hanya bisa menghentikan respons di percakapan sendiri",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Percakapan tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menghentikan respons",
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
        description: "Terjadi konflik saat menghentikan respons",
      },
    },
    success: {
      title: "Respons dihentikan",
      description: "AI sudah berhenti menulis respons",
    },
  },
};
