import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Putuskan Catatan dari Pihak Lain",
    titleShort: "Dari pihak lain",
    description:
      "Masukkan isi email, halaman, atau jawaban ke catatanmu sendiri, atau hapus.",
    tags: { cortex: "Cortex" },
    status: { loading: "Menyimpan...", done: "Tersimpan" },
    fields: {
      id: { label: "Baris" },
      choice: { label: "Mau diapakan" },
    },
    choices: { fact: "Benar", deleted: "Hapus", open: "Urungkan" },
    buttons: {
      keep: "Masih benar",
      outdated: "Sudah tidak benar, hapus",
      adopt: "Tambahkan ke catatan saya",
      discard: "Buang",
    },
    response: { state: { content: "Keputusan" } },
    states: { fact: "Sudah di catatan Anda", deleted: "Dihapus" },
    gone: "Baris ini sudah tidak ada.",
    errors: {
      validation: {
        title: "Kesalahan Validasi",
        description: "Pilihanmu tidak bisa disimpan.",
      },
      network: {
        title: "Kesalahan Jaringan",
        description: "Pilihanmu tidak bisa disimpan.",
      },
      unauthorized: {
        title: "Tidak Diizinkan",
        description: "Pilihanmu tidak bisa disimpan.",
      },
      forbidden: {
        title: "Dilarang",
        description: "Pilihanmu tidak bisa disimpan.",
      },
      notFound: {
        title: "Tidak Ditemukan",
        description: "Pilihanmu tidak bisa disimpan.",
      },
      server: {
        title: "Kesalahan Server",
        description: "Pilihanmu tidak bisa disimpan.",
      },
      unknown: {
        title: "Kesalahan Tidak Diketahui",
        description: "Pilihanmu tidak bisa disimpan.",
      },
      unsavedChanges: {
        title: "Perubahan Belum Disimpan",
        description: "Pilihanmu tidak bisa disimpan.",
      },
      conflict: {
        title: "Konflik",
        description: "Pilihanmu tidak bisa disimpan.",
      },
    },
    success: {
      title: "Tersimpan",
      description:
        "Masukkan isi email, halaman, atau jawaban ke catatanmu sendiri, atau hapus.",
    },
  },
};
