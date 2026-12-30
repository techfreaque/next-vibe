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
    serverLost:
      "Server berhenti saat menjawab. Coba lagi untuk memulai ulang jawaban.",
    lostRepeatedly:
      "Server berhenti beberapa kali berturut-turut saat menjawab ini, jadi jawabannya berakhir di sini. Teks di atas tetap tersimpan. Coba lagi.",
    toolNotFinished:
      "Server dimulai ulang sebelum ini selesai. Tidak ada yang berubah, jadi panggilan ini bisa langsung diulang.",
    toolOutcomeUnknown:
      "Server dimulai ulang saat ini berjalan, dan tidak diketahui apakah sudah terlaksana. Periksa dulu sebelum mengulanginya.",
    subAgentCut:
      "Server dimulai ulang saat sub-agen ini bekerja. Hasilnya sejauh ini ada di chat {{threadId}}: panggil ai-run dengan appendThreadId {{threadId}} agar ia melanjutkan.",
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
