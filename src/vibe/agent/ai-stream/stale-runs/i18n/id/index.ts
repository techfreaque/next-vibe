import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Pemeliharaan",
  },
  post: {
    title: "Pulihkan percakapan yang macet",
    titleShort: "Percakapan macet",
    description:
      "Pulihkan percakapan yang tertahan dengan status 'streaming' karena proses penulisan jawaban berhenti. Simpan bagian jawaban yang sudah ada, tandai sebagai terputus, lalu proses pesan dalam antrean. Proses yang masih aktif di node mana pun tetap berjalan.",
    container: {
      title: "Pulihkan percakapan yang macet",
      description: "Tinjau atau pulihkan percakapan yang macet",
    },
    fields: {
      localThresholdMinutes: {
        label: "Batas waktu lokal (menit)",
        description:
          "Pulihkan percakapan lokal jika proses pemiliknya berhenti mengirim sinyal aktivitas selama waktu ini",
      },
      remoteThresholdMinutes: {
        label: "Batas waktu jarak jauh (menit)",
        description:
          "Pulihkan percakapan yang diproses di instans lain jika tidak ada sinyal aktivitas selama waktu ini",
      },
      batchSize: {
        label: "Maks. percakapan",
        description:
          "Jumlah maksimum percakapan yang dipulihkan setiap kali tugas berjalan",
      },
      dryRun: {
        label: "Simulasi",
        description: "Tampilkan daftar percakapan yang macet tanpa mengubahnya",
      },
    },
    response: {
      candidates: "Percakapan macet ditemukan",
      reaped: "Percakapan dipulihkan",
      lost: "Dilewati karena aktif kembali",
      failed: "Gagal",
      queuedStarted: "Pesan dalam antrean mulai diproses",
      threadIds: "ID percakapan",
      executionTimeMs: "Waktu eksekusi (ms)",
    },
    success: {
      title: "Pemeriksaan selesai",
      description: "Percakapan yang macet sudah dipulihkan",
    },
  },
  interrupted: {
    content:
      "Jawaban ini terputus sebelum selesai. Bagian yang sudah ditulis tersimpan. Coba lagi untuk melanjutkan.",
    notStarted:
      "Pesanmu tersimpan, tetapi jawabannya tidak pernah dimulai. Coba lagi untuk memulainya.",
  },
  errors: {
    failed: "Gagal memulihkan percakapan yang macet: {{error}}",
    server: {
      title: "Kesalahan pemulihan",
      description: "Gagal memulihkan percakapan yang macet",
    },
  },
  task: {
    name: "Pulihkan percakapan yang macet",
    description:
      "Setiap 5 menit: pulihkan percakapan yang masih berstatus streaming karena prosesnya berhenti di tengah penulisan jawaban",
  },
};
