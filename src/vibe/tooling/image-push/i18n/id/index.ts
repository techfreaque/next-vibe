import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengelolaan server",
  enum: {
    framework: {
      next: "Next.js",
      tanstack: "TanStack/Vite",
    },
  },
  tags: {
    imagePush: "Pengiriman image",
  },
  post: {
    title: "Buat dan kirim image",
    titleShort: "Kirim image",
    description:
      "Buat image Docker produksi dan kirim ke registry atau langsung ke server lewat SSH. Server tujuan cukup menarik image tersebut jika belum memilikinya.",
    form: {
      title: "Pengaturan pengiriman image",
      description: "Atur nama image, tag, dan platform tujuan",
      submit: "Buat dan kirim",
      runAgain: "Jalankan lagi",
    },
    fields: {
      image: {
        title: "Image",
        description:
          "Registry dan nama image yang akan dibuat dan dikirim. Nilai bawaan diambil dari DOCKER_IMAGE_NAME di .env.",
      },
      commit: {
        title: "Commit",
        description:
          "Commit yang akan dibangun, berupa SHA, tag, atau nama cabang. Nilai bawaannya HEAD cabang aktif. Hanya kode yang sudah di-commit yang disertakan dalam image.",
      },
      tag: {
        title: "Tag",
        description:
          "Tag image. Nilai bawaannya SHA pendek commit yang dibangun. SHA pendek dan 'latest' selalu ditambahkan sebagai tag.",
      },
      push: {
        title: "Kirim",
        description:
          "Kirim ke registry atau tujuan SSH setelah image dibuat. Nonaktifkan untuk membuat image secara lokal saja, tanpa pengiriman atau penerapan.",
      },
      platform: {
        title: "Platform",
        description:
          "Platform tujuan untuk build (docker buildx --platform). Harus sesuai dengan arsitektur server tujuan, biasanya linux/amd64.",
      },
      framework: {
        title: "Framework",
        description:
          "Pilih framework web untuk image produksi. Bawaannya Next.js.",
      },
      sshTarget: {
        title: "Tujuan SSH",
        description:
          "Alamat user@host untuk mengirim image langsung lewat SSH, misalnya root@203.0.113.5. Nilai bawaan mengikuti SSH_SERVER jika diatur. Kunci SSH_SERVER_KEY dicoba lebih dulu, lalu sandi SSH_SERVER_PWD. Jika keduanya kosong, kunci atau konfigurasi SSH Anda yang dipakai. Kosongkan untuk mengirim ke registry.",
      },
      secondary: {
        title: "Perbarui Server 2",
        description:
          "Setelah Server 1 aktif dan lolos pemeriksaan, perbarui juga node HA kedua (SSH_SERVER2). Muat image dengan tag SSH_SERVER2_IMAGE_TAG, tanpa memakai :latest, salin .env Server 1, buat ulang kontainer, periksa kesehatannya, dan pulihkan versi sebelumnya otomatis jika gagal. Selama proses, Caddy di tiap server meneruskan lalu lintas ke server satunya agar layanan terus berjalan. Opsi ini diabaikan jika SSH_SERVER2 kosong atau --sshTarget diberikan.",
      },
      primary: {
        title: "Terapkan ke Server 1",
        description:
          "Aktif secara bawaan. Nonaktifkan jika Server 1 mati atau terisolasi setelah failover. Image dikirim langsung dari mesin ini ke Server 2 (SSH_SERVER2) dan hanya node itu yang diperbarui, dengan .env dan pengaturan failover miliknya. Prosesnya lambat karena mengunggah dari rumah tanpa relay antarserver.",
      },
      drain: {
        title: "Alihkan trafik sebelum memulai ulang",
        description:
          "Aktif secara bawaan di kedua node HA. Node keluar dari rotasi lebih dulu. Caddy mengirim permintaan baru ke node pasangan dan DNS mengeluarkan node tersebut. Node menyelesaikan stream AI dan tugas yang sedang berjalan, memindahkan klien WebSocket, lalu menerima image baru. Server 1 lebih dulu, lalu menangani kembali trafik saat Server 2 keluar dari rotasi. Nonaktifkan untuk langsung membuat ulang kontainer seperti sebelumnya.",
      },
      drainStall: {
        title: "Batas diam saat pengalihan (detik)",
        description:
          "Node terus menunggu selama pekerjaan yang berjalan masih maju (token AI, langkah, respons streaming). Pekerjaan yang diam selama ini dianggap macet: deploy node itu langsung gagal, menyebut ID yang macet, dan aplikasi yang berjalan tetap aktif.",
      },
      drainMaxWait: {
        title: "Batas maksimum pengalihan (detik)",
        description:
          "Jaring pengaman: waktu tunggu terlama sebuah node untuk pekerjaan yang masih maju. Setelah itu deploy node tersebut gagal dan aplikasi yang berjalan tetap aktif.",
      },
      cleanup: {
        title: "Bersihkan penyimpanan lokal",
        description:
          "Setelah push, simpan build image saat ini dan sebelumnya beserta hasil ekspor commit. Tag untuk rollback dan image yang dipakai kontainer juga tetap tersimpan. Hapus tag lama milik image-push dan batasi cache build-nya hingga 30 GB. Jika ruang Docker tersisa kurang dari 40 GB, pembersihan dimulai sebelum build.",
      },
      remoteCleanup: {
        title: "Bersihkan server produksi",
        description:
          "Menyimpan image aktif, tag untuk rollback, dan image yang dipakai kontainer. Setelah deploy berhasil, image-push menghapus tag lamanya di server HA yang dikonfigurasi. Jika ruang kosong kurang dari 30 GB sebelum memuat image, tag lama juga dihapus dengan tetap menyimpan tiga build terbaru. Nonaktifkan opsi ini jika hanya ingin menerima peringatan.",
      },
      skipCheck: {
        title: "Lewati pemeriksaan awal",
        description:
          "Opsi untuk melewati pemeriksaan sebelum build (pemeriksaan perubahan hasil vibe gen dan vibe check seluruh repositori). Alasan wajib diisi dan dicatat. Penanda cache .checked tidak ditulis.",
      },
      duringMaintenance: {
        title: "Rilis selama pekerjaan penyedia hosting",
        description:
          "Alasan untuk tetap lanjut meski halaman status penyedia hosting mengumumkan pekerjaan pada server sekarang atau dalam dua jam ke depan. Alasannya dicatat. Jika kosong, rilis berhenti dalam kondisi itu.",
      },
      takeover: {
        title: "Ambil alih rilis yang mati",
        description:
          "Ambil kunci node dari rilis yang mati tanpa melepasnya. Hanya bisa jika tidak ada tanda aktif selama 2 menit dan tidak ada langkahnya yang masih berjalan di node.",
      },
      checkOnly: {
        title: "Periksa saja",
        description:
          "Ekspor commit, jalankan pemeriksaan sebelum build (perubahan hasil vibe gen dan vibe check seluruh repositori), tulis penanda .checked jika lolos, lalu berhenti sebelum membuat atau mengirim image Docker.",
      },
      browserTests: {
        title: "Tes browser",
        description:
          "Bersama checkOnly: menjalankan tes browser yang tidak dijalankan rilis mana pun, sebagai ganti pemeriksaan rilis. Jika build atau pemeriksaan memerlukan hasil ekspor, proses berhenti setelah file yang sedang berjalan dan proses berikutnya melanjutkan dari sana. Laporannya ada di .tmp/image-build/browser-tests/report.md.",
      },
      success: {
        title: "Berhasil",
      },
      output: {
        title: "Keluaran",
      },
      resolvedImage: {
        title: "Image",
      },
      tags: {
        title: "Tag yang dikirim",
      },
      duration: {
        title: "Durasi (ms)",
      },
    },
    errors: {
      validation: {
        title: "Validasi gagal",
        description: "Parameter pengiriman image tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Koneksi jaringan terputus saat pengiriman image",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk membuat dan mengirim image",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Anda tidak memiliki izin untuk membuat dan mengirim image",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya untuk mengirim image tidak ditemukan",
      },
      server: {
        title: "Gangguan server",
        // Declared errorTypes label - rendered param-free, so no placeholder.
        description: "Gagal membuat atau mengirim image Docker",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat mengirim image",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengirim image",
      },
      unsavedChanges: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat mengirim image",
      },
    },
    success: {
      title: "Image terkirim",
      description: "Image Docker berhasil dibuat dan dikirim",
    },
    repository: {
      messages: {
        sideSiteNeedsNoPush:
          "Server instalasi ini menjalankan situs lain. Buat image \"{{site}}\" dengan --push=false.",
        tanstackRollingDeployUnavailable:
          "Rollout HA menyalin aset Next.js. Buat image TanStack secara lokal dengan --push=false untuk uji terpisah di S2.",
        buildStart: "🐳 Membuat {{image}}:{{tag}} ...",
        buildSuccess: "✅ {{refs}} selesai dibuat (belum dikirim)",
        pushSuccess: "🚀 {{refs}} terkirim",
        buildMemoryExceeded:
          "Build berhenti saat penggunaan memori mencapai batas {{gb}} GB.",
        buildExitCode: "docker buildx berhenti dengan kode {{code}}",
        buildKilled: "docker buildx dihentikan oleh sinyal {{signal}}",
        dockerBuildFailed: "Build Docker gagal: {{error}}",
        commitResolveFailed: "Commit '{{ref}}' tidak dapat ditemukan",
        commitResolveFailedDetail:
          "Commit '{{ref}}' tidak dapat ditemukan: {{error}}",
        commitResolved: "📌 Membangun commit {{sha}} ({{ref}}): {{subject}}",
        dirtyTreeWarning:
          "⚠️ Ada {{count}} perubahan yang belum di-commit di direktori kerja. Image hanya memuat commit {{sha}}.",
        deployedShaRecorded:
          "📝 Commit yang diterapkan, {{sha}}, dicatat di {{path}}",
        deployedShaRecordFailed:
          "Penerapan berhasil, tetapi gagal menulis ke {{path}}: {{error}}",
        exportStart: "📦 Mengekspor commit {{sha}} ke {{dir}} ...",
        exportReused: "📦 Memakai kembali hasil ekspor {{sha}} di {{dir}}",
        exportFailed: "Gagal mengekspor commit {{sha}}: {{error}}",
        sshTransferStart: "📡 Mengirim {{refs}} ke {{target}} lewat SSH ...",
        sshTransferSuccess: "🚀 {{refs}} terkirim ke {{target}} lewat SSH",
        sshTransferFailed: "Transfer SSH ke {{target}} gagal: {{error}}",
        scriptSynced:
          "📜 {{script}} di {{target}} disinkronkan dari commit {{sha}}",
        scriptSyncFailed:
          "Gagal menyinkronkan {{script}} ke {{target}}. Penerapan dibatalkan: {{error}}",
        scriptMissing: "{{path}} tidak ada di commit {{sha}}",
        scriptSyntaxInvalid:
          "bash -n menolak {{path}} dari commit {{sha}}. Skrip aktif tetap sama.",
        pgGuardFailed:
          "Pemeriksaan Postgres di {{target}} menolak penerapan. Tidak ada perubahan: {{error}}",
        pgGuardMissing: "{{path}} tidak ada dalam checkout ini",
        pgGuardPassed: "🛡️ Pemeriksaan Postgres di {{target}} berhasil",
        scriptRemoteExit:
          "Perintah di server tujuan berhenti dengan kode {{code}}",
        secondaryStart:
          "🔁 Server 1 aktif. Memperbarui Server 2 ({{target}}) ...",
        secondarySuccess:
          "🚀 {{refs}} diterapkan ke {{target}} dan Server 2 ({{secondary}})",
        secondaryOnlyMissing:
          "--primary=false hanya memperbarui Server 2, tetapi SSH_SERVER2 belum diatur",
        secondaryOnlySuccess:
          "🚀 Server 1 dilewati. {{refs}} diterapkan ke Server 2 ({{secondary}})",
        secondaryOnlyFailed:
          "Pembaruan Server 2 ({{secondary}}) saja gagal: {{error}}. Server 2 tetap memakai image sebelumnya atau sudah memulihkannya.",
        secondaryFailed:
          "Server 1 ({{target}}) aktif dengan image baru, tetapi pembaruan Server 2 ({{secondary}}) gagal: {{error}}. Server 2 tetap memakai image sebelumnya atau sudah memulihkannya.",
        drainStart:
          "🚰 Mengalihkan trafik dari {{node}} ke node pasangan. Pekerjaan AI yang berjalan dibiarkan selesai selama masih maju (macet setelah {{stall}} detik diam, maksimum {{maxWait}} detik).",
        drainSoft:
          "🌗 Pengurasan lembut {{node}}: tetap melayani, eksekusi AI baru dimulai di {{peer}}. Menunggu eksekusi AI lamanya selesai (macet setelah {{stall}}s tanpa aktivitas, batas {{maxWait}}s), lalu pengurasan penuh hanya menunggu permintaan singkat",
        drainSwap:
          "🔀 {{from}} aktif dengan image baru dan kembali menerima trafik. Mengalihkan trafik dari {{to}} (macet setelah {{stall}} detik diam, maksimum {{maxWait}} detik).",
        drainUndrained:
          "{{node}} kembali menerima trafik dengan image sebelumnya",
        drainLeftDrained:
          "{{node}} tetap di luar rotasi dan node pasangan menangani semua trafik: {{error}}. Perbaiki masalahnya, lalu jalankan di kedua server: bash scripts/ha-node-drain.sh edge-off {{node}}",
        deployScriptFailed: "Skrip deploy di {{target}} gagal: {{error}}",
        secondaryOnlyMixedBuild:
          "Status rotasi Server 2 tidak diubah: Server 1 melayani build {{primary}}, Server 2 kini menjalankan {{secondary}}. Deploy commit ini ke Server 1, atau jalankan di kedua server: bash scripts/ha-node-drain.sh edge-off s2",
        secondaryOnlyPrimaryUnreachable:
          "Server 1 ({{target}}) tidak bisa dijangkau: Server 2 kembali ke rotasi hanya di server sendiri. Setelah Server 1 aktif lagi, jalankan di sana: bash scripts/ha-node-drain.sh edge-off s2",
        drainPreflightFailed:
          "Pemeriksaan awal pengalihan di {{target}} menolak penerapan. Tidak ada perubahan: {{error}}",
        drainScriptMissing:
          "scripts/ha-node-drain.sh tidak ada di commit {{sha}}. Penerapan berjalan tanpa pengalihan trafik.",
        rolloutLockHeld:
          "Rilis lain sedang memakai {{target}}: {{holder}}. Tidak ada langkah yang dijalankan. Tunggu sampai selesai, lalu jalankan `vibe ops-deploy --mode=resume`. Jika mesinnya mati, tambahkan --takeover.",
        rolloutLockAlive:
          "Pengambilalihan ditolak, rilis di {{target}} masih aktif atau baru saja aktif: {{holder}}. Harus diam selama 120 detik.",
        rolloutLockStep:
          "Satu langkah dari rilis sebelumnya masih berjalan di {{target}}: {{holder}}. Tunggu sampai selesai, atau hentikan dengan --takeover.",
        rolloutStopped:
          "Rilis dihentikan. Langkah yang hanya menunggu akan mengaktifkan kembali servernya. Lanjutkan dengan `vibe ops-deploy --mode=resume`, atau kembali dengan `--mode=rollback`.",
        hosterNotice: "{{name}} ({{start}} sampai {{end}})",
        hosterNoticeOpen:
          "{{name}} (sejak {{start}}, waktu selesai belum diumumkan)",
        hosterUnreadable:
          "Halaman status penyedia hosting tidak bisa dibaca: {{error}}. Rilis berlanjut tanpa pemeriksaan ini.",
        hosterMaintenance:
          'Penyedia hosting sedang mengerjakan server: {{notices}}. Tidak ada server lain yang dikeluarkan dari layanan. Setelah selesai, lanjutkan dengan `vibe ops-deploy --mode=resume`. Untuk lanjut sekarang, tambahkan --duringMaintenance="<alasan>".',
        hosterOverridden:
          "Rilis berlanjut selama pekerjaan penyedia hosting: {{notices}}. Alasan: {{reason}}",
        rolloutLockUnreachable:
          "Kunci rilis di {{target}} tidak bisa diambil: node tidak terjangkau atau flock tidak tersedia.",
        drainStepFailed:
          "ha-node-drain.sh {{step}} di {{target}} gagal: {{error}}",
        envSyncFailed:
          "Gagal menyalin .env dari Server 1 ke Server 2: {{error}}",
        cleanupSkippedImage:
          "🧹 Pembersihan lokal dilewati karena {{image}} bukan {{allowed}}",
        cleanupListFailed:
          "Pembersihan lokal dilewati karena daftar image untuk {{image}} gagal dimuat: {{error}}",
        cleanupCurrentMissing:
          "Pembersihan image lokal dilewati karena build yang baru dimuat untuk {{image}} tidak ditemukan.",
        cleanupTagFailed: "Gagal menghapus {{ref}} lokal: {{error}}",
        cleanupTagsRemoved:
          "🧹 {{count}} referensi lokal lama untuk {{image}} dihapus ({{tags}})",
        cleanupCachePruned:
          "🧹 Cache build Docker yang tidak dipakai minimal {{hours}} jam dipangkas ({{reclaimed}} ruang dikosongkan)",
        cleanupCacheCapped:
          "🧹 Cache build Docker dipangkas dengan target {{size}} GB ({{reclaimed}} ruang dikosongkan)",
        cleanupCacheFailed: "Gagal memangkas cache build Docker: {{error}}",
        cleanupExportsParked:
          "🧹 {{count}} ekspor build lama dihapus dari {{dir}}",
        cleanupExportFailed:
          "Gagal memindahkan ekspor commit lama {{dir}}: {{error}}",
        diskLow:
          "⚠️ Ruang kosong di {{path}} tinggal {{free}} GB (minimum {{min}} GB). Memangkas image lokal lama dan cache build sebelum memulai ...",
        diskLowNoCleanup:
          "⚠️ Ruang kosong di {{path}} tinggal {{free}} GB (minimum {{min}} GB). Pembersihan nonaktif sehingga penyimpanan bisa penuh saat build.",
        diskAfterPrune:
          "💽 Tersisa {{free}} GB di {{path}} setelah pembersihan",
        diskCheckFailed: "Gagal membaca ruang kosong di {{path}}: {{error}}",
        remoteDiskOk:
          "💽 {{target}} memiliki {{free}} GB ruang kosong sebelum image dimuat",
        remoteDiskLow:
          "⚠️ Ruang kosong di {{target}} tinggal {{free}} GB (minimum {{min}} GB). Menghapus image lama sebelum memuat ...",
        remoteDiskLowNoCleanup:
          "⚠️ Ruang kosong di {{target}} tinggal {{free}} GB (minimum {{min}} GB). remoteCleanup nonaktif sehingga penyimpanan bisa penuh saat image dimuat.",
        remoteDiskAfter:
          "💽 Ruang kosong di {{target}} setelah pembersihan: {{free}} GB",
        remoteListFailed:
          "Pembersihan image di {{target}} dilewati. Tidak ada image yang dihapus: {{error}}",
        remoteTagFailed: "{{target}} gagal menghapus {{ref}}: {{error}}",
        remoteRetained:
          "{{target}} menghapus {{count}} tag image aplikasi lama: {{tags}}",
        gateSkipped:
          "⚠️ Pemeriksaan sebelum penerapan dilewati untuk commit {{sha}} (--skipCheck): {{reason}}",
        gateCached:
          "✅ Commit {{sha}} sudah lolos pemeriksaan sebelum penerapan (penanda cache: {{marker}})",
        gateGenStart:
          "🔍 Memeriksa perubahan pada berkas hasil generator di ekspor commit {{sha}} ...",
        gateGenPassed:
          "✅ Berkas hasil generator sudah mutakhir untuk commit {{sha}}",
        gateGenFailed:
          "Penerapan diblokir. Pemeriksaan vibe gen gagal untuk commit {{sha}}: {{error}}",
        gateGenStale:
          "Penerapan diblokir. Berkas hasil generator di commit {{sha}} sudah usang ({{count}} berkas diubah oleh vibe gen): {{files}}",
        gateCheckStart:
          "🔍 Menjalankan vibe check untuk seluruh repositori pada ekspor commit {{sha}} ...",
        gateCheckPassed:
          "✅ Commit {{sha}} lolos vibe check untuk seluruh repositori",
        gateCheckFailed:
          "Penerapan diblokir. vibe check gagal untuk commit {{sha}}: {{error}}",
        gateCheckIncomplete:
          "Penerapan diblokir. vibe check belum selesai untuk commit {{sha}}: {{error}}",
        gateTestsStart:
          "🧪 Menjalankan pengujian rilis untuk {{sha}}, log di {{dir}} ...",
        gateTestsPassed: "✅ Pengujian rilis lulus untuk commit {{sha}}",
        gateTestsFailed:
          "Deploy diblokir: pengujian rilis gagal untuk commit {{sha}} (log di {{dir}}): {{error}}",
        gateMigrationJournal:
          "Penerapan diblokir. Migrasi di commit {{sha}} tidak cocok dengan journal-nya: {{error}}. Commit drizzle/<tag>.sql bersama drizzle/meta/_journal.json.",
        gateSetupFailed:
          "Penerapan diblokir. Gagal menyiapkan ekspor commit {{sha}} untuk pemeriksaan: {{error}}",
        gateCleanupWarn:
          "⚠️ Peringatan pembersihan setelah pemeriksaan untuk {{dir}}: {{error}}",
        gateMarkerWarn:
          "⚠️ Pemeriksaan {{sha}} berhasil, tetapi gagal menulis penanda cache {{path}}: {{error}}",
        gatePassed: "✅ Commit {{sha}} lolos pemeriksaan sebelum penerapan",
        checkOnlySuccess:
          "✅ Status pemeriksaan commit {{sha}}: {{status}} (pembuatan dan pengiriman image Docker dilewati karena --checkOnly)",
      },
    },
  },
};
