        /* ==========================================================================
           1. DEFINISI 16 FITUR GEJALA, KATEGORI & SINONIM BAHASA INDONESIA
           ========================================================================== */
        const SYMPTOM_FEATURES = [
            { key: 'demam', label: 'Demam', cat: 'umum_kulit', question: 'demam atau suhu tubuh terasa panas', keywords: ['demam', 'meriang', 'menggigil', 'panas dingin', 'suhu tinggi', 'suhu badan tinggi', 'suhu tubuh meningkat', 'suhu badan naik', 'badan panas', 'badan terasa panas', 'tubuh terasa panas', 'badan anget', 'febris'] },
            { key: 'flu', label: 'Pilek / Flu', cat: 'pernapasan', question: 'pilek, flu, atau hidung tersumbat', keywords: ['flu', 'pilek', 'ingus', 'meler', 'ingusan', 'hidung meler', 'hidung mampet', 'hidung tersumbat', 'hidung berair', 'rinorea', 'mampet'] },
            { key: 'batuk', label: 'Batuk', cat: 'pernapasan', question: 'batuk (kering atau berdahak)', keywords: ['batuk', 'batuk-batuk', 'berdahak', 'batuk kering', 'batuk terus'] },
            { key: 'sakit_tenggorokan', label: 'Sakit Tenggorokan', cat: 'pernapasan', question: 'sakit tenggorokan atau nyeri saat menelan', keywords: ['sakit tenggorokan', 'tenggorokan sakit', 'tenggorokan nyeri', 'nyeri tenggorokan', 'nyeri telan', 'nyeri saat menelan', 'sakit saat menelan', 'sakit menelan', 'radang tenggorokan', 'suara serak', 'serak'] },
            { key: 'sesak_napas', label: 'Sesak Napas', cat: 'pernapasan', question: 'sesak napas atau dada terasa berat saat bernapas', keywords: ['sesak napas', 'sesak nafas', 'sesak', 'dada sesak', 'engap', 'ngos ngosan', 'megap megap', 'napas tersengal', 'napas terengah-engah', 'susah ambil napas', 'sulit ambil napas', 'susah mengambil napas', 'sulit mengambil napas', 'susah bernapas', 'sulit bernapas', 'susah bernafas', 'sulit bernafas', 'susah napas', 'sulit napas', 'susah nafas', 'sulit nafas', 'napas pendek', 'nafas pendek', 'napas terasa berat', 'nafas terasa berat', 'napas terasa sesak', 'nafas terasa sesak', 'dispnea', 'dada terasa berat saat bernapas'] },
            { key: 'nyeri_otot', label: 'Nyeri Otot', cat: 'umum_kulit', question: 'nyeri otot, pegal-pegal, atau nyeri sendi', keywords: ['nyeri otot', 'otot terasa sakit', 'pegal', 'pegal-pegal', 'badan pegal', 'linu', 'badan linu', 'nyeri sendi', 'sendi terasa sakit', 'kram otot', 'badan sakit', 'ngilu', 'mialgia'] },
            { key: 'sakit_kepala', label: 'Sakit Kepala', cat: 'umum_kulit', question: 'sakit kepala atau pusing', keywords: ['sakit kepala', 'kepala sakit', 'kepala pusing', 'pusing kepala', 'pusing', 'pening kepala', 'pening', 'mumet kepala', 'mumet', 'puyeng kepala', 'puyeng', 'nyeri kepala', 'nyeri di bagian kepala', 'kepala berdenyut', 'cenat cenut', 'migrain', 'cephalgia', 'cekot'] },
            { key: 'mual_muntah', label: 'Mual / Muntah', cat: 'pencernaan', question: 'mual atau muntah', keywords: ['mual', 'mual-mual', 'muntah', 'muntah-muntah', 'eneg', 'enek', 'enek banget', 'ingin muntah', 'rasa ingin muntah', 'nausea', 'emesis'] },
            { key: 'nyeri_ulu_hati', label: 'Nyeri Ulu Hati', cat: 'pencernaan', question: 'nyeri di ulu hati atau perut bagian atas', keywords: ['ulu hati', 'nyeri ulu hati', 'sakit ulu hati', 'maag', 'nyeri lambung', 'lambung perih', 'lambung terasa perih', 'perut bagian atas perih', 'perih di perut', 'asam lambung', 'asam lambung naik', 'asam lambung terasa naik', 'heartburn'] },
            { key: 'diare', label: 'Diare', cat: 'pencernaan', question: 'diare atau buang air besar cair', keywords: ['diare', 'mencret', 'mencret-mencret', 'bab cair', 'bab encer', 'buang air besar cair', 'buang air besar encer', 'sering bab', 'feses cair', 'tinja cair'] },
            { key: 'nyeri_perut', label: 'Nyeri Perut', cat: 'pencernaan', question: 'nyeri atau kram pada bagian perut', keywords: ['nyeri perut', 'sakit perut', 'perut sakit', 'perut melilit', 'mulas', 'mules', 'kram perut', 'perut kram', 'kembung', 'begah'] },
            { key: 'bintik_merah', label: 'Bintik Merah', cat: 'umum_kulit', question: 'muncul bintik-bintik merah atau ruam di kulit', keywords: ['bintik merah', 'bintik-bintik merah', 'ruam', 'ruam merah', 'ruam kulit', 'bercak merah', 'bintik'] },
            { key: 'lidah_kotor', label: 'Lidah Kotor', cat: 'pencernaan', question: 'lidah tampak kotor atau berselaput putih', keywords: ['lidah kotor', 'lidah putih', 'lidah berlapis putih', 'selaput putih pada lidah', 'ada selaput putih pada lidah', 'pahit di lidah', 'lidah terasa pahit', 'lidah berselaput'] },
            { key: 'bersin', label: 'Bersin-bersin', cat: 'pernapasan', question: 'sering bersin-bersin', keywords: ['bersin', 'bersin-bersin', 'bersin terus', 'sering bersin', 'hidung gatal', 'hidung terasa gatal', 'mata gatal', 'mata terasa gatal'] },
            { key: 'hilang_penciuman', label: 'Hilang Penciuman', cat: 'pernapasan', question: 'berkurang atau hilangnya indra penciuman/perasa', keywords: ['penciuman', 'indra penciuman hilang', 'kehilangan penciuman', 'penciuman berkurang', 'anosmia', 'tidak bisa mencium', 'tidak bisa mencium bau', 'hilang bau', 'hilang indra penciuman', 'tidak bisa mengecap', 'indra perasa hilang', 'rasa makanan hambar', 'tidak dapat mengenali bau'] },
            { key: 'lemas', label: 'Lemas', cat: 'umum_kulit', question: 'badan terasa lemas atau sangat kelelahan', keywords: ['lemas', 'badan lemas', 'lemah badan', 'badan terasa lemah', 'badan saya terasa lemah', 'saya terasa lemah', 'lelah', 'mudah lelah', 'letih', 'lesu', 'loyo', 'lunglai', 'capek', 'kecapekan', 'tidak bertenaga', 'kehabisan tenaga', 'tenaga saya rasa habis', 'drop', 'fatigue'] }
        ];

        const DISEASE_INFO = {
            'Influenza': {
                urgency: 'Rendah',
                description: 'Infeksi virus pada saluran pernapasan atas yang umum terjadi dan mudah menular melalui percikan udara.',
                solutions: [
                    'Istirahat cukup (7–8 jam sehari) agar sistem imun dapat melawan infeksi virus.',
                    'Jika mempertimbangkan obat untuk demam atau nyeri, tanyakan dahulu kepada dokter atau apoteker apakah obat itu cocok untuk Anda.',
                    'Gunakan uap air hangat atau semprotan saline untuk melegakan hidung tersumbat.'
                ],
                recommended: [
                    'Perbanyak air putih hangat, sup kaldu, atau teh dengan madu.',
                    'Gunakan masker saat berinteraksi dengan orang sekitar.',
                    'Konsumsi makanan bergizi dan buah kaya Vitamin C.'
                ],
                notRecommended: [
                    'Hindari minuman dingin/es dan makanan berminyak.',
                    'Jangan begadang atau melakukan olahraga berat.',
                    'Jangan minum antibiotik tanpa resep dokter.'
                ],
                redFlags: [
                    'Demam tidak turun setelah lebih dari 3–4 hari.',
                    'Mulai muncul sesak napas atau nyeri di dada.'
                ]
            },
            'ISPA': {
                urgency: 'Sedang',
                description: 'Infeksi akut pada saluran pernapasan (hidung, tenggorokan, hingga paru-paru) akibat virus atau bakteri.',
                solutions: [
                    'Periksakan ke dokter jika batuk berlangsung lebih dari seminggu atau disertai sesak napas.',
                    'Berkumur dengan air garam hangat untuk membantu meredakan radang tenggorokan.',
                    'Jaga sirkulasi udara dan kelembapan di dalam ruangan.'
                ],
                recommended: [
                    'Minum air putih hangat secara teratur untuk mengencerkan dahak.',
                    'Istirahat cukup di lingkungan bebas asap dan debu.',
                    'Gunakan masker saat berada di tempat umum.'
                ],
                notRecommended: [
                    'Hindari asap rokok, asap kendaraan, dan polusi udara.',
                    'Hindari makanan pedas, berminyak, dan minuman bersoda.'
                ],
                redFlags: [
                    'Napas terasa semakin pendek atau berbunyi (mengi).',
                    'Batuk disertai darah atau demam tinggi terus-menerus.'
                ]
            },
            'Demam Berdarah (DBD)': {
                urgency: 'Tinggi',
                description: 'Infeksi virus dengue yang ditularkan melalui gigitan nyamuk Aedes aegypti dan memerlukan pemantauan kadar trombosit.',
                solutions: [
                    'Segera ke dokter atau IGD untuk pemeriksaan darah (cek trombosit dan hematokrit).',
                    'Jangan memilih obat penurun demam sendiri; konsultasikan dulu dengan dokter atau apoteker.',
                    'Pantau kecukupan cairan setiap jam untuk mencegah dehidrasi.'
                ],
                recommended: [
                    'Perbanyak air putih, oralit, air kelapa, atau jus jambu biji.',
                    'Istirahat total di tempat tidur dan hindari gigitan nyamuk.'
                ],
                notRecommended: [
                    'Jika DBD dicurigai, hindari ibuprofen dan aspirin sampai mendapat arahan tenaga kesehatan karena dapat meningkatkan risiko perdarahan.',
                    'Jangan menunda tes darah jika demam tinggi menetap 2–3 hari.'
                ],
                redFlags: [
                    'Fase berbahaya bisa mulai saat demam turun, sering sekitar hari ke-3 sampai ke-7 sejak gejala pertama. Demam turun belum tentu berarti sembuh.',
                    'Segera ke IGD jika ada nyeri perut hebat atau muntah terus-menerus.',
                    'Segera ke IGD jika mimisan, gusi berdarah, muntah darah, atau BAB berdarah/hitam.',
                    'Segera ke IGD jika napas cepat, gelisah, sangat haus, sangat lemas, atau kulit pucat dan dingin.'
                ]
            },
            'Tipes (Demam Tifoid)': {
                urgency: 'Tinggi',
                description: 'Infeksi bakteri Salmonella typhi pada saluran pencernaan akibat makanan atau minuman yang kurang higienis.',
                solutions: [
                    'Periksakan diri ke dokter untuk memastikan penyebab dan menentukan pengobatan yang sesuai.',
                    'Istirahat total (bed rest) selama masa demam dan pemulihan.',
                    'Terapkan pola makan lunak porsi kecil namun sering.'
                ],
                recommended: [
                    'Konsumsi bubur, nasi tim, sup ayam hangat, dan telur rebus.',
                    'Minum air matang yang cukup dan cuci tangan sebelum makan.'
                ],
                notRecommended: [
                    'Hindari makanan pedas, asam, bersantan kental, dan lalapan mentah.',
                    'Jangan jajan sembarangan dan hindari aktivitas berat.'
                ],
                redFlags: [
                    'Demam tinggi bertahan lebih dari 5 hari.',
                    'Nyeri perut hebat atau pasien sangat lemas hingga sulit makan/minum.'
                ]
            },
            'GERD / Maag Akut': {
                urgency: 'Sedang',
                description: 'Kondisi naiknya asam lambung ke kerongkongan atau iritasi dinding lambung yang memicu nyeri ulu hati dan mual.',
                solutions: [
                    'Bila mempertimbangkan obat untuk keluhan lambung, konsultasikan pilihan yang sesuai kepada dokter atau apoteker.',
                    'Duduk tegak dan longgarkan pakaian di sekitar perut.',
                    'Atur jadwal makan teratur dengan porsi kecil setiap 3–4 jam.'
                ],
                recommended: [
                    'Tinggikan kepala saat tidur (2 bantal) agar asam lambung tidak naik.',
                    'Pilih makanan ramah lambung seperti oatmeal, pisang, dan roti gandum.'
                ],
                notRecommended: [
                    'Jangan langsung berbaring setelah makan (beri jeda 2–3 jam).',
                    'Hindari kopi, teh pekat, soda, cokelat, makanan pedas, dan asam.'
                ],
                redFlags: [
                    'Nyeri dada menjalar ke lengan/punggung atau muntah darah.',
                    'BAB berwarna hitam pekat atau sulit menelan.'
                ]
            },
            'Diare Akut': {
                urgency: 'Sedang',
                description: 'Peradangan saluran pencernaan akibat infeksi atau makanan tercemar yang ditandai dengan BAB cair berulang.',
                solutions: [
                    'Cegah dehidrasi dengan minum Oralit setiap selesai BAB cair.',
                    'Sebelum memakai obat atau suplemen untuk diare, tanyakan kepada dokter atau apoteker, terutama untuk anak.',
                    'Ke dokter jika diare tidak membaik lebih dari 2 hari.'
                ],
                recommended: [
                    'Makan bubur nasi, pisang, dan roti panggang yang mudah dicerna.',
                    'Minum air putih matang atau kuah sup hangat sedikit demi sedikit.'
                ],
                notRecommended: [
                    'Hindari susu dan produk olahannya sementara waktu.',
                    'Hindari makanan pedas, berminyak, bersantan, dan kafein.'
                ],
                redFlags: [
                    'Tanda dehidrasi berat (jarang BAK, pusing saat berdiri, mulut kering).',
                    'BAB disertai darah atau lendir.'
                ]
            },
            'Rinitis Alergi': {
                urgency: 'Rendah',
                description: 'Reaksi alergi pada selaput lendir hidung akibat pemicu seperti debu, bulu hewan, atau udara dingin.',
                solutions: [
                    'Identifikasi dan jauhi pemicu alergi di sekitar kamar.',
                    'Cuci hidung dengan larutan saline (NaCl 0.9%).',
                    'Jika gejala mengganggu, konsultasikan pilihan obat alergi kepada dokter atau apoteker.'
                ],
                recommended: [
                    'Rutin mengganti sprei dan membersihkan filter AC.',
                    'Gunakan masker saat membersihkan ruangan berdebu.'
                ],
                notRecommended: [
                    'Jangan menggosok mata atau hidung terlalu keras.',
                    'Hindari menumpuk karpet tebal atau boneka berbulu.'
                ],
                redFlags: [
                    'Disertai sesak napas atau napas berbunyi.',
                    'Terjadi pembengkakan di bibir atau kelopak mata.'
                ]
            },
            'COVID-19': {
                urgency: 'Tinggi',
                description: 'Infeksi saluran pernapasan akibat virus SARS-CoV-2 yang sering ditandai demam, batuk, sesak napas, dan hilang penciuman.',
                solutions: [
                    'Lakukan tes swab antigen/PCR dan segera konsultasikan ke dokter.',
                    'Isolasi mandiri di ruangan berventilasi baik.',
                    'Pantau saturasi oksigen (SpO2) secara berkala bila ada oksimeter.'
                ],
                recommended: [
                    'Istirahat total, banyak minum air putih, dan konsumsi makanan tinggi protein.',
                    'Gunakan masker medis saat berada dekat anggota keluarga.'
                ],
                notRecommended: [
                    'Jangan beraktivitas di luar rumah sebelum dipastikan aman.',
                    'Jangan mengonsumsi antivirus/antibiotik keras tanpa resep dokter.'
                ],
                redFlags: [
                    'Sesak napas yang memberat atau nyeri dada menetap.',
                    'Saturasi oksigen (SpO2) di bawah 94%.'
                ]
            }
        };

