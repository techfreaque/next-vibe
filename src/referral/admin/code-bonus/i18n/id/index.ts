import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Rujukan",
  tags: {
    referral: "referral",
    admin: "admin",
  },
  post: {
    title: "Bonus kode rujukan",
    titleShort: "Bonus kode",
    description:
      "Atur bonus kredit yang diberikan sekali kepada pengguna yang mendaftar lewat kode rujukan. Mereka mendapat bonus saat memulai langganan berbayar pertama. Pendaftaran gratis tidak memicu bonus. Masukkan 0 untuk menghapus bonus.",
    fields: {
      code: {
        label: "Kode rujukan",
        description:
          "Kode yang ingin diubah (huruf besar dan kecil dianggap sama)",
        placeholder: "krysalid",
      },
      bonusCredits: {
        label: "Kredit bonus",
        description:
          "Kredit yang diberikan sekali pada langganan berbayar pertama. 0 berarti tanpa bonus.",
        placeholder: "100",
      },
    },
    response: {
      code: "Kode",
      ownerEmail: "Pemilik kode",
      previousBonusCredits: "Bonus sebelumnya",
      subscriptionBonusCredits: "Kredit bonus",
    },
    widget: {
      back: "Kembali",
      hint: 'Saat pendaftaran, tampil "+N kredit bonus untuk langganan pertama Anda". Bonus diberikan sekali per pengguna.',
      submit: "Simpan bonus",
      set: "{{code}} ({{owner}}): +{{credits}} kredit saat mulai berlangganan (sebelumnya {{previous}}).",
      cleared: "{{code}} ({{owner}}): tanpa bonus (sebelumnya {{previous}}).",
    },
  },
  errors: {
    validation: {
      title: "Masukan tidak valid",
      description: "Periksa kode dan jumlah kredit",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk sebagai admin untuk mengatur bonus kode",
    },
    forbidden: {
      title: "Khusus admin",
      description: "Hanya admin yang dapat mengatur bonus kode",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Kode tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Kode berubah saat proses berjalan. Coba lagi",
    },
    server: {
      title: "Kesalahan server",
      description: "Gagal menyimpan bonus",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Permintaan tidak sampai ke server",
    },
    unknown: {
      title: "Kesalahan tidak diketahui",
      description: "Terjadi kegagalan tak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan terlebih dahulu",
    },
    codeNotFound: "Kode rujukan {{code}} tidak ditemukan",
  },
  success: {
    title: "Tersimpan",
    description: "Bonus kode sudah diperbarui",
  },
};
