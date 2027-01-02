import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  media: {
    remotePrivateAddress:
      "Alamat ini privat atau lokal, jadi file tidak bisa dimuat. Kirim tautan publik atau unggah filenya.",
    remoteHostUnknown:
      "Situs {{host}} tidak ada, jadi file tidak bisa dimuat. Periksa tautannya.",
    remoteImageMissing:
      "Gambar tidak ditemukan di tautan itu. Unggah gambarnya atau berikan tautan langsung ke file gambar.",
    balanceTooLow:
      "Ini membutuhkan {{cost}} kredit, sedangkan saldonya {{balance}}. Tidak ada yang dibuat dan tidak ada kredit yang dipotong.",
    priceAboveAccepted:
      "Panggilan ini butuh sekitar {{credits}} kredit, lebih dari {{accepted}} kredit yang disetujui. Tidak ada yang ditagih. Tanyakan dulu ke orangnya, lalu panggil lagi dengan batas lebih tinggi.",
    remoteBlocked:
      "Situs itu hanya meloloskan browser dan memblokir unduhan otomatis, jadi tautan ini tidak bisa dimuat. Minta pengguna mengunggah file-nya, atau pakai tautan langsung ke file dari situs yang mengizinkan unduhan.",
    remoteAccessDenied:
      "Server menolak unduhan. Unggah filenya atau kirim tautan publik langsung yang bisa dibuka tanpa masuk.",
    remoteSignInRequired:
      "Tautan ini membuka halaman masuk, jadi file tidak dibagikan secara publik. Minta pengguna mengatur berbagi ke “Siapa saja yang memiliki link” atau mengunggah file-nya.",
    pdfInImageTool:
      "Alat ini memerlukan gambar. Lampirkan PDF ke chat untuk membaca teksnya, atau unggah halaman sebagai gambar untuk memeriksanya.",
    fileUnavailable:
      "File itu tidak tersedia. File sudah dihapus atau berasal dari chat yang tidak dapat Anda buka. Gunakan file dari chat ini atau minta agar diunggah lagi.",
    storedFilesHint:
      "Tidak ada file dengan ID itu di chat ini. File Anda yang tersimpan di sini, dari yang terbaru:\n{{files}}\nSalin salah satu path ini persis.",
    unsupportedImageFormat:
      "Gambar ini berformat {{format}} dan tidak bisa dibaca model gambar. Kirim dalam format PNG, JPEG, GIF, atau WebP.",
  },
  chat: {
    models: {
      descriptions: {
        uncensoredLmV11:
          "Model tanpa sensor buatan Uncensored.ai dilatih dengan buku dan dokumen yang dilarang beredar di internet arus utama. Karena itu, pandangan politiknya kerap berseberangan dengan arus utama. Model lain di kelas ini hanya dilatih ulang agar berhenti menolak, dengan sudut pandang asal yang tetap sama. Cocok untuk membahas politik, menjajaki sudut pandang lain, atau menulis fiksi gelap dan tabu. Adegan tetap utuh, tanpa ceramah moral atau dorongan untuk kembali ke pandangan umum. Mendukung panggilan alat, dengan konteks 64K dan masukan teks saja. Masih eksperimental dan kurang cocok untuk pemrograman. Periksa faktanya karena klaim yang masih diperdebatkan disampaikan dengan nada yang sama seperti fakta mapan.",
        freedomgptLiberty:
          "Model tanpa sensor andalan Age of AI ini memelopori kategori chatbot yang mengutamakan kebebasan berbicara. Dibangun dari bobot terbuka dan disetel untuk menjawab lugas tanpa menggurui. Cepat dan tanggap, dengan konteks 32K. Untuk panggilan alat, pemrograman, dan analisis mendalam, Qwen 3.6 Plus Uncensored lebih andal. Untuk sudut pandang yang berbeda, pilih UncensoredLM.",
        gabAiArya:
          "Asisten tanpa sensor dari Gab ini dirancang untuk menjawab dengan pembatasan minimal dan secara terbuka mengambil posisi politik kanan. Penalarannya baik, konteksnya 131K, dan model ini bisa membaca gambar serta video dan memanggil alat. Pilih jika ingin melihat topik dari sudut pandang tersebut. UncensoredLM juga punya sudut pandangnya sendiri. Kurang andal untuk pemrograman, dan Gab tidak mengungkap model dasarnya.",
        gemini31ProPreviewCustomTools:
          "Pratinjau Gemini 3.1 Pro yang disetel untuk memanggil alat buatan Anda alih-alih beralih ke bash. Dirancang untuk agen pemrograman dan alur kerja yang melibatkan banyak alat. Konteks 1M, dengan masukan teks, gambar, video, dan audio. Gemini 4 Argon adalah pilihan kelas Pro yang lebih baru dengan harga serupa.",
        gemini31FlashImagePreview:
          "Gemini 3.1 Flash Image dari Google, masih dalam pratinjau. Buat dan edit gambar langsung di obrolan, dengan teks dan gambar dalam satu jawaban. Ini model gambar termurah di katalog. Memakai penyaringan konten arus utama, tanpa panggilan alat, dengan konteks 64K. Untuk prompt rumit dan teks yang lebih terbaca di gambar, Nano Banana Pro menawarkan hasil lebih baik dengan harga lebih tinggi. Versi lama. Penggantinya, Nano Banana 2.1, berbiaya sekitar separuh per gambar.",
        gemini31FlashLitePreview:
          "Model hemat Google untuk pemakaian volume tinggi, masih dalam pratinjau. Cocok untuk terjemahan, pemeringkatan, ekstraksi, dan obrolan singkat. Konteks 1M dengan masukan teks, gambar, video, dan audio. Cepat dan murah, dengan kemampuan terbatas untuk penalaran rumit. Harganya masih di bawah penerusnya, Gemini 3.5 Flash Lite.",
        gemini35Flash:
          "Model Flash dari Google dengan kemampuan pemrograman dan penalaran mendekati kelas Pro. Tingkat penalarannya bisa diatur, konteksnya 1M, dan model menerima teks, gambar, video, serta audio. Gemini 3.8 Flash lebih baru dengan harga sekitar separuhnya.",
        gemini3Flash:
          "Gemini 3 Flash pertama dari Google. Cepat dan andal untuk pemrograman serta penalaran sehari-hari, dengan konteks 1M dan masukan teks, gambar, video, serta audio. Masih ekonomis dan lebih murah dari penerusnya. Pilih Gemini 3.8 Flash untuk versi terbaru.",
        deepseekV32:
          "Model berbobot terbuka DeepSeek dari akhir 2025 memakai perhatian jarang untuk menekan biaya konteks panjang. Arsitektur campuran pakar 671B, andal untuk pemrograman dan analisis dengan biaya rendah. Khusus teks. DeepSeek V4.1 Flash lebih baru dan lebih murah.",
        deepseekV4Pro:
          "Model andalan berbobot terbuka dari DeepSeek. Arsitektur campuran pakar dengan 1.6T parameter dan 49B aktif, berlisensi MIT. Cocok untuk penalaran mendalam, pemrograman rumit, analisis seluruh basis kode, dan tugas agen bertahap. Konteks 1M, mendukung panggilan alat, dan khusus teks. Biayanya jauh di bawah Claude Opus 5.5. Untuk pemakaian harian yang murah dan cepat, pilih DeepSeek V4.1 Flash.",
        deepseekV4Flash:
          "Model Flash DeepSeek dengan arsitektur campuran pakar 284B dan konteks 1M. Cepat, andal untuk pemrograman, dan biaya per pesannya nyaris nol. Khusus teks. Penerusnya, DeepSeek V4.1 Flash, berharga sama. Pilih penerusnya jika tidak perlu memakai versi ini secara khusus.",
        gpt55:
          "Mantan model serbaguna andalan OpenAI. Andal untuk penalaran, pemrograman, dan analisis, dengan konteks 1M serta masukan teks dan gambar. Masih mumpuni dengan harga kelas premium. GPT-6.1 Sol kini bisa mengerjakan tugas yang sama dengan biaya jauh lebih rendah. Kurang cocok untuk bermain peran.",
        gpt55Pro:
          "GPT-5.5 kelas Pro dengan penalaran lebih panjang dan komputasi jauh lebih besar untuk masalah rumit dengan konsekuensi besar. Termasuk model termahal di katalog. Pilih bila dampak jawaban keliru lebih besar dari biaya per pesan. GPT-6 Astra lebih baru dengan harga sekitar sepertiganya.",
        gpt54Pro:
          "Varian Pro GPT-5.4 memakai komputasi maksimum untuk penalaran rumit, riset, dan analisis dengan konsekuensi besar. Konteks 1M. Lambat dan termasuk yang termahal di katalog. GPT-6 Astra bisa mengerjakan tugas yang sama dengan harga sekitar sepertiganya.",
        gpt54:
          "Model OpenAI yang membawa kemampuan pemrograman setara Codex ke seri utama GPT. Konteks 1M dengan masukan gambar. Andal untuk dokumen panjang, pemrograman, dan analisis. GPT-6.1 Sol lebih baru, mendapat penilaian satu tingkat lebih tinggi, dan lebih murah per pesan.",
        gpt53Codex:
          "Spesialis pemrograman berbasis agen dari OpenAI, dengan konteks 400K untuk sesi pengembangan panjang yang banyak memakai alat, termasuk refaktor dan debug. Andal menulis kode, tetapi kurang cocok untuk penulisan kreatif dan bermain peran. GPT-6.1 Sol kini bisa menangani pemrograman dan lebih banyak jenis tugas dengan harga serupa.",
        gpt53Chat:
          "GPT-5.3 Chat, pembaruan model percakapan ChatGPT, memberikan jawaban yang lebih akurat dan sesuai konteks, serta jauh lebih jarang menolak atau memberi peringatan yang tidak perlu.",
        gpt52Pro:
          "GPT-5.2 dengan penalaran lebih panjang untuk tugas tersulit, seperti riset mendalam, matematika rumit, dan peninjauan kode yang teliti. Lambat dan sangat mahal. GPT-6 Astra adalah pilihan kelas Pro saat ini dan biayanya jauh di bawah separuh harga.",
        gpt52:
          "Model OpenAI dari akhir 2025 untuk pekerjaan profesional seperti pemrograman, dokumen panjang, dan analisis terstruktur. Konteks 400K dan mendukung masukan gambar. Masih andal, tetapi GPT-6.1 Sol lebih baru dengan harga kurang lebih sama.",
        gpt52_chat:
          "Varian GPT-5.2 bergaya ChatGPT yang menjawab secara percakapan tanpa proses penalaran panjang. Konteks 128K, cocok untuk obrolan sehari-hari dan penulisan draf. Kapasitas konteksnya lebih kecil dari varian lain. GPT-6.1 Terra kini bisa mengerjakan tugas yang sama dengan harga sekitar separuhnya.",
        dolphin3_0_r1_mistral_24b:
          "Dolphin 3.0 R1 Mistral 24B adalah model bahasa besar tanpa sensor berbasis Mistral.",
        dolphinLlama3_70B:
          "Dolphin Llama 3 70B adalah model bahasa besar tanpa sensor berbasis Llama 3.",
        ownServer: "Model di server yang dihubungkan instalasi ini.",
        veniceUncensored:
          "Dolphin Mistral 24B edisi Venice adalah model tanpa sensor buatan Venice. Tingkat penolakannya termasuk yang terendah, cocok untuk fiksi dan obrolan bebas. Bisa membaca gambar, dengan konteks 128K dan biaya rendah. Penyetelannya menghapus penolakan, sementara sudut pandang Mistral tetap terlihat saat membahas politik atau menulis adegan paling gelap. Untuk sudut pandang lain, pilih UncensoredLM. Untuk pemrograman dan analisis berat, Qwen 3.6 Plus Uncensored lebih andal.",
        veniceUncensoredRoleplay:
          "Model 24B dari Venice untuk bermain peran, dilatih ulang agar tidak menolak permintaan. Karakter tetap konsisten sepanjang alur cerita, tanpa mendadak menggurui. Membaca gambar dengan konteks 128K. Sudut pandang model dasar tetap berlaku. UncensoredLM lebih leluasa untuk tema paling gelap dan tabu, sementara model ini unggul untuk alur panjang dan masukan gambar. Cocok sebagai pendongeng. Gunakan model lain untuk analisis atau pemrograman.",
        gemma4Uncensored:
          "Gemma 4 26B dari Google memakai arsitektur campuran pakar. Venice menyediakan versi tanpa sensor yang cepat dan murah, dengan konteks 256K, pembacaan gambar, dan panggilan alat. Penolakan dihapus, tetapi pelatihan dan sudut pandang Google tetap terlihat ketika model menjawab topik hangat. GLM 5.3 Flash Uncensored menangani penalaran yang lebih rumit tanpa menolak dengan biaya sedikit lebih tinggi.",
        qwen36PlusUncensored:
          "Qwen 3.6 Plus, model penalaran Alibaba, tersedia di Venice dengan perilaku penolakan yang sudah dihapus. Termasuk yang paling andal untuk pemrograman dan analisis di jajaran tanpa sensor. Membaca gambar dan memanggil alat, dengan konteks 256K. Pelatihan dan sudut pandang Qwen tetap sama. Untuk pandangan politik berbeda, pilih UncensoredLM. Biayanya di atas model Flash. GLM 5.3 Uncensored juga andal, dengan konteks 1M dan masukan teks saja.",
        glm47FlashHeretic:
          "GLM 4.7 Flash yang sudah melalui ablasi untuk menghapus perilaku menolak. Responsnya cepat dan murah per pesan, mendukung panggilan alat, serta cocok untuk obrolan tanpa sensor dan penulisan kreatif. Pelatihan dan sudut pandangnya tetap mengikuti GLM dasar. Kurang cocok untuk analisis mendalam. GLM 5.3 Flash Uncensored adalah pilihan tanpa sensor yang lebih baru dan lebih cerdas dengan biaya sedikit lebih tinggi.",
        mimoV26FlashAbliterated:
          "MiMo V2.6 Flash dari Xiaomi dengan arah penolakan yang dihapus lewat ablasi. Cepat, membaca gambar, dan memanggil alat dengan konteks 1M. Cocok untuk pemakaian tanpa sensor dalam volume tinggi. Kecepatan diutamakan sehingga penalarannya kurang mendalam. Sudut pandang model dasar tetap berlaku. Harganya lebih dari dua kali GLM 5.3 Flash Uncensored, yang menangani tugas serupa.",
        glm54Obliteratus:
          "Varian GLM tanpa sensor dari Obliteratus untuk menalar tentang kode dan gambar. Model ini dapat memakai alat dan menyesuaikan tingkat penalarannya.",
        museGlimmer15Abliterated:
          "Varian Muse tanpa sensor dari UncensoredLabs untuk menulis dan mengembangkan ide. Model ini membaca gambar dan dapat memakai alat.",
        glm54UncensoredPromo: "Penawaran gratis telah berakhir.",
        cyberSeek1214:
          "Model tanpa sensor dari DealignAI, build 14 Desember, untuk peninjauan kode defensif. Model ini dapat menelaah tangkapan layar, menjelaskan kode, dan menyajikan temuan terstruktur.",
        hy41FlashUncensored:
          "Model teks tanpa sensor berbasis Tencent yang dihosting Lyber. Cocok untuk percakapan singkat dan pemanggilan alat.",
        mistral5NanoAbliterated:
          "Varian Mistral tanpa sensor dari UncensoredLabs untuk membuat draf cepat dan menjawab pertanyaan tentang gambar. Model ini dapat menalar dan memakai alat.",
        glm54Abliterated:
          "Versi GLM terpisah yang dimodifikasi dengan ablasi untuk percakapan panjang dan peninjauan kode. Model ini menerima gambar dan memakai alat.",
        arlen1:
          "Model tanpa sensor dari Abliteration yang berbasis Kimi untuk pekerjaan rekayasa berdurasi panjang. Model ini membaca diagram, menganalisis kode, dan memakai alat.",
        deepSeek1214Arnict:
          "Varian independen tanpa sensor dari Arnict, build 14 Desember, untuk jawaban langsung. Model ini membaca gambar dan memakai alat dengan mode penalaran nonaktif.",
        deepSeek1214ArnictThinking:
          "Varian independen tanpa sensor dari Arnict, build 14 Desember, dengan mode penalaran aktif. Model ini membaca gambar dan memakai alat.",
        qwen3CoderNextTee:
          "Asisten pemrograman dengan input teks dan pemanggilan alat. NanoGPT memverifikasi enklave perangkat keras sebelum mengirim permintaan.",
        mistralNemoTee:
          "Asisten teks ringan untuk instruksi sehari-hari dan pemanggilan alat. NanoGPT memverifikasi enklave perangkat keras sebelum mengirim permintaan.",
        qwen3Vl30bTee:
          "Model instruksi untuk tangkapan layar, dokumen, dan pemanggilan alat. NanoGPT memverifikasi enklave perangkat keras sebelum mengirim permintaan.",
        kimiK32Flash:
          "Model penalaran cepat untuk teks, gambar, dan video. Model ini dapat memakai alat saat menganalisis materi visual.",
        ling33Flash:
          "Model penalaran untuk percakapan panjang, kode, dan pertanyaan tentang gambar. Mode penalaran aktif secara bawaan dan dapat dimatikan.",
        hy41Flash:
          "Model cepat dari Tencent untuk pertanyaan tentang gambar, penalaran, dan pemanggilan alat.",
        hy41FlashTee:
          "Model penalaran Tencent yang membaca gambar dan memakai alat. NanoGPT memverifikasi enklave perangkat keras sebelum mengirim permintaan.",
        claudeOpus56:
          "Model unggulan Anthropic untuk penalaran kompleks, peninjauan kode, dan tugas panjang dengan alat. Model ini menerima teks dan gambar.",
        claudeSonnet56:
          "Model Anthropic untuk menulis, membuat kode, dan bekerja dengan alat sehari-hari. Model ini menerima teks dan gambar.",
        glm54Uncensored:
          "GLM 5.4, andalan terbaru Z.ai, tanpa penolakan. Kode, tulisan panjang, analisis, dan tool, serta bernalar sebelum menjawab. Bisa membaca gambar, konteks 1M. Lebih mahal daripada GLM 5.3 Uncensored yang hanya membaca teks. Untuk pandangan politik yang melawan arus utama, pakai UncensoredLM.",
        glm53Uncensored:
          "GLM 5.3 versi penuh dari Z.AI dengan perilaku penolakan yang dihapus. Salah satu model andalan tanpa sensor untuk pemrograman, tulisan panjang, analisis, dan panggilan alat. Konteks 1M. Sudut pandang model dasar tetap terbawa dalam jawaban politik. Untuk pandangan politik di luar arus utama, pilih UncensoredLM. Khusus teks, masih eksperimental, dan lebih lambat dari model Flash. GLM 5.3 Flash Uncensored lebih murah dan cepat untuk pemakaian sehari-hari.",
        glm53FlashUncensored:
          "GLM 5.3 Flash dari Z.AI adalah model campuran pakar 320B dengan perilaku penolakan yang sudah dihapus. Cepat, murah, bisa membaca gambar dan memanggil alat, dengan konteks 1M. Cocok untuk pemakaian tanpa sensor sehari-hari. Jawabannya tetap mengikuti pelatihan dan sudut pandang GLM dasar, termasuk soal politik. UncensoredLM menawarkan sudut pandang lain. Untuk penalaran tersulit, pilih GLM 5.3 Uncensored versi penuh.",
        veniceLustifyV8:
          "Checkpoint SDXL di Venice.ai ini disetel untuk menghasilkan gambar dewasa fotorealistis. Tanpa sensor, tanpa pengaburan dan tanpa penolakan. Termasuk model gambar termurah yang kami tawarkan. Fokus pada tubuh dan kulit. Kemampuannya terbatas untuk teks dalam gambar, adegan rumit, dan ragam gaya seni. Chroma menawarkan pilihan gaya yang lebih luas.",
        veniceChroma:
          "Model berbobot terbuka berbasis FLUX.1 schnell ini dilatih ulang agar bisa digunakan tanpa sensor dan tersedia di Venice.ai. Menangani prompt panjang, beragam gaya seni, dan konten eksplisit dengan biaya rendah per gambar. Untuk ketelanjangan fotorealistis, Lustify v8 lebih khusus. Model ini hanya menerima teks. Untuk mengedit gambar yang sudah ada, pilih Qwen Edit Uncensored.",
        veniceQwenEdit:
          "Editor gambar tanpa sensor di Venice.ai, berbasis model penyuntingan gambar Qwen dari Alibaba. Berikan gambar referensi dan instruksi untuk mengganti elemen, gaya, atau pakaian, atau mengubah adegan. Tanpa pengaburan dan penolakan. Biayanya lebih tinggi dari Chroma atau Lustify v8, yang hanya membuat gambar dari teks.",
        veniceFireredImageEdit:
          "Editor gambar berbasis prompt di Venice.ai. Jelaskan bagian yang ingin diubah, dan model akan membiarkan bagian lainnya tetap utuh. Termasuk kelas tanpa sensor, tanpa penolakan. Qwen Edit Uncensored punya label khusus untuk konten eksplisit. Harganya sama dengan Qwen Edit. Untuk edit yang sulit, coba keduanya.",
        claudeOpus45:
          "Opus dari Anthropic rilisan November 2025. Pada masanya, model ini unggul untuk pemrograman dan tugas agen serta menjadi Opus pertama dengan harga jauh lebih rendah. Kuat untuk penulisan yang cermat dan kode rumit, dengan konteks 200K. Berhati-hati pada topik kontroversial. Claude Opus 5.5 lebih baru dan murah.",
        claudeOpus46:
          "Opus dari Anthropic rilisan Februari 2026, sekaligus Opus pertama dengan konteks 1M. Andal untuk sesi pemrograman berbasis agen yang panjang, analisis mendalam, dan penulisan cermat. Harganya premium, memakai penyaringan konten arus utama, dan berhati-hati pada topik kontroversial. Claude Opus 5.5 lebih baru dan murah.",
        claudeOpus47:
          "Opus rilisan 2026 di antara versi 4.6 dan 4.8. Cocok untuk penalaran mendalam, pemrograman kompleks, dan tulisan panjang, dengan konteks 1M. Harganya premium dan model berhati-hati pada topik kontroversial. Penerusnya, Claude Opus 5.5, lebih murah per pesan.",
        claudeOpus48:
          "Rilisan terakhir Opus 4. Mendukung tugas agen jangka panjang, pemrograman kompleks, dan keluaran yang sangat panjang, dengan konteks 1M dan masukan gambar. Harganya premium, memakai penyaringan konten arus utama, dan berhati-hati pada topik kontroversial. Claude Opus 5.5 lebih baru dan murah.",
        claudeSonnet46:
          "Sonnet dari Anthropic rilisan awal 2026 meningkatkan kemampuan pemrograman, tugas agen, dan pekerjaan kantor dibanding 4.5. Konteks 1M. Memakai penyaringan konten arus utama dan berhati-hati pada topik kontroversial. Penerusnya, Claude Sonnet 5.5, lebih murah per pesan.",
        claudeHaiku45:
          "Model kecil Anthropic rilisan Oktober 2025. Cepat untuk pemrograman sehari-hari dan membaca gambar, dengan konteks 200K. Memakai penyaringan konten arus utama dan berhati-hati pada topik kontroversial. Claude Haiku 5.5 kini berharga sekitar sepersepuluhnya.",
        glm5_1:
          "Model pemrograman dari Z.AI untuk pekerjaan panjang yang, menurut pembuatnya, dapat mengerjakan satu tugas selama berjam-jam. Andal untuk perencanaan, pemrograman, dan tugas agen bertahap. Khusus teks, dengan konteks 200K dan kebijakan konten yang longgar. GLM-5.3 lebih baru dan jauh lebih murah, dengan kemampuan satu tingkat di bawahnya. Kimi K3 adalah pilihan terbuka yang lebih andal saat ini.",
        glm5: "Model andalan berbobot terbuka dari Z.AI, dirilis awal 2026 untuk merancang sistem dan menjalankan alur kerja agen jangka panjang. Andal dalam penalaran dan pemrograman, khusus teks, dengan konteks 200K dan kebijakan konten yang longgar. GLM-5.3 lebih baru dan jauh lebih murah dengan kemampuan penalaran satu tingkat di bawahnya. Kimi K3 adalah alternatif terbuka yang lebih andal.",
        glm5Turbo:
          "Varian GLM-5 yang lebih cepat, disetel untuk tugas agen berulang. Inferensinya cepat, bisa mengurai tugas dengan rapi, dan stabil dalam sesi panjang. Cocok untuk otomatisasi yang banyak memakai alat. Khusus teks, dengan konteks 200K dan kebijakan konten yang longgar. GLM-5.3 kini bisa mengerjakan tugas serupa dengan harga jauh lebih murah.",
        glm46:
          "Rilisan Z.AI dari September 2025 yang memperbesar konteks menjadi 200K serta meningkatkan kemampuan pemrograman dan tugas agen. Masih cocok untuk berbagai pekerjaan dalam dua bahasa. Khusus teks, dengan kebijakan konten yang longgar. GLM-5.3 lebih baru dan murah.",
        glm47:
          "Rilisan Z.AI dari Desember 2025 ini serbaguna dalam bahasa Tionghoa dan Inggris, dengan kemampuan pemrograman dan penalaran lebih baik dari 4.6. Cocok untuk obrolan, analisis, dan tugas agen. Khusus teks, dengan konteks 200K dan kebijakan konten yang longgar. GLM-5.3 lebih baru dengan harga sekitar seperempatnya.",
        glm47Flash:
          "GLM 4.7 versi kecil dan cepat, termasuk model termurah di katalog. Cocok untuk obrolan singkat, panggilan alat sederhana, dan pemrosesan teks massal. Konteks 200K, dengan kemampuan terbatas untuk penalaran mendalam. GLM-5.3 Flash lebih baru dengan harga sekitar dua kali lipat.",
        kimiK2:
          "Model berbobot terbuka dari Moonshot AI rilisan Juli 2025. Arsitektur campuran pakar 1T parameter yang dikenal karena kemampuan agen memakai alat dan menulis kode. Cepat, khusus teks, dengan konteks 262K dan kebijakan konten yang longgar. Tanpa mode penalaran. Kimi K3 adalah model andalan yang lebih baru dengan harga sekitar dua kali lipat.",
        kimiK2_5:
          "Kimi dari Moonshot rilisan Januari 2026. Kemampuan multimodalnya mendukung masukan gambar. Andal untuk pemrograman dengan konteks panjang, mengubah tangkapan layar menjadi kode, dan menulis kreatif. Konteks 262K dengan aturan konten yang longgar. Kimi K3 lebih baru dengan harga sekitar dua kali lipat.",
        kimiK2_6:
          "Kimi K2.6 dari Moonshot ditujukan untuk pemrograman jangka panjang, membuat antarmuka dari prompt atau tangkapan layar, dan menjalankan banyak subagen secara paralel. Cepat dan cerdas, dengan masukan gambar, konteks 262K, dan kebijakan konten yang longgar. Kimi K3 lebih baru dengan harga lebih tinggi.",
        claudeSonnet45:
          "Sonnet dari Anthropic rilisan September 2025, dikenal andal untuk pemrograman dan sesi agen otonom yang panjang. Masih cocok untuk menulis teks dan kode, dengan konteks 1M di sini. Berhati-hati pada topik kontroversial dan kurang cocok untuk bermain peran. Claude Sonnet 5.5 lebih baru dan murah per pesan.",
        grok4:
          "Model andalan xAI rilisan Juli 2025 ini selalu melakukan penalaran sebelum menjawab. Andal untuk matematika, sains, dan analisis, dengan aturan konten lebih longgar dari kebanyakan model arus utama. Lebih lambat dari model obrolan biasa. Grok 4.7 adalah versi Grok saat ini dengan harga lebih tinggi.",
        grok4Fast:
          "Grok versi lama dari xAI yang mengutamakan kecepatan. Sejak xAI menghentikan kelas Fast yang murah, nama ini merujuk pada Grok 4.3 dengan harga Grok 4.3. Bisa membaca gambar dan memanggil alat, dengan konteks 1M serta kebijakan konten yang longgar. Penerusnya, Grok 4.7, bernalar lebih mendalam dengan biaya keluaran sekitar dua kali lipat. Untuk obrolan cepat dan murah, MiniMax M3.1 Flash atau DeepSeek V4.1 Flash jauh lebih hemat.",
        grok43:
          "Versi lanjutan Grok 4 untuk alur kerja agen dan riset mendalam. Penalaran selalu aktif, dengan konteks 1M, panggilan alat, masukan gambar, dan kebijakan konten yang longgar. Harganya sama dengan Grok 4 dan lebih murah dari Grok 4.7, versi yang lebih baru.",
        grok420Beta:
          "Mantan model andalan xAI, dengan konteks 2M, panggilan alat oleh agen, dan masukan gambar. Cocok untuk dokumen berukuran besar dan tugas agen yang panjang, dengan aturan konten yang longgar. Grok 4.7 lebih baru dengan harga lebih tinggi.",
        gpt5Pro:
          "GPT-5 dengan penalaran lebih panjang, diperkenalkan OpenAI pada 2025 untuk pertanyaan tersulit. Teliti, tetapi lambat dan sangat mahal untuk generasi lama. GPT-6 Astra merupakan pilihan kelas Pro yang lebih baru dengan harga lebih rendah.",
        gpt5Codex:
          "GPT-5 Codex adalah model khusus dari OpenAI dengan kemampuan pemrograman dan pengerjaan tugas teknis tingkat lanjut.",
        gpt51Codex:
          "GPT-5.1 disetel untuk pemrograman berbasis agen di Codex dari OpenAI. Cocok untuk siklus panjang mengedit, menjalankan, dan memperbaiki kode pada repositori, dengan konteks 400K. Harganya masuk akal untuk pemrograman. Kurang cocok untuk obrolan bebas atau menulis. GPT-6.1 Sol adalah penerus yang lebih andal.",
        gpt51:
          "Pembaruan GPT-5 dari OpenAI pada November 2025. Penalarannya menyesuaikan tingkat kesulitan, dengan nada percakapan yang lebih hangat. Masih serbaguna, dengan konteks 400K dan masukan gambar. GPT-6.1 Sol lebih baru dan akurat dengan biaya sedikit lebih tinggi per pesan.",
        gpt5: "Model andalan OpenAI rilisan Agustus 2025 ini memadukan jawaban cepat dan penalaran mendalam. Masih serbaguna untuk obrolan, penulisan, dan pemrograman, dengan konteks 400K dan masukan gambar. GPT-6.1 Sol adalah pilihan OpenAI saat ini. Modelnya lebih baru dan andal dengan biaya sedikit lebih tinggi per pesan.",
        gpt54Mini:
          "Versi GPT-5.4 yang lebih kecil dan murah, dengan kemampuan penalaran, pemrograman, dan penggunaan alat yang baik. Konteks 400K dengan masukan gambar. Cocok untuk obrolan volume tinggi dan tugas subagen. GPT-6 Luna lebih baru dan jauh lebih murah per pesan, dengan penyetelan yang mengutamakan kecepatan.",
        gpt54Nano:
          "Varian terkecil GPT-5.4 dari OpenAI untuk klasifikasi, ekstraksi data, dan panggilan subagen yang cepat. Murah, tanggap, bisa memanggil alat dan membaca gambar. Kurang cocok untuk analisis mendalam. GPT-6 Luna lebih baru dan lebih murah.",
        gpt5Mini:
          "GPT-5 versi ringkas untuk tugas sehari-hari yang cepat, seperti jawaban singkat, rangkuman, dan panggilan alat sederhana. Konteks 400K. Murah dan cepat, dengan kemampuan terbatas untuk analisis mendalam. GPT-6 Luna lebih baru dan berharga sekitar sepertiganya.",
        gpt5Nano:
          "GPT-5 terkecil dari OpenAI dan masih termasuk model termurah di katalog. Cocok untuk klasifikasi, pelabelan, dan balasan singkat dalam volume tinggi. Kurang cocok untuk pemrograman atau analisis mendalam. GPT-6 Luna adalah model hemat yang lebih baru dengan harga sedikit lebih tinggi.",
        gptOss120b:
          "Model berbobot terbuka dari OpenAI memakai arsitektur campuran pakar dengan total 117B parameter dan lisensi Apache 2.0. Andal untuk penalaran dan pemrograman dengan biaya rendah. Khusus teks, bisa memanggil alat, dengan konteks 131K. Aturan kontennya lebih longgar dari GPT-6, dan tetap punya batasan. GLM-5.3 berharga kurang lebih sama dengan konteks 1M.",
        kimiK2Thinking:
          "Kimi K2 versi penalaran dari November 2025. Dirancang untuk menjaga alur penalaran selama ratusan panggilan alat beruntun. Cocok untuk riset dan tugas agen bertahap dengan harga murah dan kebijakan konten yang longgar. Khusus teks dan lebih lambat dari K2 biasa. Kimi K3 adalah pilihan yang lebih baru.",
        minimaxM27:
          "Model MiniMax untuk tugas agen seperti debug, pemodelan keuangan, pembuatan dokumen, dan alur kerja multiagen. Penalarannya baik, harganya rendah, khusus teks, dengan konteks 196K dan kebijakan konten yang longgar. Penerusnya, MiniMax M3.1 Flash, lebih andal, multimodal, berkonteks 1M, dan lebih murah.",
        mimoV2Pro:
          "Model andalan Xiaomi dalam seri MiMo V2. Dirancang untuk mengoordinasikan agen dan menjalankan alur kerja teknis yang panjang. Penalaran dan pemrograman andal dengan harga rendah. Khusus teks, dengan konteks 1M dan kebijakan konten yang longgar. MiMo V2.6 Pro lebih baru dan sedikit lebih murah.",
        glm45Air:
          "GLM 4.5 versi ringan memakai arsitektur campuran pakar 106B dengan hanya 12B parameter aktif, sehingga jawabannya cepat dan murah. Cocok untuk obrolan santai dan tugas sederhana. Khusus teks, dengan konteks 128K. Kemampuan penalarannya tertinggal. GLM-5.3 Flash lebih baru dan murah.",
        glm45v:
          "Model visi dari Z.AI berbasis GLM-4.5-Air, dengan arsitektur campuran pakar 106B. Bisa membaca tangkapan layar, bagan, dan foto, serta mengobrol dan memanggil alat. Konteksnya hanya 64K dan kemampuan penalarannya tertinggal. GLM-5.3 Flash adalah pilihan Z.AI yang lebih baru dan murah.",
        geminiFlash25Lite:
          "Gemini termurah Google pada 2025, dengan biaya rendah per pesan dan konteks 1M. Mendukung masukan teks, gambar, video, dan audio. Cocok untuk pelabelan massal, terjemahan, serta jawaban pendek. Penalarannya terbatas. Gemini 3.5 Flash Lite lebih baru, tetapi biayanya hampir empat kali lipat.",
        geminiFlash25Flash:
          "Flash dengan penalaran hibrida dari Google rilisan 2025. Anggaran komputasi untuk penalaran bisa diatur. Konteks 1M dengan masukan teks, gambar, video, dan audio. Masih murah dan cepat untuk rangkuman serta obrolan sehari-hari. Gemini 3.8 Flash lebih baru dan cerdas, dengan biaya sekitar dua kali lipat.",
        geminiFlash25Pro:
          "Model penalaran Google rilisan 2025 dengan konteks 1M. Pada masanya, unggul untuk analisis dokumen panjang dan pemrograman. Kini tertinggal satu generasi. Gemini 4 Argon adalah pilihan kelas Pro saat ini dengan harga sedikit lebih tinggi.",
        deepseekV31:
          "Model hibrida DeepSeek rilisan Agustus 2025 yang bisa beralih antara jawaban cepat dan penalaran bertahap. Andal untuk pemrograman dengan biaya rendah, berkat arsitektur campuran pakar 671B berbobot terbuka. Khusus teks. DeepSeek V4.1 Flash lebih baru dengan harga sekitar sepertiganya.",
        deepseekR1:
          "Model penalaran berbobot terbuka dari Januari 2025 menunjukkan bahwa alur penalaran yang bisa dilihat pengguna tidak harus mahal. Masih andal untuk matematika dan logika. Jawabannya lambat dan bertele-tele, serta berhati-hati ketika membahas topik politik yang dianggap sensitif oleh Tiongkok. DeepSeek V4.1 Flash lebih baru dan jauh lebih murah.",
        qwen3235bFree:
          "Qwen3 235B, model berbobot terbuka dari Alibaba, memakai arsitektur campuran pakar dengan 22B parameter aktif. Andal untuk pemrograman dan penalaran dengan biaya rendah, mendukung panggilan alat dengan konteks 131K. Khusus teks dan tertinggal satu generasi. Qwen 3.8 Flash lebih baru, bisa membaca gambar, dan harganya kurang lebih sama.",
        deepseekR1Distill:
          "Model kecil berbasis Qwen yang dihasilkan lewat distilasi DeepSeek R1 untuk penalaran bertahap dengan biaya rendah. Khusus teks dengan konteks 32K. Kini sudah tidak tersedia dari penyedia mana pun. Penerusnya, DeepSeek V4.1 Flash, lebih cerdas, bisa membaca gambar, punya konteks 1M, dan biayanya masih nyaris nol.",
        qwen257b:
          "Model kecil 7B berbobot terbuka dari Alibaba rilisan 2024. Cepat dan murah untuk obrolan sederhana, menulis ulang teks pendek, dan terjemahan dasar. Konteks 32K. Kemampuan pemrograman dan analisisnya tertinggal. Qwen 3.8 Flash adalah pilihan Alibaba yang lebih baru dan cerdas dengan harga sedikit lebih tinggi.",
        fluxPro:
          "Model teks ke gambar dari generasi FLUX.1 buatan Black Forest Labs. Komposisi rapi, hasil cepat, dan mengikuti prompt dengan baik. Hanya menerima teks. Untuk mengedit dengan gambar referensi, FLUX.2 Pro bisa melakukannya dengan biaya sekitar separuhnya. Pilih model ini jika prompt Anda sudah disesuaikan untuknya.",
        flux2Max:
          "Kelas tertinggi dalam seri FLUX.2 dari Black Forest Labs. Membuat gambar dari teks atau mengeditnya dari referensi, dengan detail dan konsistensi terbaik dalam seri ini. Harganya premium, beberapa kali lipat dari FLUX.2 Pro. Cocok untuk gambar utama dan edit rumit dengan banyak referensi. Untuk tugas harian, FLUX.2 Pro sudah memadai dengan biaya lebih rendah. Versi lama. Penggantinya, FLUX.3, memberi hasil lebih tajam dengan biaya lebih rendah per gambar.",
        flux2Klein4b:
          "FLUX.2 Klein 4B adalah model gambar tercepat dan paling hemat dari Black Forest Labs, dioptimalkan untuk pemrosesan volume tinggi. Versi lama. Penggantinya adalah FLUX.3 Klein.",
        riverflowV2Pro:
          "Riverflow V2 Pro adalah model gambar tercanggih dari Sourceful, dengan kontrol terperinci dan perenderan teks yang presisi.",
        riverflowV2Fast:
          "Riverflow V2 Fast adalah model pembuat gambar tercepat dari Sourceful, dioptimalkan untuk penggunaan produksi dan alur kerja yang menuntut latensi rendah.",
        riverflowV2MaxPreview:
          "Riverflow V2 Max Preview adalah varian pratinjau tercanggih dari Sourceful yang menggabungkan pembuatan gambar dari teks dan dari gambar. Versi lama. Penyedia menghentikan pratinjau ini. Gunakan Riverflow V2 Pro.",
        riverflowV2StandardPreview:
          "Riverflow V2 Standard Preview adalah varian pratinjau standar dari Sourceful yang menggabungkan pembuatan gambar dari teks dan dari gambar, dengan kemampuan di atas seri Riverflow 1. Versi lama. Penyedia menghentikan pratinjau ini. Gunakan Riverflow V2 Pro.",
        riverflowV2FastPreview:
          "Riverflow V2 Fast Preview adalah varian pratinjau tercepat dari Sourceful. Menggabungkan pembuatan gambar dari teks dan dari gambar dengan harga terendah. Versi lama. Penyedia menghentikan pratinjau ini. Gunakan Riverflow V2 Fast.",
        flux2Flex:
          "FLUX.2 Flex adalah model gambar dari Black Forest Labs yang menangani perenderan teks kompleks, tipografi, dan penyuntingan dengan banyak referensi dalam satu arsitektur.",
        flux2Pro:
          "FLUX.2 dari Black Forest Labs untuk membuat dan mengedit gambar. Mendukung teks dan gambar referensi, menjaga konsistensi karakter atau produk di berbagai gambar, dan menangani prompt panjang. Harganya menengah. Aturan kontennya lebih longgar dari Imagen 4. Untuk konten eksplisit, gunakan Chroma atau Lustify v8. Pilih FLUX.2 Max jika detail sangat penting.",
        gemini3ProImagePreview:
          "Gemini 3 Pro Image dari Google, masih dalam pratinjau. Varian Nano Banana yang lebih mumpuni ini mengikuti prompt rumit dengan lebih baik, membuat teks dalam gambar terbaca jelas, dan bisa mengedit gambar yang Anda unggah. Menggunakan penyaringan konten arus utama, tanpa panggilan alat, dengan konteks 64K. Harganya beberapa kali lipat dari Nano Banana. Pilih saat kualitas gambar penting.",
        gpt5ImageMini:
          "GPT-5 Image Mini dari OpenAI menggabungkan kemampuan bahasa GPT-5 Mini serta pembuatan dan penyuntingan gambar dalam satu obrolan. Bisa membaca gambar dengan konteks 400K. Memakai penyaringan konten arus utama, tanpa panggilan alat. Lebih mahal dari Nano Banana dengan harga mendekati Nano Banana Pro. Bandingkan hasil keduanya dengan prompt Anda. Versi lama. OpenRouter menghentikannya pada 1 Desember 2026. Gunakan Nano Banana 2.1 di obrolan, atau GPT Image 2.6 Flare untuk kualitas gambar dari OpenAI.",
        gpt5Image:
          "GPT-5 dipasangkan dengan pembuat gambar OpenAI. Mengobrol, membuat, dan mengedit gambar dalam satu percakapan dengan masukan gambar. Cocok untuk menyempurnakan visual lewat instruksi sederhana. Tanpa panggilan alat, dengan biaya per pesan tinggi. GPT-5 Image Mini lebih murah. Nano Banana Pro juga layak dibandingkan.",
        gpt54Image2:
          "Menggabungkan penalaran GPT-5.4 dan pembuatan gambar GPT Image 2. Beralih dari analisis atau kode ke gambar jadi dalam satu obrolan. Model ini juga bisa membaca gambar. Tanpa panggilan alat, dengan biaya tinggi. GPT-5 Image Mini jauh lebih murah. Nano Banana dan Nano Banana Pro juga termasuk pilihan gambar saat ini.",
        seedream45:
          "Model ByteDance untuk membuat dan mengedit gambar. Andal membuat potret, menjaga konsistensi subjek, dan menggabungkan beberapa gambar menjadi satu adegan. Harganya menengah, mendekati FLUX.2 Pro. Aturan kontennya lebih longgar dari model arus utama dan masih membatasi konten eksplisit. Coba jika hasil FLUX.2 Pro belum sesuai. Versi lama. Penggantinya, Seedream 5.5, berharga separuhnya.",
        cassetteMusic:
          "CassetteAI Music mengubah teks menjadi musik dengan cepat lewat Fal.ai, dengan durasi klip hingga tiga menit.",
        musicgenStereo:
          "MusicGen Stereo adalah versi stereo dari MusicGen, model sumber terbuka dari Meta. Tentukan genre, suasana, serta instrumen lewat prompt teks untuk membuat musik instrumental. Tanpa vokal atau lirik. Murah dan cocok untuk musik latar serta loop. Untuk lagu dengan vokal, gunakan ElevenLabs Music atau Sonauto Song.",
        modelsLabMusicGen:
          "Model teks ke musik buatan ModelsLab, dengan keluaran MP3, WAV, atau FLAC. Buat musik latar dan jingle lewat prompt. Biayanya beberapa kali lipat dari Lyria 3 atau MusicGen Stereo. Model dasarnya tidak terdokumentasi. Coba Lyria 3 dulu untuk hasil yang baik dengan harga lebih rendah.",
        modelsLabElevenlabsMusic:
          "Model musik dari ElevenLabs. Buat lagu utuh dengan vokal dan lirik dalam beberapa bahasa atau musik instrumental sesuai prompt. Penyaringan konten arus utama berlaku. Harganya termasuk tinggi untuk model musik. Cocok untuk lagu dengan produksi rapi yang siap diputar di radio. Untuk lagu utuh dengan vokal yang lebih murah, coba Sonauto Song.",
        modelsLabSonautoSong:
          "Model pembuat lagu dari Sonauto. Buat lagu utuh dengan vokal dan lirik dalam beragam genre dengan harga rendah. Aturan kontennya lebih longgar dari ElevenLabs. Kerapian hasilnya bervariasi. Untuk hasil pencampuran audio yang lebih bersih, pilih ElevenLabs Music atau Lyria 3 Pro Preview dengan harga lebih tinggi.",
        modelsLabLyria3:
          "Lyria 3 dari Google membuat musik orisinal berdurasi sekitar 30 detik dari prompt teks, dengan kualitas produksi tinggi dan biaya rendah. Penyaringan konten Google berlaku. Untuk membuat lagu utuh, gunakan Lyria 3 Pro Preview.",
        modelsLabWan27T2V:
          "Model video Wan 2.7 dari Alibaba. Buat klip hingga 10 detik (15 lewat ModelsLab) dengan resolusi hingga 1080p, berbagai rasio aspek, dan audio bawaan. Anda juga bisa menentukan bingkai awal dan akhir. Biaya per detiknya menengah. Untuk uji coba yang lebih murah, pilih Seedance 1.5 Pro. Untuk realisme terbaik, pilih Veo 3.1. Versi lama. Penggantinya, Wan 3.0, berharga sama pada 720p dan mendukung klip hingga 30 detik.",
        modelsLabWan26I2V:
          "Wan 2.6 dari Alibaba membuat video dari bingkai awal yang Anda berikan, lengkap dengan audio bawaan. Buat klip 5 atau 10 detik dalam resolusi 720p atau 1080p, dengan orientasi lanskap atau potret. Harga per detiknya kurang lebih sama dengan Wan 2.7. Pilih Wan 2.7 T2V untuk menyediakan bingkai akhir atau memilih lebih banyak rasio aspek.",
        modelsLabWan26I2VFlash:
          "Varian cepat Wan 2.6 untuk membuat video dari gambar. Ubah gambar diam menjadi klip 5 atau 10 detik pada 720p atau 1080p dengan waktu tunggu lebih singkat. Harga per detiknya sama dengan Wan 2.6 I2V standar. Pilih versi standar jika perlu audio bawaan karena fitur itu belum tercantum untuk varian cepat.",
        modelsLabOmnihuman15:
          "OmniHuman 1.5 dari ByteDance menganimasikan orang dari satu foto mengikuti trek audio, mulai dari berbicara dan bernyanyi hingga membuat gestur. Khusus untuk avatar dan sulih suara. Biaya per detiknya lebih tinggi dari kebanyakan model video kelas menengah. Untuk adegan tanpa orang yang sedang berbicara, pilih Kling 3.0 atau Wan 2.7.",
        modelsLabSeedance15Pro:
          "Seedance 1.5 Pro dari ByteDance tersedia lewat layanan cloud BytePlus. Mengubah teks menjadi video dengan audio bawaan, dari 480p hingga 1080p, dengan orientasi lanskap atau potret. Termasuk yang termurah per klip, dan biaya 480p separuh dari tarif 720p. Cocok untuk menguji ide dan membuat banyak klip. Pilih Seedance 2.0 untuk kontrol bingkai, konsistensi, dan dukungan 4K.",
        modelsLabVeo31:
          "Model video andalan Google menawarkan hasil realistis bergaya sinema, dengan audio bawaan yang mencakup dialog dan efek suara. Klip berdurasi 4 sampai 8 detik dengan resolusi hingga 4K dan kendali bingkai awal serta akhir. Ini model video termahal di katalog. Pakai untuk hasil akhir dan buat draf di Veo 3.1 Fast dengan biaya jauh lebih rendah.",
        modelsLabVeo31Fast:
          "Varian Veo 3.1 dari Google yang lebih cepat dan murah. Mendukung klip 4 sampai 8 detik, audio bawaan, resolusi hingga 4K, dan kontrol bingkai, dengan biaya sekitar sepertiga hingga separuh dari Veo 3.1 versi penuh. Detailnya sedikit berkurang pada adegan rumit. Cocok untuk kebanyakan pekerjaan di Veo. Veo 3.1 Lite lebih murah lagi.",
        modelsLabKlingV25TurboI2V:
          "Kling 2.5 Turbo menganimasikan gambar diam menjadi klip pendek. Cepat dan murah per klip, dengan gerakan dinamis khas Kling. Audio bawaan tidak tercantum. Kling 3.0 menambahkan suara dan mendukung klip hingga 15 detik dengan harga lebih tinggi.",
        modelsLabKlingV25TurboT2V:
          "Kling 2.5 Turbo mengubah teks menjadi klip 5 atau 10 detik dengan rasio 16:9, 9:16, atau 1:1. Harganya termasuk yang termurah per klip. Gerakannya terlihat meyakinkan untuk biaya tersebut, tanpa audio bawaan. Pilih Kling 3.0 T2V untuk suara dan klip hingga 15 detik.",
        modelsLabKlingV21MasterT2V:
          "Kling 2.1 Master adalah varian premium dari generasi Kling 2.1. Mengubah teks menjadi klip 5 atau 10 detik dengan detail visual tinggi. Harganya termasuk tertinggi di katalog, sekitar tiga kali Kling 3.0 T2V yang lebih baru dan punya audio bawaan. Cocok terutama jika prompt Anda sudah terbukti bekerja dengan baik di model ini.",
        modelsLabKlingV21MasterI2V:
          "Kling 2.1 Master mengubah gambar diam menjadi klip 5 atau 10 detik dengan detail visual tinggi. Harganya termasuk tertinggi di katalog, sekitar tiga kali Kling 3.0 yang lebih baru dan sudah mendukung audio bawaan. Pilih jika hasil visualnya memang sesuai kebutuhan. Kling V2.5 Turbo I2V adalah alternatif yang lebih murah.",
        modelsLabKling30T2V:
          "Kling 3.0 Pro dari Kuaishou mendukung audio bawaan, klip 3 sampai 15 detik pada 720p, pengaturan bingkai awal dan akhir, serta rasio 16:9, 9:16, atau 1:1. Gerakannya dinamis dan meyakinkan dengan harga menengah. Resolusi maksimal 720p. Untuk 1080p ke atas, lihat Veo 3.1 Fast atau Hailuo 3. Kling 3.0 Std lebih murah bila berangkat dari gambar.",
        modelsLabLtx2ProT2V:
          "LTX-2 Pro dari Lightricks mengubah teks menjadi klip sekitar 6 sampai 10 detik pada 2K atau 4K. Biayanya menengah untuk resolusi tersebut dan lebih murah dari Veo 3.1 untuk membuat video 4K. Audio bawaan tidak tercantum. Untuk video 4K dengan suara, gunakan Veo 3.1 Fast.",
        modelsLabLtx23ProI2V:
          "LTX 2.3 Pro dari Lightricks mengubah gambar diam menjadi klip 6 sampai 10 detik pada 2K atau 4K. Lebih baru dari LTX 2 Pro dengan harga sedikit lebih tinggi. Pilih untuk menjaga gambar resolusi tinggi tetap tajam saat bergerak. Audio bawaan tidak tercantum.",
        modelsLabHailuo23T2V:
          "Hailuo 2.3 dari MiniMax menerima teks atau gambar awal. Dikenal bisa menghasilkan gerak tubuh yang dinamis, seperti tarian dan adegan aksi. Klip 6 atau 10 detik hingga 1080p dengan rasio 16:9. Tanpa audio bawaan. Harganya menengah. Hailuo 3 menambahkan suara, 2K, dan kendali bingkai dengan biaya sekitar dua kali lipat.",
        modelsLabHailuo23I2V:
          "Hailuo 2.3 dari MiniMax menganimasikan gambar diam menjadi klip 6 atau 10 detik dengan gerakan tubuh yang ekspresif. Tanpa audio bawaan. Hailuo 2.3 Fast I2V mengerjakan tugas yang sama dengan sekitar separuh biaya dan hasil yang kurang halus.",
        modelsLabHailuo23FastI2V:
          "Varian cepat dan murah Hailuo 2.3 untuk membuat video dari gambar. Hasilnya klip 6 atau 10 detik dengan biaya sekitar separuh dari Hailuo 2.3 I2V standar. Cocok untuk draf dan produksi volume tinggi dengan detail lebih sederhana. Tanpa audio bawaan.",
        modelsLabSora2:
          "Sora 2 dari OpenAI membuat gerakan fisik yang meyakinkan serta audio dan dialog yang sinkron. Klip 4, 8, atau 12 detik pada 720p. Jalur ini hanya mendukung 16:9. Harganya menengah ke atas. Sora 2 Pro menghasilkan klip berdurasi sama dengan detail lebih halus dan biaya sekitar tiga kali lipat.",
        modelsLabSora2Pro:
          "Varian premium Sora 2 dari OpenAI, dengan audio sinkron dan detail visual lebih halus. Klip 4, 8, atau 12 detik pada 720p. Jalur ini hanya mendukung 16:9. Termasuk model video termahal di katalog. Cocok untuk hasil akhir. Gunakan Sora 2 untuk draf dengan biaya sekitar sepertiganya.",
        modelsLabGen4Aleph:
          "Aleph dari Runway fokus pada penyuntingan video. Berikan rekaman untuk menambah atau menghapus objek, mengganti gaya, menata pencahayaan, atau mengubah sudut kamera. Mendukung berbagai rasio aspek, termasuk format sinema lebar. Harganya lebih tinggi dari kebanyakan model pembuat video. Untuk membuat klip baru dari prompt, gunakan Veo 3.1 Fast atau Kling 3.0.",
        modelsLabLipsync2:
          "lipsync-2 dari Sync menyelaraskan gerakan mulut dalam video yang sudah ada dengan trek audio baru. Cocok untuk sulih suara, narasi terjemahan, dan memperbaiki dialog pada rekaman. Untuk membuat orang berbicara dari satu foto, gunakan Omnihuman 1.5.",
        modelsLabGrokT2V:
          "Grok Imagine dari xAI membuat video dari teks. Klip 1 sampai 15 detik pada 480p atau 720p, dengan bingkai awal opsional. Cepat, fleksibel, dan berharga menengah. Aturan kontennya lebih longgar dari Veo atau Sora dan tetap membatasi konten eksplisit. Grok Imagine Video 1.5 menambahkan 1080p. Versi lama. Penggantinya, Grok Imagine Video 1.5 Lite, berharga kurang dari separuhnya.",
        modelsLabGrokI2V:
          "Grok Imagine dari xAI menganimasikan gambar diam menjadi klip HD hingga 15 detik. Sedikit lebih murah dari Grok T2V. Cocok untuk animasi singkat dari gambar diam. Untuk resolusi lebih tinggi, pilih Grok Imagine Video 1.5. Versi lama. Grok Imagine Video 1.5 Lite menganimasikan gambar diam dengan biaya lebih rendah.",
        klingV30Std:
          "Kling 3.0 versi standar dari Kuaishou. Seperti Kling 3.0 T2V kelas Pro, model ini membuat klip 3 sampai 15 detik dengan audio bawaan, kendali bingkai, dan resolusi 720p. Pilihan Kling 3 yang lebih murah untuk membuat video dari gambar. Untuk prompt teks saja, Kling 3.0 T2V sering lebih murah.",
        klingVideoO1:
          "Model video multimodal Kling untuk membuat dan mengedit klip dengan referensi dalam satu model. Audio bawaan, klip 5 atau 10 detik pada 720p, serta kendali bingkai awal dan akhir. Harganya menengah. Pilih untuk pekerjaan dengan referensi. Jika hanya ingin mengubah teks menjadi video, Kling 3.0 T2V lebih murah.",
        veo31Lite:
          "Veo 3.1 versi hemat dari Google. Audio bawaan, klip 4 sampai 8 detik pada 720p atau 1080p, dan kontrol bingkai awal serta akhir. Varian Veo termurah, dengan resolusi maksimal 1080p. Cocok untuk membuat banyak klip media sosial. Pilih Veo 3.1 Fast saat kualitas lebih penting.",
        seedance2:
          "Seedance 2.0 dari ByteDance. Audio bawaan, klip 4 sampai 15 detik pada 480p hingga 4K, bingkai awal dan akhir, serta masukan referensi untuk menjaga konsistensi karakter. Harganya termasuk tinggi. Cocok untuk rangkaian adegan dengan karakter yang sama. Seedance 2.0 Fast lebih murah untuk draf dengan resolusi hingga 720p.",
        seedance2Fast:
          "Varian Seedance 2.0 dari ByteDance yang lebih cepat dan murah. Mendukung audio bawaan, klip hingga 15 detik, dan kontrol bingkai. Resolusi maksimal 720p. Harganya sekitar 60 persen dari versi penuh. Cocok untuk draf dan klip media sosial. Gunakan Seedance 2.0 versi penuh jika butuh 1080p atau 4K.",
        happyhorse11:
          "Rilis kedua model video HappyHorse dari Alibaba. Membuat video dari teks atau gambar dan menerima gambar referensi. Klip 3 sampai 15 detik pada 720p atau 1080p, tanpa audio bawaan di jalur ini. Biaya 720p sama dengan HappyHorse 1.0 dan 1080p lebih murah. Menurut Alibaba, gerakan serta konsistensinya lebih baik. Jadikan versi ini pilihan utama. Harganya menengah.",
        happyhorse10:
          "Rilis pertama model video HappyHorse dari Alibaba. Membuat video dari teks atau gambar dan menerima gambar referensi. Klip 3 sampai 15 detik pada 720p atau 1080p, tanpa audio bawaan di jalur ini. Biaya 720p sama dengan HappyHorse 1.1. Pada 1080p, versi yang lebih baru lebih murah. Gunakan versi ini jika prompt Anda sudah disetel untuk 1.0.",
        modelsLabGen4T2ITurbo:
          "Varian model gambar Gen-4 dari Runway yang lebih cepat dan murah. Membuat gambar dari teks dengan biaya kurang dari sepertiga harga Gen4 Image. Cocok untuk draf cepat dan mengeksplorasi gaya sinematik Runway. Untuk mengedit dari gambar referensi, gunakan FLUX.2 Pro atau Seedream 4.5.",
        modelsLabGen4Image:
          "Model gambar Gen-4 dari Runway dikenal karena hasilnya yang menyerupai cuplikan film. Membuat gambar dari teks. Termasuk model gambar yang lebih mahal di katalog. Pilih jika memang menginginkan estetika Runway. Untuk percobaan murah, mulai dengan Gen4 T2I Turbo. Untuk mengedit dari gambar referensi, pilih FLUX.2 Pro.",
        modelsLabWan27T2I:
          "Model gambar Wan 2.7 dari Alibaba, satu keluarga dengan model video Wan. Membuat gambar dari teks dengan harga di bawah rata-rata kelas menengah. Serbaguna untuk ilustrasi dan adegan. Untuk mengedit dari gambar referensi, gunakan Qwen Image 3 atau Seedream 4.5.",
        modelsLabGrokT2I:
          "Grok Imagine dari xAI membuat gambar dari teks dengan biaya rendah. Aturan kontennya lebih longgar dari Imagen 4, dengan pembatasan konten eksplisit. Cocok untuk gambar cepat yang menarik perhatian. Grok Imagine Image 2.0 lebih baru, bisa mengedit dari gambar referensi, dan harganya sedikit lebih tinggi.",
        modelsLabZImageBase:
          "Versi dasar Z-Image yang lengkap dan belum melalui distilasi. Ini model gambar berbobot terbuka dari laboratorium Tongyi milik Alibaba. Biaya per gambarnya termasuk yang termurah di katalog. Hasilnya lebih beragam dari Z Image Turbo, dengan waktu pemrosesan lebih lama. Cocok untuk produksi massal dan eksperimen berbiaya rendah. Pilih FLUX.2 Pro untuk hasil akhir yang lebih rapi.",
        modelsLabZImageTurbo:
          "Z-Image versi distilasi yang mengutamakan kecepatan. Model berbobot terbuka dari laboratorium Tongyi milik Alibaba ini membuat gambar dalam beberapa langkah dengan harga termasuk terendah di katalog. Hasil fotorealistisnya baik, dengan teks yang terbaca jelas. Variasinya lebih sedikit dari Z Image Base dan untuk prompt rumit, FLUX.2 Pro lebih andal.",
        modelsLabFluxPro11Ultra:
          "Mode resolusi tinggi Flux Pro 1.1 dirancang untuk gambar sekitar 4 megapiksel. Hanya menerima teks. Termasuk model gambar yang lebih mahal di katalog. Cocok untuk gambar besar yang siap dicetak. Untuk edit atau banyak referensi, FLUX.2 Pro lebih murah dan fleksibel.",
        modelsLabImagen4Ultra:
          "Kelas tertinggi Imagen 4 dari Google, dengan ketepatan mengikuti prompt terbaik di serinya dan teks yang terbaca jelas di dalam gambar. Seluruh penyaringan konten Google berlaku. Harganya sekitar tiga kali Imagen 4 Fast, jadi gunakan untuk hasil akhir. Untuk pembatasan lebih ringan, pilih FLUX.2 Pro. Untuk konten eksplisit, pilih Chroma.",
        modelsLabImagen4:
          "Imagen 4 standar dari Google menawarkan detail fotorealistis, tipografi yang rapi, dan hasil yang konsisten dengan prompt. Harganya menengah. Penyaringan konten Google berlaku, jadi prompt yang sensitif bisa ditolak. Imagen 4 Fast berharga sekitar separuhnya dan cocok untuk draf. Gunakan Imagen 4 Ultra untuk hasil akhir.",
        modelsLabImagen4Fast:
          "Varian cepat Imagen 4 dari Google. Pilihan Imagen termurah ini cocok untuk draf dan pemrosesan massal. Detail dan ketepatan mengikuti prompt di bawah Imagen 4 dan Ultra. Penyaringan konten arus utama berlaku. Untuk volume tinggi dengan biaya lebih rendah dan aturan konten yang lebih longgar, coba Z Image Turbo.",
        modelsLabQwenT2I:
          "Model Qwen dari Alibaba untuk membuat gambar dari teks. Seri gambar Qwen unggul dalam merender huruf, termasuk aksara Tionghoa, sehingga cocok untuk poster, papan tanda, dan maket. Harganya termasuk yang terendah di katalog. Hanya menerima teks. Untuk penyuntingan gambar, pilih Qwen Image 3.",
        modelsLabRealtimeT2I:
          "Endpoint real-time dari ModelsLab mengutamakan kecepatan, dengan biaya terendah di katalog. Gunakan untuk menjajal ide dengan cepat, membuat gambar mini, dan menguji prompt sebelum beralih ke FLUX.2 Pro atau Imagen 4. Kurang cocok untuk karya akhir atau adegan rumit.",
        claudeSonnet5:
          "Sonnet 5 pertama dari Anthropic menawarkan kemampuan yang seimbang untuk pemrograman, tugas agen, dan analisis. Konteks 1M dan mendukung masukan gambar. Penyaringan konten arus utama berlaku. Model berhati-hati pada topik kontroversial dan kurang cocok untuk bermain peran. Claude Sonnet 5.5 lebih baru dengan harga sama.",
        claudeOpus5:
          "Opus 5 pertama dari Anthropic ditujukan untuk tugas agen dan analisis tersulit. Konteks 1M dan mendukung masukan gambar. Harganya premium, memakai penyaringan konten arus utama, dan berhati-hati pada topik kontroversial. Claude Opus 5.5 lebih baru dan murah.",
        claudeOpus5Fast:
          "Claude Opus 5 Fast adalah varian Claude Opus 5 untuk volume tinggi, dioptimalkan bagi aplikasi yang menuntut latensi rendah. Konteks 1M token.",
        claudeFable5:
          "Fable pertama dari Anthropic menawarkan penalaran papan atas untuk sintesis mendalam, pekerjaan kreatif yang rumit, dan perencanaan jangka panjang. Konteks 1M dengan masukan gambar. Termasuk model termahal di katalog dan memakai penyaringan konten arus utama. Claude Fable 5.2 lebih baru dan murah. Untuk pemrograman, pilih Claude Opus 5.5.",
        grok45:
          "Grok 4.5 dari xAI adalah model penalaran yang andal untuk analisis dan pemrograman. Bisa membaca gambar, dengan konteks 500K dan kebijakan konten Grok yang longgar. Grok 4.7 lebih baru dan berharga sama. Pilih versi tersebut kecuali jika Anda membutuhkan 4.5 secara khusus.",
        grok46:
          "Grok 4.6 meningkatkan penalaran dan pemrograman dari 4.5. Mendukung masukan gambar, dengan konteks 500K dan aturan konten xAI yang lebih longgar. Masih andal untuk yang membutuhkan pembatasan konten lebih longgar. Penerusnya, Grok 4.7, berharga sama.",
        gpt56Luna:
          "Varian cepat dan murah seri GPT-5.6 dari OpenAI, untuk obrolan harian dan tugas singkat. Konteks 1M dan mendukung masukan gambar. Kemampuannya terbatas untuk analisis mendalam. GPT-6 Luna lebih baru dengan harga sekitar separuhnya.",
        gpt56LunaPro:
          "Luna dengan kemampuan pemrograman dan kepatuhan terhadap instruksi yang lebih baik, dengan harga serendah Luna biasa. Cocok untuk bantuan pemrograman dan tugas terstruktur dengan biaya rendah serta konteks 1M. GPT-6 Luna lebih baru dengan harga sekitar separuhnya.",
        gpt56Terra:
          "Kelas menengah seri GPT-5.6 dari OpenAI. Andal untuk pemrograman, analisis, dan obrolan, dengan konteks 1M dan masukan gambar. Kurang cocok untuk bermain peran. GPT-6.1 Terra lebih baru dengan harga sekitar separuhnya.",
        gpt56TerraPro:
          "Terra dengan penalaran lebih mendalam untuk tugas yang banyak membutuhkan analisis. Konteks 1M dengan harga yang sama seperti Terra biasa. Kurang cocok untuk bermain peran. GPT-6.1 Terra lebih baru dengan harga sekitar separuhnya. Pilih GPT-6.1 Sol untuk analisis yang lebih mendalam.",
        gpt56Sol:
          "Kelas tertinggi seri GPT-5.6 dari OpenAI untuk penalaran rumit, pemrograman, penulisan, dan analisis, dengan konteks 1M dan masukan gambar. Harganya premium dan memakai penyaringan konten arus utama. GPT-6.1 Sol lebih baru dengan harga sekitar separuhnya.",
        gpt56SolPro:
          "Sol dengan penalaran tambahan untuk masalah tersulit. Konteks 1M dan harganya sama dengan Sol biasa. Kurang cocok untuk bermain peran dan memakai penyaringan konten arus utama. GPT-6.1 Sol lebih baru dengan harga separuhnya. Jika butuh penalaran paling mendalam, pilih GPT-6 Astra.",
        gemini36Flash:
          "Gemini 3.6 Flash dari Google cepat dan andal untuk pemrograman. Konteks 1M, dengan masukan teks, gambar, video, dan audio. Masih cocok untuk pekerjaan harian. Gemini 3.8 Flash adalah model yang lebih baru.",
        gemini35FlashLite:
          "Gemini paling ringan dari Google. Menerima teks, gambar, video, dan audio serta bisa memanggil alat, dengan konteks 1M. Cocok untuk tugas sederhana volume tinggi, seperti membuat rangkuman, memberi label, dan menjawab singkat. Memakai penyaringan konten arus utama dan kurang cocok untuk penalaran mendalam. GPT-6 Luna dan Claude Haiku 5.5 lebih murah.",
        gemini37Flash:
          "Gemini 3.7 Flash meningkatkan kemampuan penalaran dan analisis seri Flash. Konteks 1M, dengan masukan teks, gambar, video, dan audio. Cocok untuk pekerjaan harian. Penerusnya adalah Gemini 3.8 Flash.",
        kimiK3:
          "Kimi K3 dari Moonshot AI adalah model kelas papan atas untuk pemrograman, analisis, penulisan kreatif, dan sesi agen yang panjang. Bisa membaca gambar serta video dan memanggil alat, dengan konteks 1M. Aturan kontennya lebih longgar dari model pengembang AS. Kimi K3.1 Pro lebih baru dan andal dengan harga hampir dua kali lipat.",
        glm52:
          "GLM-5.2 dari Z.AI menawarkan penalaran andal, inferensi cepat, dan konteks 1M. Cocok untuk pemrograman dan analisis masukan yang panjang. Khusus teks, dengan kebijakan konten yang longgar. GLM-5.3 lebih baru dengan harga sekitar sepertiganya.",
        minimaxM3:
          "Mantan model andalan MiniMax, andal untuk pemrograman, penalaran, dan analisis. Bisa membaca gambar serta video dan memanggil alat, dengan konteks 1M dan aturan konten yang lebih longgar dari model arus utama. Penerusnya, MiniMax M3.1 Flash, lebih andal dalam tugas agen dan pemrograman dengan harga separuhnya atau lebih rendah.",
        qwen37Flash:
          "Model Flash dari Alibaba ini termasuk pilihan termurah di katalog. Konteks 1M, dengan masukan teks, gambar, video, dan panggilan alat. Cocok untuk pekerjaan massal dan obrolan singkat. Penalarannya kurang mendalam untuk masalah rumit. Qwen 3.8 Flash lebih baru dan cerdas dengan harga beberapa kali lipat.",
        qwen38Max:
          "Qwen andalan Alibaba unggul untuk penalaran, pemrograman, dan analisis. Bisa membaca gambar serta video dan memanggil alat, dengan konteks 1M. Aturan kontennya lebih longgar dari model pengembang AS. Harganya premium untuk model terbuka. Jika cukup dengan masukan teks, DeepSeek V4 Pro mencapai kelas yang sama dengan harga jauh di bawah separuhnya.",
        mimoV25:
          "MiMo V2.5 dari Xiaomi cepat dan efisien untuk pemrograman. Konteks 1M dengan masukan teks, gambar, video, dan audio. Kebijakan kontennya longgar. MiMo V2.6 Flash lebih baru dengan harga kurang dari sepertiganya.",
        mimoV25Pro:
          "MiMo V2.5 Pro dari Xiaomi andal untuk penalaran mendalam dan pemrograman dengan biaya rendah. Khusus teks, dengan konteks 1M dan kebijakan konten yang longgar. Harganya masih lebih murah dari penerusnya, MiMo V2.6 Pro.",
        metaMuseSpark12:
          "Muse Spark 1.2 dari Meta adalah model penalaran multimodal yang membaca teks, gambar, dan video dengan konteks 1M. Andal untuk analisis lintas format, dengan kebijakan konten yang longgar. Tidak punya label pemrograman. Meta Muse Spark 1.3 lebih baru dengan harga sama.",
        mistralMedium35:
          "Medium 3.5 adalah model kelas menengah dari Mistral AI, pengembang asal Prancis. Mendukung pemrograman, analisis, dan masukan gambar, dengan konteks 262K. Memakai penyaringan konten arus utama. Mistral Large 4 lebih baru dengan harga kurang dari separuhnya.",
        claudeOpus55:
          "Claude andalan Anthropic untuk tugas harian paling berat. Pilih untuk pemrograman tersulit, tugas agen panjang, dan analisis yang teliti. Kemampuan menulisnya juga andal. Bisa membaca gambar dan memanggil alat, dengan konteks 1M. Harganya premium. Penyaringan konten arus utama membuatnya cenderung menolak permintaan sensitif dan kurang cocok untuk bermain peran. Claude Sonnet 5.5 bisa menangani sebagian besar pekerjaan harian dengan harga separuhnya.",
        claudeSonnet55:
          "Claude andalan Anthropic untuk pekerjaan sehari-hari. Andal dalam pemrograman, tugas agen, analisis, dan penulisan dengan harga separuh Opus 5.5. Bisa membaca gambar dan memanggil alat, dengan konteks 1M. Penyaringan konten arus utama membuatnya kurang cocok untuk bermain peran atau membahas topik kontroversial. Harganya setara GPT-6.1 Sol dan Gemini 4 Argon.",
        claudeHaiku55:
          "Claude tercepat dan termurah dari Anthropic. Cocok untuk obrolan cepat, pemrograman ringan, membaca gambar, dan memanggil alat. Konteks 1M, dengan biaya rendah per pesan. Memakai penyaringan konten arus utama dan kurang cocok untuk bermain peran atau membahas topik sensitif. Harganya sama dengan GPT-6 Luna. Pilih Claude Sonnet 5.5 jika tugas butuh penalaran mendalam.",
        claudeFable51:
          "Fable 5.1 dari Anthropic menawarkan penalaran papan atas untuk sintesis mendalam, perencanaan jangka panjang, dan penulisan yang cermat, dengan konteks 1M. Harganya premium dan memakai penyaringan konten arus utama. Model ini berhati-hati pada topik kontroversial dan kurang cocok untuk bermain peran. Penerusnya, Claude Fable 5.2, lebih murah. Untuk pemrograman, Claude Opus 5.5 lebih cocok.",
        claudeFable52:
          "Model penalaran papan atas Anthropic dan Claude termahal. Dirancang untuk sintesis mendalam, riset, perencanaan jangka panjang, dan penulisan berkualitas. Bisa membaca gambar dan memanggil alat, dengan konteks 1M. Biayanya sekitar dua kali Opus 5.5. Penyaringan konten arus utama berlaku. Untuk pemrograman, Claude Opus 5.5 lebih ekonomis.",
        gpt6Astra:
          "Model andalan Astra dari generasi sebelumnya mendukung teks, gambar, dan panggilan alat. Penerusnya adalah GPT-6.2 Astra.",
        gpt61Sol:
          "Sol dari generasi sebelumnya mendukung teks, gambar, dan panggilan alat. Penerusnya adalah GPT-6.2 Sol.",
        gpt61Terra:
          "Model kelas menengah OpenAI dengan kemampuan seimbang. Andal untuk pemrograman, analisis, dan obrolan harian. Bisa membaca gambar dan memanggil alat, dengan konteks 1M. Harganya separuh GPT-6.1 Sol. Memakai penyaringan konten arus utama dan kurang cocok untuk bermain peran. Jika ingin aturan konten yang lebih longgar, DeepSeek V4 Pro menawarkan kemampuan satu tingkat lebih tinggi dengan biaya lebih rendah.",
        gpt6Luna:
          "GPT-6 versi ringan dari OpenAI, dengan jawaban cepat dan biaya rendah. Bisa membaca gambar dan memanggil alat, dengan konteks 1M. Cocok untuk pertanyaan singkat dan tugas sederhana. Kurang cocok untuk penalaran mendalam atau bermain peran. Harganya sama dengan Claude Haiku 5.5. DeepSeek V4.1 Flash lebih murah dengan aturan konten lebih longgar.",
        gemini4Argon:
          "Gemini andalan Google menawarkan penalaran, pemrograman, dan analisis kelas atas. Menerima teks, gambar, video, dan audio serta bisa memanggil alat, dengan konteks 1M. Cocok untuk menganalisis rekaman, video, atau banyak tangkapan layar. Penyaringan konten arus utama berlaku. Harganya setara Claude Sonnet 5.5 dan GPT-6.1 Sol. Gemini 4 Carbon bernalar lebih mendalam untuk tugas tersulit. Gemini 4 Hydrogen lebih cepat dan seperempat lebih murah.",
        gemini38Flash:
          "Model Flash Google saat ini. Cepat untuk pemrograman dan analisis, menerima teks, gambar, video, dan audio, serta bisa memanggil alat. Konteks 1M. Memakai penyaringan konten arus utama. Harganya menengah, jauh di bawah separuh harga Gemini 4 Argon, tetapi jauh di atas model terbuka yang cepat seperti Qwen 3.8 Flash. Gemini 4 Hydrogen jauh lebih cerdas dan cepat dengan harga hampir dua kali lipat.",
        grok47:
          "Grok terbaru dari xAI, dengan penalaran dan pemrograman yang andal. Bisa membaca gambar dan memanggil alat. Konteksnya 500K, separuh dari kapasitas kebanyakan model andalan di katalog. Kebijakan kontennya longgar, sehingga mau menjawab lebih banyak permintaan dari model arus utama, dengan beberapa pembatasan yang tetap berlaku. Harganya setara Qwen 3.8 Max. xAI sudah tidak menawarkan kelas Fast yang murah. Untuk obrolan cepat dan murah dengan aturan konten yang longgar, coba MiniMax M3.1 Flash atau Meta Muse Ember.",
        kimiK31Pro:
          "Kimi paling andal dari Moonshot AI. Penalaran, pemrograman, penulisan kreatif, dan eksekusi agen jangka panjang kelas atas. Bisa membaca gambar serta video dan memanggil alat, dengan konteks 1M. Aturan kontennya lebih longgar dari model pengembang AS. Harganya setara Claude Sonnet 5.5. Kimi K3 menawarkan kemampuan yang hampir sama dengan harga sedikit di atas separuhnya.",
        gpt62Sol:
          "Sol membaca teks dan gambar, menulis kode, serta memanggil alat.",
        gpt63Astra:
          "Model andalan OpenAI untuk mengerjakan proyek kode besar, analisis teknik, serta menalar dari tangkapan layar dan diagram.",
        qwen4DealignAI:
          "DealignAI mengurangi mekanisme penolakan pada versi Qwen4 ini. Cocok untuk obrolan, tulisan, dan kode, dengan pemanggilan alat dan penalaran opsional.",
        qwen4Creekside:
          "Creekside menjalankan varian Heretic tersendiri untuk percakapan panjang, penyusunan draf, dan tugas teks yang memakai alat.",
        deepSeekV41FlashCoralBricks:
          "Versi DeepSeek Flash dari CoralBricks dengan mekanisme penolakan yang dikurangi ini bisa membaca gambar, memakai beberapa alat sekaligus, dan menghasilkan JSON terstruktur.",
        abliteratedLargeFlashV2:
          "Versi DeepSeek Flash tanpa sensor dari Abliteration AI dapat menerima gambar dan menggunakan alat untuk menulis kode dan menganalisis.",
        ling32FlashUncensored:
          "Versi Ling Flash dari Lyber ini mengurangi mekanisme penolakan. Model dapat membaca gambar, memakai alat, dan menghasilkan jawaban terstruktur. Penalaran bisa dimatikan.",
        kimiK31ProUncensoredTee:
          "Kimi K3.1 Pro Uncensored TEE. Model tanpa sensor yang dapat menalar, memahami gambar, dan memanggil alat. NanoGPT menjalankan varian ini di lingkungan eksekusi tepercaya (TEE).",
        deepseekV41Flash1214UncensoredTee:
          "DeepSeek V4.1 Flash Uncensored TEE, build 14 Desember. Model tanpa sensor yang dapat menalar, memahami gambar, dan memanggil alat. NanoGPT menjalankan varian ini di lingkungan eksekusi tepercaya (TEE).",
        subqSavant15:
          "Model penalaran dengan konteks panjang untuk menganalisis kumpulan dokumen, menelusuri dependensi kode, dan menggunakan alat dalam beberapa langkah.",
        synth26FlashR:
          "Model tanpa sensor dari Lucidity untuk roleplay dan cerita. Bisa memanggil alat, dan tetap nyambung dalam obrolan panjang.",
        qwen4Fp8Abliterated:
          "Qwen4 kecil dari Alibaba yang penolakannya sudah dihapus. Bisa membaca gambar, memakai alat, dan mengikuti obrolan yang sangat panjang. Penalaran bersifat opsional.",
        qwen4UncensoredTee:
          "Qwen4 yang disetel Phala berjalan di lingkungan terisolasi yang bisa diverifikasi. Model dapat menganalisis gambar dan video serta memakai alat.",
        glm53FlashRoleplay:
          "RouterHub menyetel GLM Flash ini untuk dialog antartokoh dan cerita fiksi. Penalaran selalu aktif dan model bisa memakai alat.",
        gemma4RouterHub:
          "Gemma versi RouterHub khusus untuk teks, cocok untuk tulisan kreatif dan cerita yang berkembang lewat banyak adegan.",
        qwen4Roleplay:
          "Varian Qwen dari RouterHub untuk sesi bermain peran yang panjang dan dialog antartokoh. Mendukung alat dan penalaran opsional.",
        deepseekV41Flash1214:
          "DeepSeek edisi 14 Desember memahami teks dan gambar, bernalar, serta dapat memanggil alat.",
        deepseekV41Flash1214Uncensored:
          "DeepSeek edisi 14 Desember tanpa sensor untuk menulis fiksi, menganalisis, dan mengolah gambar.",
        inkling2MiniOrca:
          "Inkling 2 Mini versi Orca tanpa sensor bisa membaca gambar, memanggil alat, dan bernalar cepat.",
        deepseek1214Obliteratus:
          "DeepSeek V4.1 Flash edisi 14 Desember tanpa sensor, garapan Obliteratus. Untuk keamanan siber, menulis kode dengan alat, dan mengolah gambar.",
        deepseekRsi:
          "DeepSeek V4.1 Flash racikan OpenUncensored, dilatih lebih lanjut dan tanpa sensor. Untuk kode, cerita, analisis, dan gambar.",
        kimiK31ProObliteratus:
          "Kimi K3.1 Pro versi Obliteratus tanpa sensor bisa memakai alat untuk menulis kode dan bernalar dari teks maupun gambar.",
        gemini4Helium:
          "Model Gemini 4 cepat dari Google untuk coding, analisis, dan penalaran lintas teks, gambar, video, dan audio dalam konteks 1M. Menggunakan filter konten standar Google.",
        mistral5Flash:
          "Model multimodal cepat dari Mistral dengan jendela konteks 1M, visi, penalaran, dan pemanggilan alat berbiaya rendah.",
        mistral5Nano:
          "Model ringkas dan sangat hemat dari Mistral dengan konteks 1M, input gambar, penalaran, dan pemanggilan alat untuk volume tinggi.",
        museGlimmer15:
          "Model multimodal Muse Glimmer 1.5 dari Meta yang membaca teks, gambar, dan video dalam konteks 1M dengan penalaran dan alat.",
        intellect4:
          "Model MoE open-weight 284B dari Prime Intellect untuk penalaran, coding, dan analisis konteks panjang dengan pemanggilan alat.",
        nexIc:
          "Model agentik multimodal dari Nex AGI untuk coding, analisis, dan penggunaan alat pada teks serta gambar.",
        hydra1Flash:
          "Model cepat berkonteks 1M dari Perplexity untuk analisis, penalaran, dan pemanggilan alat.",
        museGlimmer1530bUncensored:
          "Muse Glimmer 1.5 30B dari Meta dengan penolakan dihapus lewat abliterasi ortogonal. Obrolan tanpa sensor yang cepat, penulisan kreatif, dan alat.",
        inkling2SmallUncensored:
          "Inkling 2 Small dari Thinking Machines Lab tanpa penolakan. Coding, analisis, pemahaman gambar, dan pemanggilan alat tanpa sensor.",
        inkling2MiniUncensored:
          "Inkling 2 Mini ringkas dari Thinking Machines Lab tanpa penolakan. Obrolan cepat tanpa sensor, visi, dan pemanggilan alat.",
        nemochonkNano95bUncensored:
          "NemoChonk Nano 95B dari Mistral dengan penolakan dihapus lewat abliterasi ortogonal. Obrolan cepat tanpa sensor, fiksi, dan alat.",
        hy4Uncensored:
          "Hy4 dari Tencent tanpa penolakan. Penalaran konteks 1M, coding, pemahaman gambar, dan pemanggilan alat tanpa sensor.",
        museImage2:
          "Model pembuatan dan pengeditan gambar cepat dari Meta yang mendukung berbagai rasio aspek dan gambar referensi dengan biaya rendah.",
        apexFlash1Abliterated:
          "Apex Flash 1 tanpa penolakan. Bisa membaca gambar, memakai alat, dan berpikir dulu sebelum menjawab.",
        glm53Abliterated:
          "GLM 5.3 tanpa penolakan. Hanya teks; selalu bernalar dan memakai alat untuk coding dan analisis.",
        glm53UncensoredTee:
          "GLM 5.3 tanpa sensor dari Phala berjalan di enklave yang terverifikasi. Hanya teks; selalu bernalar dan memakai alat.",
        qwen38_27bHeabsy:
          "Qwen 3.8 27B versi abliterated dari Heabsy untuk kerja teks, dengan pemanggilan alat, keluaran JSON, dan penalaran opsional.",
        qwen38_27bUncensoredTee:
          "Qwen 3.8 27B tanpa sensor yang berjalan di enklave terverifikasi. Bisa membaca gambar, memakai alat, dan bernalar.",
        qwen4AbliteratedRouterHub:
          "Qwen4 versi abliterated dari RouterHub untuk teks panjang, dengan pemanggilan alat dan penalaran yang bisa dimatikan.",
        gemma4ChimeraXHeretic:
          "Gemma 4 hasil fine-tune untuk menulis kreatif, dialog yang hidup, dan roleplay. Bisa membaca gambar dan memakai alat.",
        gemma4_31bGembrainHeretic:
          "Gemma 4 31B hasil fine-tune komunitas untuk fiksi dan roleplay. Bisa bernalar, membaca gambar, dan memakai alat.",
        gemma4_31bSdftHereticRp:
          "Gemma 4 31B hasil fine-tune untuk roleplay dan dialog antar karakter. Bisa membaca gambar, bernalar, dan memakai alat.",
        gemma4UncensoredTee:
          "Gemma 4 tanpa sensor di enklave terverifikasi. Hanya teks, dengan pemanggilan alat untuk coding dan jawaban cepat.",
        abliteratedModel:
          "Model multimodal Abliteration AI tanpa penolakan. Bisa membaca gambar dan bernalar, tetapi tidak memakai alat.",
        deepseekV4ProQwen35_9bHeretic:
          "Qwen3.5 9B kecil yang dilatih DeepSeek V4 Pro di matematika dan sains, tanpa penolakan. Langsung menjawab.",
        inkling2Small:
          "Model berbobot terbuka dari Thinking Machines Lab ini bisa menulis kode dengan alat dan menalar dari gambar serta teks.",
        qwenFlash:
          "Qwen hemat biaya untuk dokumen panjang, jawaban cepat, dan tugas yang memakai alat. Aktifkan penalaran saat diperlukan.",
        happywanPrime:
          "Mode HappyWan yang lebih cepat mengubah perintah teks atau gambar awal menjadi klip dengan audio yang selaras.",
        flux31VideoFast:
          "Mode FLUX 3.1 yang lebih cepat dan hemat ini menghidupkan gambar diam atau membuat klip dari teks, dengan audio yang selaras.",
        gpt62Astra:
          "Astra menangani tugas rekayasa dan analisis rumit dengan teks, gambar, dan alat.",
        superGemma426b:
          "Gemma 4 yang disetel ulang oleh Jiunsong bisa membaca satu gambar bersama teks dan memanggil alat.",
        deepseekV41FlashCsf:
          "DeepSeek V4.1 Flash versi ablasi dari jcartu menangani teks, penalaran, dan panggilan alat.",
        maiImage27:
          "Model teks ke gambar dari Microsoft ini menghasilkan gambar 1K di jalur ini.",
        maiImage27Flash:
          "Varian MAI Image 2.7 yang lebih cepat membuat gambar 1K dari teks.",
        qwen4Max:
          "Model andalan baru Alibaba dan Qwen 4 pertama. Penalaran, pemrograman, dan analisis kelas atas. Bisa membaca gambar serta video dan memanggil alat, dengan konteks 1M. Aturan kontennya lebih longgar dari model pengembang AS. Model menalar sebelum memberi setiap jawaban sehingga perlu sedikit waktu. Harganya seperempat lebih murah dari Qwen 3.8 Max yang digantikannya.",
        kimiK31ProUncensored:
          "Kimi paling andal dari Moonshot AI, dengan perilaku penolakan yang dihapus lewat ablasi. Model tanpa sensor kelas teratas untuk penalaran, pemrograman, penulisan panjang, dan penggunaan alat, dengan konteks 1M. Jawaban politik masih mengikuti sudut pandang Kimi dasar. Untuk pandangan politik di luar arus utama, pilih UncensoredLM. Khusus teks. Harganya premium, beberapa kali lipat dari GLM 5.3 Uncensored yang juga andal.",
        hy4: "Hy4 adalah model andalan Tencent. Penalaran aktif secara bawaan. Model ini bisa menulis kode, membaca gambar, dan memanggil alat, dengan konteks 1M. Memakai penyaringan konten arus utama dan harganya rendah untuk kelasnya. Karena model ini relatif baru, coba dengan prompt Anda sendiri. Hy4 Flash adalah varian yang murah dan cepat.",
        hy4Flash:
          "Hy4 versi kecil dari Tencent. Bisa membaca teks dan gambar, menulis kode, dan memanggil alat, dengan konteks 1M. Termasuk model termurah di katalog dan dirancang untuk pemakaian volume tinggi. Kecepatan diutamakan. Serahkan masalah yang lebih sulit ke Hy4.",
        step5:
          "Step 5 adalah model andalan StepFun dengan arsitektur campuran pakar 600B dan 27B parameter aktif. Dirancang untuk sesi agen panjang. Bisa menalar, menulis kode, membaca gambar dan video, serta memanggil alat. Konteks 1M dan memakai penyaringan konten arus utama. Karena relatif baru, coba dengan prompt Anda sendiri.",
        hemmingway15:
          "Model penulisan dari Hemmingway AI disetel agar tulisannya terasa seperti karya manusia. Cocok untuk email, artikel, dialog, dan fiksi. Melakukan penalaran sebelum menjawab dan bisa memanggil alat. Khusus teks, dengan konteks 262K. Penyaringan konten arus utama berlaku. Untuk menulis fiksi tanpa penolakan, pilih model tanpa sensor.",
        qwen3827bUncensored:
          "Qwen 3.8 27B yang disetel agar tidak menolak permintaan. Ukuran menengah dan respons cepat, cocok untuk obrolan, penulisan kreatif, dan pemrograman. Bisa membaca gambar dan memanggil alat, dengan konteks 1M. Sudut pandang model dasar tetap berlaku. Untuk pandangan politik di luar arus utama, pilih UncensoredLM.",
        glm54:
          "GLM-5.4 dari Z.AI, model unggulan pertama mereka yang bisa melihat: membaca gambar dan video di samping teks. Dirancang untuk sesi pemrograman dan kerja agen yang panjang, bernalar, memanggil alat, dengan konteks 1M. Aturan konten lebih longgar daripada lab AS. Harga output sekitar tiga kali GLM-5.3, jadi untuk pekerjaan teks saja dengan biaya serendah mungkin, GLM-5.3 tetap pilihan terbaik.",
        minimaxM4:
          "M4, model unggulan MiniMax dengan bobot terbuka: mixture-of-experts 2,74T dengan 66B parameter aktif. Berpikir sebelum setiap jawaban, sanggup menangani kode sulit dan tugas agen yang panjang, membaca gambar dan video, memanggil alat, dengan konteks 1M. Aturan konten lebih longgar daripada lab AS. Untuk obrolan cepat dan murah, MiniMax M3.1 Flash hanya seperlima harganya atau kurang.",
        amazonErgo1:
          "Ergo 1.0, model Amazon dengan bobot terbuka: mixture-of-experts 1,1T dengan 55B parameter aktif, dirancang untuk pemrograman dan kerja agen yang panjang. Selalu bernalar, memanggil alat, dengan konteks 1M. Khusus teks. Penyaringan konten standar. Namanya masih baru, jadi uji dengan prompt Anda sendiri.",
        qwen435b:
          "Qwen 4 versi kecil dari Alibaba: total 35B, 3B aktif, dengan arsitektur yang sama seperti Qwen 4 Max. Membaca teks, gambar, dan video, menulis kode, memanggil alat, dengan konteks 1M. Salah satu model termurah di katalog, dengan aturan konten lebih longgar. Mengutamakan kecepatan daripada kedalaman. Untuk masalah sulit, pilih Qwen 4 Max.",
        qwen435bUncensored:
          "Qwen 4 versi kecil yang penolakannya dihapus lewat ablasi: model 35B dari Alibaba, sedikit diubah agar tidak menghindari pertanyaan. Cepat dan murah untuk obrolan, penulisan kreatif, dan pemrograman, serta bisa memanggil alat. Khusus teks, konteks 262K. Sudut pandang model dasar tetap berlaku. Untuk pandangan politik di luar arus utama, pilih UncensoredLM.",
        metaMuseEmber11:
          "Muse Ember 1.1 dari Meta adalah versi baru dan lebih murah dari Muse terkecilnya. Dirancang untuk tugas yang berulang kali dijalankan agen, seperti panggilan alat, perutean, ekstraksi data, dan obrolan singkat. Bisa membaca teks dan gambar, selalu bernalar sebelum menjawab, memanggil alat, dengan konteks 1M dan aturan konten lebih longgar dari model arus utama. Lebih murah dari Muse Ember yang digantikannya. Kemampuannya terbatas untuk pemrograman rumit dan penalaran mendalam, untuk itu pilih Meta Muse Spark 1.3.",
        amazonErgo1Uncensored:
          "Ergo 1.0 dari Amazon yang penolakannya dihapus lewat ablasi: hanya kebiasaan menolak yang dibuang, para ahlinya tetap milik Amazon. Pemrograman, analisis, dan kerja agen yang panjang tanpa ceramah. Selalu bernalar, memanggil alat, dengan konteks 1M. Khusus teks. Sudut pandang model dasar tetap berlaku. Untuk pandangan politik di luar arus utama, pilih UncensoredLM.",
        nanoBanana3:
          "Nano Banana 3 dari Google, Nano Banana terbaru. Membuat gambar dari teks atau mengedit gambar referensi, dengan detail lebih halus dan teks lebih bersih dibanding versi 2.1. Harganya sekitar satu setengah kali Nano Banana 2.1, yang tetap jadi pilihan hemat untuk edit cepat. Penyaringan konten arus utama dari Google berlaku.",
        happywan:
          "HappyWan dari Alibaba adalah penerus serbabisa Wan 3.0. Membuat klip 2 sampai 45 detik dengan audio bawaan, resolusi 480p hingga 1080p, dari teks atau bingkai awal. Biaya per detiknya lebih murah dari Wan 3.0. Cocok untuk klip panjang berbiaya hemat. Aturan kontennya longgar, dengan pembatasan pada konten eksplisit.",
        flux31Video:
          "FLUX 3.1 Video dari Black Forest Labs membuat klip 5 sampai 20 detik bersuara dari teks atau bingkai awal, dengan resolusi 720p hingga 4K. Biaya per detiknya lebih murah dari Flux 3 Video yang digantikannya. Aturan kontennya longgar, dengan pembatasan pada konten eksplisit. Untuk klip panjang berbiaya hemat, pilih HappyWan.",
        deepseekV41Flash:
          "Model cepat DeepSeek kini bisa membaca gambar. Andal untuk pemrograman dan analisis dengan biaya nyaris nol, paling murah di katalog. Bisa memanggil alat, dengan konteks 1M dan aturan konten yang lebih longgar. Penalarannya terbatas untuk masalah rumit. Pilih DeepSeek V4 Pro untuk masalah sulit, atau DeepSeek V4.1 Flash Uncensored untuk jawaban tanpa penolakan.",
        qwen38Flash:
          "Qwen versi cepat dari Alibaba. Menerima teks, gambar, dan video, bisa menulis kode dan memanggil alat, serta punya konteks 1M. Respons cepat, harga hemat, dan aturan konten lebih longgar. Cocok untuk pekerjaan sehari-hari. Untuk masalah yang butuh penalaran mendalam, pilih Qwen 4 Max.",
        glm53:
          "GLM-5.3 adalah model dasar dari Z.AI. Penalaran dan pemrogramannya andal dengan biaya rendah. Bisa memanggil alat dengan konteks 1M. Khusus teks, dengan aturan konten yang lebih longgar. Salah satu model berpenalaran kuat yang paling murah di katalog. Jika ingin jawaban tanpa penolakan, pilih GLM 5.3 Uncensored.",
        glm53Flash:
          "GLM cepat dari Z.AI. Bisa membaca teks, gambar, dan video, menulis kode, serta memanggil alat. Konteks 1M. Dirancang untuk pekerjaan volume tinggi dengan biaya hemat dan aturan konten yang lebih longgar. Penalarannya lebih ringan dari GLM-5.3, yang berharga sama. Pilih Flash untuk masukan media dan kecepatan.",
        mimoV26Pro:
          "MiMo andalan Xiaomi. Penalaran, pemrograman, dan analisis kelas atas, dengan masukan teks, gambar, video, dan audio. Bisa memanggil alat, dengan konteks 1M dan aturan konten lebih longgar. Termurah di kelas penalaran tertinggi dalam katalog, dengan harga jauh di bawah Gemini 4 Argon dan jenis masukan serupa. Karena model ini relatif baru, coba dengan prompt Anda sendiri.",
        mimoV26Flash:
          "MiMo cepat dari Xiaomi. Menerima teks, gambar, video, dan audio, serta bisa memanggil alat, dengan konteks 1M. Kemampuan pemrogramannya baik untuk harga yang sangat rendah. Aturan kontennya lebih longgar. Model mengutamakan kecepatan. Pilih MiMo V2.6 Pro untuk penalaran lebih mendalam, atau MiMo V2.6 Flash Abliterated untuk jawaban tanpa penolakan.",
        metaMuseSpark13:
          "Muse kelas menengah dari Meta. Menalar dan menganalisis teks, gambar, dan video, serta bisa memanggil alat, dengan konteks 1M dan aturan konten yang lebih longgar. Kurang cocok untuk pemrograman. Dengan harga ini, Kimi K3 menawarkan kemampuan satu tingkat lebih tinggi. Jika ingin model andalan Meta, pilih Meta Muse Wonder.",
        metaMuseWonder:
          "Muse andalan Meta menawarkan penalaran, pemrograman, analisis, dan pekerjaan kreatif kelas atas. Menerima teks, gambar, video, dan audio serta bisa memanggil alat. Konteks 1M, dengan aturan konten lebih longgar dari model arus utama. Harganya setara Claude Opus 5.5. Kimi K3.1 Pro dan Gemini 4 Argon berada di kelas yang sama dengan harga separuhnya.",
        mistralLarge4:
          "Model andalan Mistral AI dari pengembang Eropa. Andal untuk pemrograman dan analisis. Bisa membaca gambar dan memanggil alat, dengan konteks 1M dan harga menengah. Penyaringan konten arus utama berlaku. Jika butuh penalaran lebih mendalam, DeepSeek V4 Pro berharga sedikit lebih tinggi.",
        gemini4Hydrogen:
          "Gemini 4 versi cepat dari Google. Dirancang untuk tugas agen berulang, pemrograman, dan analisis cepat. Hasil uji kinerjanya masuk kelas teratas dan prosesnya sekitar 2.5 kali lebih cepat dari Gemini 3.8 Flash. Menerima teks, gambar, video, dan audio serta bisa memanggil alat, dengan konteks 1M. Penyaringan konten arus utama berlaku. Untuk penalaran panjang dan mendalam, pilih Gemini 4 Carbon atau Argon. Harganya seperempat lebih murah dari Argon, dan hampir dua kali Gemini 3.8 Flash.",
        agyOrchestrator:
          "Mode koordinasi tugas Antigravity memakai Gemini 4 Carbon dan berjalan lewat CLI Antigravity di perangkatmu.",
        gemini4NeonNative:
          "Gemini 4 Neon berjalan lewat CLI Antigravity di perangkatmu. Model ini bisa membaca dan mengedit file di folder kerja percakapan, dengan konteks hingga 512 ribu token.",
        gemini4Neon:
          "Gemini 4 dari Google untuk pemrograman rumit, analisis, dan tugas bertahap yang melibatkan alat. Model ini dapat menalar berdasarkan teks, gambar, video, dan audio dengan konteks hingga satu juta token. Menggunakan filter konten standar Google.",
        gemini4Carbon:
          "Gemini paling andal dari Google, dan salah satu model terbaik saat ini. Untuk pemrograman tersulit, sesi agen panjang, dan penalaran kompleks. Menerima teks, gambar, video, dan audio serta bisa memanggil alat. Konteks 1M dengan penyaringan konten arus utama. Menggunakan lebih banyak token per tugas dari Argon, sehingga biaya praktiknya lebih tinggi. Harga peluncuran setara Argon, Claude Sonnet 5.5, dan GPT-6.1 Sol sampai 30 November, lalu menjadi dua kali lipat, setara Claude Opus 5.5.",
        minimaxM31Flash:
          "Model cepat MiniMax meningkatkan kemampuan agen, pemrograman, dan keamanan secara signifikan dari M3. Bisa membaca gambar dan video dan memanggil alat, dengan konteks 1M dan aturan konten lebih longgar dari model arus utama. Model selalu menalar sebelum menjawab dan cenderung menulis panjang, sehingga jawabannya lebih lambat dan lebih panjang dari model Flash lain. Biayanya separuh M3 atau kurang, setara kelas hemat DeepSeek V4.1 Flash dan Qwen 3.8 Flash.",
        metaMuseEmber:
          "Muse terkecil dari Meta dirancang untuk tugas yang berulang kali dijalankan agen, seperti panggilan alat, perutean, ekstraksi data, dan obrolan singkat. Bisa membaca teks, gambar, video, dan audio, dengan konteks 1M dan aturan konten lebih longgar dari model arus utama. Untuk ukurannya, model ini andal memakai alat dan mengerjakan tugas komputer. Kemampuannya terbatas untuk pemrograman rumit dan penalaran mendalam. Harganya sama dengan GPT-6 Luna dan Claude Haiku 5.5, lalu naik tiga kali lipat untuk prompt di atas 200K token.",
        veniceDeepseekV41FlashUncensored:
          "Venice menyediakan DeepSeek V4.1 Flash dengan perilaku menolak yang sudah dihapus. Andal untuk pemrograman, analisis, fiksi, dan bermain peran tanpa menggurui. Bisa membaca gambar dan memanggil alat, dengan konteks 1M dan harga rendah. Pelatihan dan sudut pandang DeepSeek tetap memengaruhi jawaban politik dan bisa melunakkan adegan paling gelap. UncensoredLM menawarkan sudut pandang lain. Harganya sekitar empat kali DeepSeek V4.1 Flash biasa. GLM 5.3 Flash Uncensored adalah alternatif tanpa sensor yang lebih murah.",
        drummerArtemis31b:
          "Gemma 4 31B yang disetel ulang oleh TheDrummer untuk bermain peran dan menulis fiksi. Menjaga karakter tetap konsisten, menulis fiksi grimdark dan adegan dewasa eksplisit tanpa menolak, serta mempertahankan gaya tulisan yang hidup. Bisa membaca gambar dan memanggil alat, dengan konteks 262K. Fokus pada cerita, dengan kemampuan terbatas untuk pemrograman dan analisis rumit. Model komunitas ini berjalan di satu host NanoGPT dan sewaktu-waktu bisa tidak tersedia. Harganya sekitar seperlima Venice Role Play Uncensored. Pilih DeepSeek V4.1 Flash Uncensored ketika alur cerita membutuhkan logika yang lebih kuat.",
        hermes4405b:
          "Hermes 4 dari Nous Research berbasis Llama 3.1 405B dari Meta. Bobot terbukanya diselaraskan secara ringan, sehingga model mengikuti prompt sistem, menjaga konsistensi karakter, dan jauh lebih jarang menolak daripada model arus utama. Model ini masih bisa menolak sebagian permintaan karena tidak melalui ablasi. Penalaran hibrida memungkinkan model berpikir bertahap saat diperlukan. Khusus teks, dengan konteks 131K dan tanpa panggilan alat di jalur ini. Cocok untuk fiksi panjang, bermain peran, dan percakapan terbuka. Kemampuan pemrogramannya tertinggal dari model papan atas saat ini. Untuk jawaban tanpa penolakan, pilih GLM 5.3 Uncensored atau DeepSeek V4.1 Flash Uncensored.",
        grokImagineImage2:
          "Model gambar Grok Imagine generasi kedua dari xAI. Menerima teks atau gambar referensi untuk membuat gambar baru maupun mengeditnya. Harganya menengah. Aturan konten lebih longgar dari model arus utama dan tetap membatasi konten eksplisit. Pilih versi ini jika perlu menyunting gambar atau mendapat hasil yang lebih sesuai dengan prompt daripada Grok Imagine T2I.",
        recraftV41:
          "Recraft V4.1 dirancang untuk desain logo, poster, kemasan, iklan, dan karya yang memuat teks. Tipografi rapi, komposisi kuat, dan mendukung satu gambar referensi. Resolusi sekitar 1K dengan harga per gambar di kelas menengah. Penyaringan konten arus utama berlaku. Pilih Pro untuk hasil 2K siap cetak atau Flash untuk draf murah.",
        recraftV41Pro:
          "Recraft V4.1 versi premium. Kemampuan desain dan tipografinya sama tajamnya, dengan detail lebih halus dan resolusi sekitar 2K. Cocok untuk materi cetak, foto produk, dan aset merek yang siap digunakan. Biayanya sekitar enam kali lipat V4.1. Buat draf dulu dengan V4.1 atau Flash. Penyaringan konten arus utama berlaku.",
        recraftV41Flash:
          "Varian Recraft yang mengutamakan kecepatan. Sekitar 1.5 detik per gambar dengan biaya seperlima V4.1 dan masukan prompt teks saja. Cocok untuk papan inspirasi, gambar mini, dan menguji banyak ide. Detailnya di bawah Recraft V4.1. Penyaringan konten arus utama berlaku.",
        qwenImage3:
          "Varian cepat Qwen Image 3 dari Alibaba. Membuat gambar dari teks dan menyunting dari gambar referensi dengan harga rendah. Cocok untuk edit cepat, grafis dengan banyak teks, dan mencoba variasi. Qwen Image 3 Pro menambah detail dengan biaya sedikit lebih tinggi. Untuk penyuntingan tanpa sensor, gunakan Qwen Edit Uncensored.",
        qwenImage35:
          "Qwen Image 3.5 dari Alibaba membuat dan menyunting gambar dengan satu model. Andal untuk teks yang terbaca jelas dalam banyak bahasa, poster, dan perubahan teliti pada foto.",
        qwenImage3Pro:
          "Varian Qwen Image 3 dari Alibaba dengan kualitas lebih tinggi. Menerima teks atau gambar referensi dan menghasilkan gambar dengan detail lebih halus dari Qwen Image 3 dasar, dengan sedikit tambahan biaya. Andal untuk edit dan teks di dalam gambar. Konten eksplisit tetap dibatasi. Untuk itu, pilih Qwen Edit Uncensored.",
        hailuo3:
          "Hailuo 3 dari MiniMax mendukung audio bawaan, keluaran 2K, klip hingga 15 detik, dan kontrol bingkai awal serta akhir. Spesifikasinya meningkat dari Hailuo 2.3 dengan harga sekitar dua kali lipat. Harganya termasuk tinggi. Untuk klip 1080p tanpa suara dengan biaya lebih rendah, pilih Hailuo 2.3 T2V.",
        seedance25:
          "Seedance 2.5 dari ByteDance mendukung klip hingga 30 detik dengan audio bawaan dan kontrol bingkai, pada 480p atau 720p. Varian Seedance termahal per klip. Pilih untuk pengambilan gambar panjang tanpa potongan. Untuk klip pendek dengan detail lebih tajam, Seedance 2.0 mendukung hingga 4K.",
        flux3Video:
          "Flux 3 Video adalah model video andalan Black Forest Labs untuk membuat klip berkualitas tinggi yang mengikuti prompt dengan cermat.",
        grokImagineVideo15:
          "Grok Imagine Video 1.5 dari xAI. Klip hingga 15 detik pada 480p, 720p, atau 1080p dengan bingkai awal opsional. Resolusinya lebih tinggi dari Grok T2V dengan biaya sekitar dua kali lipat. Aturan kontennya lebih longgar dari Veo dan Sora, dengan pembatasan pada konten eksplisit.",
        lyria3ProPreview:
          "Lyria 3 versi premium dari Google, masih dalam pratinjau. Dirancang untuk membuat lagu utuh dengan kualitas produksi tinggi. Penyaringan konten Google berlaku. Harganya sekitar 1,5 kali Lyria 3. Perilaku model dan ketersediaannya masih bisa berubah selama pratinjau.",
        lyria3ClipPreview:
          "Lyria 3 Clip dari Google adalah model pratinjau untuk membuat klip musik pendek secara cepat dan murah. Cocok untuk intro, efek musik singkat, dan unggahan media sosial. Penyaringan konten arus utama berlaku. Untuk musik berdurasi lebih panjang, gunakan Lyria 3 atau Lyria 3 Pro Preview.",
        geminiNanoBanana21:
          "Nano Banana 2.1 dari Google. Membuat dan mengedit gambar langsung di obrolan dengan teks dan gambar dalam satu jawaban. Harga per gambarnya separuh Nano Banana versi awal yang digantikannya. Andal untuk edit yang presisi dan membuat teks terbaca jelas di gambar. Penyaringan konten arus utama berlaku, tanpa panggilan alat. Nano Banana Pro masih unggul untuk adegan rumit dengan biaya sekitar empat kali lipat.",
        seedream55:
          "Seedream 5.5 dari ByteDance membuat gambar dari teks atau mengedit dengan hingga sepuluh gambar referensi. Andal untuk potret, konsistensi karakter, dan adegan yang menggabungkan beberapa gambar. Harganya separuh Seedream 4.5 yang digantikannya. Aturan kontennya lebih longgar dari model arus utama, dengan pembatasan pada konten eksplisit.",
        flux3Image:
          "FLUX.3 dari Black Forest Labs membuat gambar dari teks atau gambar referensi dengan detail lebih tajam, teks lebih jelas, dan hasil yang lebih sesuai dengan prompt daripada FLUX.2. Lebih murah dari FLUX.2 Max yang digantikannya. Kebijakan kontennya longgar, dengan pembatasan pada konten eksplisit. FLUX.2 Pro masih lebih murah untuk pemakaian sehari-hari, sedangkan FLUX.3 Klein cocok untuk volume tinggi.",
        flux3Klein:
          "FLUX.3 versi kecil dan cepat. Termasuk model gambar termurah di katalog dan masih menerima gambar referensi untuk edit. Cocok untuk draf, gambar mini, dan pemrosesan massal. Detailnya di bawah FLUX.3 versi penuh. Aturan kontennya longgar, dengan pembatasan pada konten eksplisit.",
        flux31Image:
          "FLUX.3.1 dari Black Forest Labs. Membuat gambar dari teks atau mengedit dari hingga sepuluh gambar referensi, dengan detail lebih tajam dan teks lebih rapi. Harganya sekitar sepertiga FLUX.3 yang digantikannya. Aturan kontennya longgar, dengan pembatasan pada konten eksplisit. Untuk draf massal, FLUX.3 Klein tetap lebih murah.",
        gptImage26Flare:
          "GPT Image 2.6 varian cepat dari OpenAI. Menerima teks atau gambar referensi dan memberi hasil rapi dengan cepat, termasuk teks dan tata letak. Harganya sekitar dua pertiga Sunburst. Penyaringan konten ketat OpenAI berlaku. Untuk komposisi yang padat dan edit dengan banyak detail, gunakan varian Sunburst.",
        gptImage26Sunburst:
          "GPT Image 2.6 dari OpenAI yang disetel untuk menjaga detail. Cocok untuk komposisi padat, poster dengan banyak teks, dan penyuntingan bertahap tanpa kehilangan detail. Penyaringan konten ketat OpenAI berlaku. Flare lebih cepat dan murah jika detail halus kurang penting.",
        geminiOmni12Flash:
          "Gemini Omni 1.2 Flash adalah model video Google. Klip 3 sampai 15 detik dengan audio bawaan, resolusi 360p hingga 4K, dan kontrol bingkai awal serta akhir. Lebih murah dari Veo 3.1 Fast pada resolusi yang sama. Penyaringan konten Google berlaku.",
        grokImagineVideo15Lite:
          "Varian cepat dan murah Grok Imagine Video 1.5 dari xAI. Klip 1 sampai 15 detik pada 480p, 720p, atau 1080p, dengan bingkai awal opsional. Pada 720p, harganya kurang dari separuh Grok Imagine versi awal yang digantikannya. Varian ini mengutamakan kecepatan. Untuk kualitas lebih tinggi, pilih Grok Imagine Video 1.5 versi penuh. Aturan kontennya longgar, dengan pembatasan pada konten eksplisit.",
        wan30:
          "Wan 3.0 dari Alibaba membuat klip 2 sampai 30 detik dengan audio bawaan, resolusi 480p hingga 1080p, dan kontrol bingkai awal serta akhir. Menggantikan Wan 2.7. Pada 480p, biayanya separuh dari 720p. Cocok untuk klip panjang berbiaya hemat. Aturan kontennya longgar, dengan pembatasan pada konten eksplisit.",
        seedance2Mini:
          "Seedance 2.0 versi hemat. Membuat video dari teks atau gambar, dengan durasi 4 sampai 15 detik pada 480p atau 720p. Mendukung audio bawaan dan kontrol bingkai awal serta akhir. Per detiknya lebih murah dari Seedance 2.0 Fast. Cocok untuk draf dan klip media sosial. Pilih Seedance 2.0 jika perlu 4K. Aturan kontennya longgar, dengan pembatasan pada konten eksplisit.",
        seedance26:
          "Seedance 2.6 dari ByteDance membuat klip 4 sampai 30 detik lengkap dengan suara, dari teks atau dari bingkai pertama dan terakhir. Gambarnya hingga 4K, untuk adegan yang harus tampil matang.",
        seedance26Flash:
          "Versi cepat Seedance 2.6: 4 sampai 30 detik lengkap dengan suara, dari teks atau dari bingkai pertama dan terakhir, dalam 720p atau 1080p. Untuk draf dan rangkaian klip.",
        museVideo2:
          "Muse Video 2 dari Meta mengubah teks menjadi klip 720p berdurasi 4 sampai 30 detik dengan suara yang sesuai. Untuk iklan, storyboard, dan media sosial.",
        seedance25Flash:
          "Seedance 2.5 Flash adalah varian cepat Seedance 2.5 dari ByteDance. Membuat video dari teks atau gambar, dengan durasi 4 sampai 30 detik pada 480p atau 720p dan audio bawaan. Harganya sedikit lebih murah dari Seedance 2.5 versi penuh pada kedua resolusi. Cocok untuk klip panjang berbiaya hemat. Berjalan secara anonim lewat Venice.ai. Aturan kontennya longgar, dengan pembatasan pada konten eksplisit.",
        seedance25Uncensored:
          "Seedance 2.5 dari ByteDance tanpa sensor, disediakan lewat AI/ML API. Video dari teks atau dari gambar awal, 4 sampai 30 detik, 480p atau 720p, tanpa suara. Menampilkan ketelanjangan dan adegan sensual yang ditolak Seedance 2.5 biasa. Adegan seks eksplisit keluar dalam versi yang diperhalus, dan pemeriksaan output milik ByteDance masih menghentikan sebagian klip; klip yang dihentikan tidak ditagih. Kelas tanpa sensor, khusus 18+.",
        seedance25FlashUncensored:
          "Seedance 2.5 Flash yang cepat, tanpa sensor, disediakan lewat AI/ML API. Video dari teks, 4 sampai 30 detik pada 480p, tanpa suara. Ketelanjangan dan adegan sensual yang sama dengan Seedance 2.5 Uncensored, dengan gerakan dan anatomi sedikit lebih lemah, tetapi sekitar seperempat lebih murah. Adegan seks eksplisit keluar dalam versi yang diperhalus. Kelas tanpa sensor, khusus 18+.",
        wan30Uncensored:
          "Wan 3.0 dari Alibaba seperti yang dijalankan Venice.ai, tanpa sensor. Video dari teks atau dari gambar awal, 2 sampai 30 detik, 480p sampai 1080p, dengan suara. Gambar awalmu tetap jadi frame pertama, jadi karakternya terlihat sama di setiap klip, adegan eksplisit juga. Kelas tanpa sensor, khusus 18+.",
        wan22EnhancedUncensored:
          "Versi terbuka Wan 2.2 dari Venice.ai untuk menghidupkan gambar tanpa batasan. Butuh gambar awal, menjadikannya frame pertama, lalu menganimasikannya jadi klip 5 atau 8 detik pada 480p atau 720p, tanpa suara. Adegan eksplisit boleh. Per detik lebih murah daripada Wan 3.0 Uncensored. Kelas tanpa sensor, khusus 18+.",
        seedream55Uncensored:
          "Khusus usia 18 tahun ke atas. Seedream 5.5 dari ByteDance mengubah teks atau gambar referensi menjadi gambar dua megapiksel dengan tanda air AI yang terlihat jelas. Model ini bisa membuat adegan eksplisit dewasa, tetapi AI/ML API menyaring permintaan: sekitar 9% ditolak (~5% karena kebijakan penggunaan, ~4% karena hak cipta, diukur dari 1.632 permintaan). Percobaan yang ditolak tidak dikenai biaya. Kategori terbuka, disaring oleh AI/ML API.",
        hailuo3Max:
          "Hailuo 3 Max dari MiniMax adalah varian Hailuo 3 yang dilatih agar lebih cepat. Klip 5 sampai 15 detik pada 768p atau 480p, dengan kontrol bingkai awal dan akhir, tanpa suara. Biayanya jauh di bawah Hailuo 3. Cocok untuk mencoba variasi dengan cepat. Hailuo 3 mendukung resolusi 2K dan audio bawaan. Aturan kontennya longgar, dengan pembatasan pada konten eksplisit.",
        runwayGen45:
          "Gen-4.5 dari Runway memberi gerakan bergaya sinema dan hasil yang mengikuti prompt dengan baik. Menerima teks atau bingkai awal. Klip 2 sampai 10 detik pada 720p, tanpa suara. Harga per detiknya di kelas menengah atas. Cocok untuk adegan bergaya film. Jika memerlukan suara, gunakan Veo 3.1 Fast atau Wan 3.0. Aturan kontennya longgar, dengan pembatasan pada konten eksplisit.",
      },
    },
  },
  speechToText: {
    models: {
      descriptions: {
        openaiWhisper:
          "Whisper dari OpenAI adalah model pengenalan ucapan yang dilatih dengan 99 bahasa. Cocok untuk mentranskripsi wawancara, catatan suara, dan rapat. Tetap andal saat menghadapi aksen atau suara latar, dengan biaya rendah per penggunaan. Model ini tidak memberi label pembicara dan kadang mengarang teks saat hening berlangsung lama. Untuk pilihan OpenAI yang lebih baru, coba GPT-4o Mini Transcribe.",
        deepgramNova3:
          "Transkripsi Deepgram lewat Eden AI, dengan pengenalan ragam bahasa Portugis menurut wilayah.",
        deepgramNova2:
          "Deepgram Nova-2 mentranskripsi ucapan dengan cepat dan akurat meski ada suara latar.",
        whisperLargeV3:
          "Whisper Large V3 adalah model pengenalan suara berbobot terbuka dari OpenAI yang mendukung 99 bahasa.",
        voxtralSmall:
          "Transkripsikan rekaman ucapan dengan Voxtral Small dari Mistral.",
        voxtralMini:
          "Voxtral Mini Transcribe dari Mistral mentranskripsi rekaman hingga 10 menit, membedakan pembicara, dan memberi penanda waktu per segmen.",
        voxtralMini31:
          "Voxtral Mini 3.1 dari Mistral mengubah rekaman menjadi teks. Pilihan pertama untuk ucapan selain bahasa Inggris.",
        qwen3Asr:
          "Transkripsikan ucapan dalam 30 bahasa dan 22 dialek Tionghoa dengan Qwen3 ASR.",
        parakeetV3:
          "Transkripsikan ucapan dalam 25 bahasa Eropa, dengan deteksi bahasa dan tanda baca otomatis.",
        cohereTranscribe2Nano:
          "Model pengenal suara ringkas dari Cohere mentranskripsikan rekaman dalam 14 bahasa.",
        cohereTranscribe2:
          "Model pengenal suara Cohere yang lebih besar mentranskripsikan rekaman dalam 14 bahasa.",
        geminiTranscribe1:
          "Transkripsikan rekaman suara dalam hingga 93 bahasa dengan Google Gemini.",
        nemotron35Transcribe:
          "Transkripsikan audio hingga satu jam dalam 40 bahasa dengan NVIDIA Nemotron.",
        nemotronAsr:
          "Nemotron ASR adalah model pengenalan suara terbuka dari NVIDIA dengan latensi rendah dan dukungan untuk 40 setelan bahasa dan wilayah.",
        gpt4oMiniTranscribe:
          "GPT-4o Mini Transcribe menghasilkan lebih sedikit kesalahan kata dan mendeteksi bahasa dengan lebih baik dari Whisper.",
      },
    },
  },
  textToSpeech: {
    models: {
      descriptions: {
        openaiAlloy:
          "Alloy adalah suara OpenAI dengan nada netral, tanpa kesan jelas maskulin atau feminin, dan tempo stabil. Cocok untuk narasi, penjelasan, dan materi profesional yang membutuhkan suara yang tidak mencolok. Biayanya hanya sebagian kecil dari suara ElevenLabs. Nadanya kurang hangat dari Nova dan kurang berat dari Onyx.",
        openaiNova:
          "Nova adalah suara OpenAI bernada feminin yang cerah, hangat, dan ramah. Cocok untuk asisten, aplikasi percakapan, dan bacaan bernuansa ceria. Biayanya rendah. Untuk materi serius atau formal, Onyx lebih cocok.",
        openaiOnyx:
          "Onyx adalah suara pria dari OpenAI dengan nada rendah, tenang, dan berwibawa. Cocok untuk dokumenter, narasi formal, dan pengumuman. Biayanya rendah. Untuk obrolan santai, Nova terdengar lebih ringan dan ramah.",
        openaiEcho:
          "OpenAI Echo terdengar jernih dengan pelafalan jelas dan ritme alami.",
        openaiShimmer:
          "OpenAI Shimmer menawarkan suara ekspresif dan dinamis untuk konten yang butuh variasi intonasi.",
        openaiFable: "OpenAI Fable menawarkan suara ekspresif untuk bercerita.",
        elevenlabsRachel:
          "ElevenLabs Rachel menawarkan suara wanita yang alami dengan beragam ekspresi emosi.",
        elevenlabsJosh:
          "ElevenLabs Josh menawarkan suara pria yang alami dengan nada percakapan.",
        elevenlabsBella:
          "ElevenLabs Bella menawarkan suara wanita yang hangat dan lembut.",
        elevenlabsAdam:
          "ElevenLabs Adam menawarkan suara pria bernada profesional untuk pembuatan konten.",
        elevenlabsRachelTurbo:
          "ElevenLabs Rachel Turbo memakai suara yang sama pada v4 Turbo. Harganya separuh dan responsnya nyaris seketika.",
        elevenlabsJoshTurbo:
          "ElevenLabs Josh Turbo memakai suara yang sama pada v4 Turbo. Harganya separuh dan responsnya nyaris seketika.",
        elevenlabsBellaTurbo:
          "ElevenLabs Bella Turbo memakai suara yang sama pada v4 Turbo. Harganya separuh dan responsnya nyaris seketika.",
        elevenlabsAdamTurbo:
          "ElevenLabs Adam Turbo memakai suara yang sama pada v4 Turbo. Harganya separuh dan responsnya nyaris seketika.",
        kokoroBella:
          "Kokoro Bella adalah model berbobot terbuka 82M dengan suara wanita beraksen Amerika yang hangat. Tanpa sensor.",
        qwen3Ryan:
          "Ryan membacakan teks dalam 10 bahasa, termasuk bahasa Jerman, dengan model suara terbuka Qwen3.",
        orpheusTara:
          "Tara membacakan teks bahasa Inggris dengan tempo dan intonasi yang ekspresif.",
        kokoroSarah:
          "Kokoro Sarah adalah model berbobot terbuka 82M dengan suara wanita beraksen Amerika yang jernih. Tanpa sensor.",
        kokoroNicole:
          "Kokoro Nicole adalah model berbobot terbuka 82M dengan suara wanita yang lembut dan tenang. Tanpa sensor.",
        kokoroAdam:
          "Kokoro Adam adalah model berbobot terbuka 82M dengan suara pria beraksen Amerika dan tempo stabil. Tanpa sensor.",
        kokoroMichael:
          "Kokoro Michael adalah model berbobot terbuka 82M dengan suara pria beraksen Amerika yang terdengar percaya diri. Tanpa sensor.",
        kokoroEmma:
          "Kokoro Emma adalah model berbobot terbuka 82M dengan suara wanita beraksen Britania. Tanpa sensor.",
        kokoroGeorge:
          "Kokoro George adalah model berbobot terbuka 82M dengan suara pria beraksen Britania. Tanpa sensor.",
        voxtralPaul:
          "Bacakan teks bahasa Inggris dengan suara netral Paul lewat Voxtral Mini.",
        inworldAshley:
          "Inworld Ashley menawarkan suara wanita yang ceria, dengan respons cepat dan biaya rendah.",
        pollyInes: "Suara alami dalam bahasa Portugis Eropa dari Amazon Polly.",
        pollyCamila:
          "Suara alami dalam bahasa Portugis Brasil dari Amazon Polly.",
        inworldMaite:
          "Suara berbahasa Portugis Brasil untuk narasi dan percakapan sehari-hari.",
        inworldCraig:
          "Inworld Craig menawarkan suara pria beraksen Britania dengan respons cepat dan biaya rendah.",
        xaiEve:
          "xAI Eve menawarkan suara wanita yang ekspresif dengan kontrol emosi langsung di dalam teks.",
        geminiZephyr:
          "Gemini Zephyr menawarkan suara wanita bernada cerah dalam 100+ bahasa, dengan instruksi cara membacakan teks.",
        geminiPuck:
          "Gemini Puck menawarkan suara pria bernada ceria dalam 100+ bahasa, dengan instruksi cara membacakan teks.",
        elevenlabsV4Voice:
          "Suara ElevenLabs v4. Kualitas studio dengan napas alami dan emosi nyata dalam lebih dari 70 bahasa.",
        elevenlabsV4TurboVoice:
          "Suara ElevenLabs v4 Turbo. Sealami v4, merespons lebih cepat, dan harganya separuh.",
        elevenlabsV3Voice:
          "Suara ElevenLabs v3 untuk membacakan cerita. Tag audio seperti [whispers], [sighs], atau [laughs] mengatur emosi dalam lebih dari 70 bahasa.",
        minimaxSpeechVoice:
          "Suara karakter MiniMax Speech 2.8 HD. Pembawaan ekspresif untuk narasi, buku audio, dan roleplay.",
        maiVoice:
          "Suara penutur asli Microsoft MAI-Voice 2.1. Kualitas studio, stabil di teks panjang, membaca dalam bahasanya sendiri.",
        geminiVoice:
          "Suara Gemini. Membaca lebih dari 100 bahasa dan mengikuti petunjuk cara membaca.",
        openaiMiniVoice:
          "Suara OpenAI GPT-4o mini TTS. Nada alami, banyak bahasa, harga per karakter rendah.",
        kokoroVoice:
          "Suara Kokoro. Model terbuka 82M dengan harga per karakter terendah. Tanpa sensor.",
        xaiVoice:
          "Suara xAI. Ucapan ekspresif dalam lebih dari 20 bahasa, emosi diatur lewat tag di dalam teks.",
        orpheusVoice:
          "Suara Orpheus. Model terbuka 3B dengan tempo bahasa Inggris yang alami serta efek seperti tawa dan desahan.",
        qwen3Voice:
          "Suara Qwen3 TTS. Model terbuka yang membaca 10 bahasa, termasuk bahasa Inggris dan Jerman.",
        deepgramAuraVoice:
          "Suara Deepgram Aura-2. Jernih dan cepat merespons, dibuat untuk percakapan real-time. Membaca dalam bahasanya sendiri.",
        inworldMaxVoice:
          "Suara Inworld TTS 1.5 Max. Model terbaik Inworld: alami dan ekspresif, dalam bahasa suara itu sendiri.",
        voxtralVoice:
          "Suara Mistral Voxtral dengan satu suasana hati tetap, tertulis di namanya. Netral untuk teks panjang, sisanya untuk adegan dan dialog.",
      },
    },
  },
};
