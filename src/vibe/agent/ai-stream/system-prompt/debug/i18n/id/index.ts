import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Debug prompt sistem",
    titleShort: "Debug prompt",
    description:
      "Lihat prompt sistem persis seperti yang diterima AI sesuai konteks folder, skill, utas, dan pesan.",
    status: {
      loading: "Menyusun…",
      done: "Selesai",
    },
    tags: {
      debug: "Debug",
    },
    fields: {
      rootFolderId: {
        label: "Folder utama",
        description:
          "Konteks folder yang ingin disimulasikan (private, public, incognito, cron, shared, remote)",
        placeholder: "private",
        options: {
          private: "Privat",
          shared: "Bersama",
          public: "Publik",
          incognito: "Samaran",
          background: "Latar belakang",
          remote: "Jarak jauh",
        },
      },
      userRole: {
        label: "Peran pengguna",
        description: "Peran pengguna dalam simulasi: public | customer | admin",
        placeholder: "admin",
      },
      userMessage: {
        label: "Pesan pengguna",
        description: "Simulasi pesan pengguna untuk pencarian embedding Cortex",
        placeholder: "Apa yang terakhir kita bahas?",
      },
      threadId: {
        label: "ID utas",
        description: "ID utas untuk konteks (opsional)",
        placeholder: "UUID atau kosongkan",
      },
      userId: {
        label: "ID pengguna",
        description:
          "ID pengguna yang data Cortex-nya ingin dimuat (opsional, bawaannya ID Anda sendiri)",
        placeholder: "UUID atau kosongkan",
      },
      skillId: {
        label: "ID skill",
        description:
          "ID skill yang ingin disisipkan ke prompt sistem (opsional)",
        placeholder: "UUID skill atau kosongkan",
      },
      subFolderId: {
        label: "ID subfolder",
        description: "UUID subfolder (opsional)",
        placeholder: "UUID atau kosongkan",
      },
      imageGenModelSelection: {
        label: "Model pembuat gambar",
        description:
          "Model pembuat gambar yang dipilih di favorit aktif atau chat. Kosongkan untuk memakai model bawaan pengguna.",
        placeholder: "Kosongkan untuk memakai model bawaan pengguna",
      },
      musicGenModelSelection: {
        label: "Model pembuat musik",
        description:
          "Model pembuat musik yang dipilih di favorit aktif atau chat. Kosongkan untuk memakai model bawaan pengguna.",
        placeholder: "Kosongkan untuk memakai model bawaan pengguna",
      },
      videoGenModelSelection: {
        label: "Model pembuat video",
        description:
          "Model pembuat video yang dipilih di favorit aktif atau chat. Kosongkan untuk memakai model bawaan pengguna.",
        placeholder: "Kosongkan untuk memakai model bawaan pengguna",
      },
    },
    response: {
      systemPrompt: { text: "Prompt sistem" },
      trailingSystemMessage: { text: "Konteks tambahan di akhir" },
      charCount: { text: "Skill" },
      tokenEstimate: { text: "Perkiraan token" },
      cortexDiagnostics: { text: "Diagnostik embedding Cortex" },
      messageContextLines: { text: "Baris konteks pesan" },
    },
    errors: {
      validation: {
        title: "Masukan tidak valid",
        description: "Periksa parameter",
      },
      network: { title: "Luring", description: "Server tidak dapat dijangkau" },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk terlebih dahulu",
      },
      forbidden: { title: "Khusus admin", description: "Perlu akses admin" },
      notFound: {
        title: "Tidak ditemukan",
        description: "Pengguna atau sumber daya tidak ditemukan",
      },
      threadNotFound: {
        title: "Utas tidak ditemukan atau tidak bisa Anda lihat",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menyusun prompt",
      },
      unknown: { title: "Kesalahan", description: "Terjadi kesalahan" },
      unsavedChanges: {
        title: "Belum disimpan",
        description: "Simpan atau batalkan perubahan terlebih dahulu",
      },
      conflict: { title: "Konflik", description: "Status bentrok" },
    },
    widget: {
      emptyTitle: "Pilih konteks",
      emptyMessage:
        "Pilih folder, tambahkan pesan jika perlu, lalu susun prompt.",
      chars: "Karakter",
      tokens: "Perkiraan token",
      cortexFailed:
        "Pembuatan embedding Cortex gagal. Kunci API belum tersedia atau ada kesalahan dari penyedia.",
      cortexNoNodes:
        "Embedding berhasil dibuat, tetapi belum ada simpul Cortex yang punya embedding.",
      cortexPassing:
        "{{passing}} dari {{total}} kecocokan melewati ambang batas",
      noTrailing: "Tidak ada konteks tambahan di akhir permintaan ini.",
    },
    success: {
      title: "Prompt siap",
      description: "Prompt sistem berhasil ditampilkan",
    },
  },
};
