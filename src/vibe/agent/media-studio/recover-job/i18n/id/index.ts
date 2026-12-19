import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pulihkan pekerjaan media",
  action: "Pulihkan",
  description:
    "Mengambil video, lagu, atau suara yang baru selesai di penyedia setelah kami berhenti menunggu. Filenya masuk gratis ke riwayat Studio pengguna.",
  tags: {
    studio: "Media Studio",
  },
  fields: {
    generationId: {
      label: "ID generasi Studio",
      description: "ID generasi Studio yang gagal atau macet.",
    },
    recovered: { label: "Dipulihkan" },
    url: { label: "File tersimpan" },
    bytes: { label: "Ukuran" },
    attempts: { label: "Jawaban penyedia" },
  },
  states: {
    ready: "selesai, dipulihkan",
    running: "masih berjalan",
    failed: "gagal di penyedia",
    noRetriever: "belum ada API pengambilan",
  },
  result: {
    yes: "Ya",
    no: "Tidak",
    noRoutes: "Model ini tidak punya penyedia di katalog.",
  },
  success: {
    title: "Penyedia sudah dicek",
    description: "Jawaban penyedia untuk pekerjaan ini ada di bawah.",
  },
  errors: {
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk dengan akun admin.",
    },
    forbidden: {
      title: "Khusus admin",
      description: "Hanya admin yang bisa memulihkan pekerjaan media.",
    },
    server: {
      title: "Pemulihan gagal",
      description: "Cek log server untuk penyebabnya.",
    },
    unknown: {
      title: "Pemulihan gagal",
      description: "Cek log server untuk penyebabnya.",
    },
    validation: {
      title: "ID tidak valid",
      description: "Masukkan UUID generasi Studio.",
    },
    notFound: {
      title: "Generasi tidak ditemukan",
      description: "Tidak ada generasi Studio dengan ID ini.",
    },
    conflict: {
      title: "Sudah selesai",
      description: "Generasi ini sudah punya filenya.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Permintaan tidak sampai ke server. Coba lagi.",
    },
    unsaved: {
      title: "Perubahan belum disimpan",
      description: "Kirim atau batalkan formulir dulu.",
    },
    alreadyCompleted: {
      description: "Generasi ini sudah selesai.",
    },
    noProviderJob: {
      description:
        "Generasi ini tidak punya ID pekerjaan penyedia, jadi penyedia tidak bisa ditanya.",
    },
    unsupportedKind: {
      description:
        "Hanya generasi video, musik, dan suara yang bisa dipulihkan.",
    },
  },
};
