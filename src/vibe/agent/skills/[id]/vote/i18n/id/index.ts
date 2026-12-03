import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Alat AI",
  tags: {
    skills: "skill",
  },
  post: {
    selectSkill: "Buka skill komunitas untuk memberi suara.",
    browseSkills: "Jelajahi skill komunitas",
    title: "Beri suara untuk skill",
    titleShort: "Beri suara",
    description:
      "Beri suara positif atau negatif untuk skill komunitas. Pilih suara yang sama lagi untuk membatalkannya, atau pilih kebalikannya untuk mengubah suara.",
    dynamicTitle: "Beri suara: {{name}}",
    direction: {
      label: "Pilihan suara",
      description:
        "Pilih suara positif jika membantu atau negatif jika kurang membantu.",
      up: "Suara positif",
      down: "Suara negatif",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk memberi suara",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak bisa memberi suara untuk skill ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Skill tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan saat memproses suara Anda",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik" },
    },
    success: {
      title: "Suara tercatat",
      description: "Pilihan suara Anda sudah diperbarui",
    },
    response: {
      userVote: { content: "Suara Anda" },
      voteCount: { content: "Skor" },
      upCount: { content: "Suara positif" },
      downCount: { content: "Suara negatif" },
      trustLevel: { content: "Tingkat kepercayaan" },
    },
    backButton: {
      label: "Kembali",
    },
    button: {
      vote: "Beri suara positif",
      unvote: "Batalkan suara",
      loading: "Menyimpan…",
    },
    badge: {
      verified: "Terverifikasi",
    },
  },
};
