import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pelaksana rilis",

  errors: {
    configNotLoaded: "Konfigurasi belum dimuat. Muat terlebih dahulu.",
    configFileNotFound: "Berkas konfigurasi tidak ditemukan: {{path}}",
    configFileNotFoundInParents:
      "Berkas konfigurasi '{{filename}}' tidak ditemukan di direktori saat ini maupun direktori induknya",
    invalidConfigFormat:
      "Format konfigurasi tidak valid. Pastikan ekspor default dalam konfigurasi berupa objek dengan properti 'packages'.",
    errorLoadingConfig: "Gagal memuat konfigurasi:",
  },

  releaseExecutor: {
    processing: "\n🚀 Memproses: {{directory}}",
    executing: "Menjalankan: {{command}}",
    completed: "✅ Selesai: {{directory}}",
    failed: "❌ Gagal memproses {{directory}}",
    baseCommand: "bun pub release",
    forceUpdateCommand: "bun pub release --force-update",

    state: {
      continuing: "Melanjutkan dari status sebelumnya…",
      noState: "Tidak ada status tersimpan. Mulai dari awal…",
      allCompleted: "Semua target berhasil diproses!",
    },

    prompts: {
      retryFailed: "Coba lagi {{count}} target yang gagal?",
      targetAction: "Tindakan apa yang ingin dijalankan untuk {{directory}}?",
      processTarget: "Proses target ini",
      skipTarget: "Lewati target ini",
      abortOperation: "Batalkan seluruh operasi",
      continueAfterFailure: "Lanjutkan dengan target yang tersisa?",
    },

    actions: {
      skipped: "⏭️  Dilewati: {{directory}}",
      aborted: "Pengguna membatalkan operasi",
      stopped: "Operasi dihentikan karena gagal",
      continuing: "Melanjutkan dengan target yang tersisa…",
    },

    summary: {
      title: "\n📊 Ringkasan akhir:",
      allSuccess: "🎉 Semua target berhasil diproses!",
      failedTargets:
        "⚠️  {{count}} target gagal. Gunakan --continue untuk mencoba lagi.",
    },

    forceUpdate: {
      starting: "🔄 Memaksa pembaruan dependensi untuk semua target…",
      updating: "\n📦 Memperbarui: {{directory}}",
      updated: "✅ Diperbarui: {{directory}}",
      failed: "❌ Gagal memperbarui {{directory}}",
      completed: "🎉 Pembaruan paksa selesai untuk semua target!",
    },

    forceRelease: {
      starting:
        "🚀 Memaksa rilis semua target dengan kenaikan versi {{versionBump}}…",
    },

    weeklyUpdate: {
      starting: "📅 Memulai pembaruan mingguan…",
      targetBranch: "Branch tujuan: {{branchName}}",
      creatingBranch: "🌿 Membuat branch pembaruan…",
      gitCheckout:
        "git checkout -b {{branchName}} || git checkout {{branchName}}",
      updatingPackages: "🔄 Memperbarui dependensi semua paket…",
      runningSnyk: "🔍 Menjalankan pemantauan keamanan Snyk…",
      noChanges: "📝 Tidak ada perubahan. Melewati pembuatan commit dan PR",
      committing: "💾 Membuat commit untuk perubahan…",
      pushing: "📤 Mengirim branch ke remote…",
      gitPush: "git push origin {{branchName}}",
      creatingPR: "📝 Membuat atau memperbarui pull request…",
      completed: "🎉 Pembaruan mingguan selesai!",
      failed: "❌ Pembaruan mingguan gagal:",
    },

    snyk: {
      noCredentials:
        "⚠️  Kredensial Snyk tidak ditemukan. Melewati pemantauan keamanan",
      monitoring: "🔍 Memantau {{packageName}}…",
      failed: "⚠️  Pemantauan Snyk gagal untuk {{packageFile}}. Melanjutkan…",
    },

    github: {
      noToken: "⚠️  GITHUB_TOKEN tidak ditemukan. Melewati pembuatan PR",
      prFailed: "⚠️  Gagal membuat PR. Melanjutkan…",
      prError: "Gagal membuat PR:",
      prSuccess: "✅ PR berhasil dibuat atau diperbarui",
    },

    git: {
      findCommand:
        'find . -name "package.json" -not -path "*/node_modules/*" -not -path "*/.git/*"',
    },
  },

  cloneMissing: {
    checking: "🔍 Memeriksa repositori yang belum ada…",
    failedToClone: "❌ Gagal mengkloning {{repoPath}}",
    noMissing: "✅ Semua repositori sudah ada",
    success: "✅ Berhasil mengkloning {{count}} repositori",
    failed: "❌ Gagal mengkloning {{count}} repositori:",
    failedRepo: "  - {{repo}}",
  },

  updateAll: {
    updating: "🔄 Memperbarui semua repositori…",
    failedClone:
      "⚠️  Gagal mengkloning {{repoPath}}. Melanjutkan ke repositori lain…",
    failedUpdate:
      "⚠️  Gagal memperbarui {{repoPath}}. Melanjutkan ke repositori lain…",
    clonedSuccess: "✅ Berhasil mengkloning {{count}} repositori baru.",
    updatedSuccess:
      "✅ Berhasil memperbarui {{count}} repositori yang sudah ada.",
    cloneFailed: "❌ Gagal mengkloning {{count}} repositori:",
    updateFailed: "❌ Gagal memperbarui {{count}} repositori:",
    failedRepo: "   - {{repo}}",
  },
};
