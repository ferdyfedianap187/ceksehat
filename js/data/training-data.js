        /* ==========================================================================
           2. DATASET LATIH TERINTEGRASI (48 BARIS P001 - P048)
           ========================================================================== */
        // Urutan posisi pada setiap array `v` mengikuti SYMPTOM_FEATURES:
        // 0 demam, 1 flu, 2 batuk, 3 sakit_tenggorokan, 4 sesak_napas,
        // 5 nyeri_otot, 6 sakit_kepala, 7 mual_muntah, 8 nyeri_ulu_hati,
        // 9 diare, 10 nyeri_perut, 11 bintik_merah, 12 lidah_kotor,
        // 13 bersin, 14 hilang_penciuman, 15 lemas. Nilai 1 berarti dicentang,
        // nilai 0 berarti tidak dicentang pada contoh simulasi.
        // Data berikut adalah contoh simulasi buatan untuk tugas, bukan data pasien.
        // Jumlah contoh per kondisi tidak menggambarkan kejadian penyakit di masyarakat.
        // Sumber gejala umum dan batas pemakaian dicatat di docs/planning/perencanaan5.md.
        const RAW_RECORDS = [
            { id: 'P001', v: [1,1,1,1,0,1,1,0,0,0,0,0,0,1,0,1], diagnosis: 'Influenza' },
            { id: 'P002', v: [1,1,1,0,0,1,1,0,0,0,0,0,0,1,0,1], diagnosis: 'Influenza' },
            { id: 'P003', v: [1,1,1,1,0,0,1,0,0,0,0,0,0,0,0,1], diagnosis: 'Influenza' },
            { id: 'P004', v: [1,1,0,1,0,1,1,0,0,0,0,0,0,1,0,0], diagnosis: 'Influenza' },
            { id: 'P005', v: [1,1,1,0,0,1,0,0,0,0,0,0,0,1,0,1], diagnosis: 'Influenza' },
            { id: 'P006', v: [0,1,1,1,0,1,1,0,0,0,0,0,0,0,0,1], diagnosis: 'Influenza' },

            { id: 'P007', v: [1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,1], diagnosis: 'ISPA' },
            { id: 'P008', v: [1,0,1,1,1,0,1,0,0,0,0,0,0,0,0,1], diagnosis: 'ISPA' },
            { id: 'P009', v: [1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0], diagnosis: 'ISPA' },
            { id: 'P010', v: [0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,1], diagnosis: 'ISPA' },
            { id: 'P011', v: [1,0,1,1,1,0,0,0,0,0,0,0,0,0,0,1], diagnosis: 'ISPA' },
            { id: 'P012', v: [1,1,1,1,0,0,1,0,0,0,0,0,0,0,0,1], diagnosis: 'ISPA' },

            { id: 'P013', v: [1,0,0,0,0,1,1,1,0,0,1,1,0,0,0,1], diagnosis: 'Demam Berdarah (DBD)' },
            { id: 'P014', v: [1,0,0,0,0,1,1,1,0,0,0,1,0,0,0,1], diagnosis: 'Demam Berdarah (DBD)' },
            { id: 'P015', v: [1,0,0,0,0,1,1,0,0,0,1,1,0,0,0,1], diagnosis: 'Demam Berdarah (DBD)' },
            { id: 'P016', v: [1,0,0,0,0,1,1,1,0,0,0,1,0,0,0,0], diagnosis: 'Demam Berdarah (DBD)' },
            { id: 'P017', v: [1,0,0,0,0,1,0,1,0,0,1,1,0,0,0,1], diagnosis: 'Demam Berdarah (DBD)' },
            { id: 'P018', v: [1,0,0,0,0,1,1,1,0,0,0,0,0,0,0,1], diagnosis: 'Demam Berdarah (DBD)' },

            { id: 'P019', v: [1,0,0,0,0,1,1,1,0,1,1,0,1,0,0,1], diagnosis: 'Tipes (Demam Tifoid)' },
            { id: 'P020', v: [1,0,0,0,0,0,1,1,0,0,1,0,1,0,0,1], diagnosis: 'Tipes (Demam Tifoid)' },
            { id: 'P021', v: [1,0,0,0,0,1,1,1,0,1,1,0,1,0,0,0], diagnosis: 'Tipes (Demam Tifoid)' },
            { id: 'P022', v: [1,0,0,0,0,0,1,0,0,1,1,0,1,0,0,1], diagnosis: 'Tipes (Demam Tifoid)' },
            { id: 'P023', v: [1,0,0,0,0,1,0,1,0,0,1,0,1,0,0,1], diagnosis: 'Tipes (Demam Tifoid)' },
            { id: 'P024', v: [1,0,0,0,0,0,1,1,0,1,1,0,0,0,0,1], diagnosis: 'Tipes (Demam Tifoid)' },

            { id: 'P025', v: [0,0,0,1,1,0,0,1,1,0,1,0,0,0,0,0], diagnosis: 'GERD / Maag Akut' },
            { id: 'P026', v: [0,0,0,0,1,0,0,1,1,0,1,0,0,0,0,0], diagnosis: 'GERD / Maag Akut' },
            { id: 'P027', v: [0,0,0,1,0,0,0,1,1,0,1,0,0,0,0,1], diagnosis: 'GERD / Maag Akut' },
            { id: 'P028', v: [0,0,0,0,1,0,1,1,1,0,0,0,0,0,0,0], diagnosis: 'GERD / Maag Akut' },
            { id: 'P029', v: [0,0,0,0,0,0,0,1,1,0,1,0,0,0,0,0], diagnosis: 'GERD / Maag Akut' },
            { id: 'P030', v: [0,0,0,1,1,0,0,0,1,0,1,0,0,0,0,0], diagnosis: 'GERD / Maag Akut' },

            { id: 'P031', v: [0,0,0,0,0,0,0,1,0,1,1,0,0,0,0,1], diagnosis: 'Diare Akut' },
            { id: 'P032', v: [1,0,0,0,0,0,0,1,0,1,1,0,0,0,0,1], diagnosis: 'Diare Akut' },
            { id: 'P033', v: [0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,1], diagnosis: 'Diare Akut' },
            { id: 'P034', v: [0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,1], diagnosis: 'Diare Akut' },
            { id: 'P035', v: [1,0,0,0,0,0,0,1,0,1,1,0,0,0,0,0], diagnosis: 'Diare Akut' },
            { id: 'P036', v: [0,0,0,0,0,0,0,1,0,1,1,0,0,0,0,1], diagnosis: 'Diare Akut' },

            { id: 'P037', v: [0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0], diagnosis: 'Rinitis Alergi' },
            { id: 'P038', v: [0,1,1,0,0,0,1,0,0,0,0,0,0,1,0,0], diagnosis: 'Rinitis Alergi' },
            { id: 'P039', v: [0,1,0,1,0,0,0,0,0,0,0,0,0,1,0,0], diagnosis: 'Rinitis Alergi' },
            { id: 'P040', v: [0,1,0,0,0,0,0,0,0,0,0,0,0,1,1,0], diagnosis: 'Rinitis Alergi' },
            { id: 'P041', v: [0,1,1,0,0,0,0,0,0,0,0,0,0,1,0,0], diagnosis: 'Rinitis Alergi' },
            { id: 'P042', v: [0,1,0,0,0,0,1,0,0,0,0,0,0,1,0,0], diagnosis: 'Rinitis Alergi' },

            { id: 'P043', v: [1,1,1,1,1,1,1,0,0,0,0,0,0,0,1,1], diagnosis: 'COVID-19' },
            { id: 'P044', v: [1,0,1,1,1,1,0,0,0,0,0,0,0,0,1,1], diagnosis: 'COVID-19' },
            { id: 'P045', v: [1,1,1,0,1,0,1,0,0,0,0,0,0,0,1,1], diagnosis: 'COVID-19' },
            { id: 'P046', v: [1,0,1,1,0,1,1,0,0,0,0,0,0,0,1,1], diagnosis: 'COVID-19' },
            { id: 'P047', v: [1,1,1,1,1,0,0,0,0,0,0,0,0,0,1,0], diagnosis: 'COVID-19' },
            { id: 'P048', v: [1,0,1,0,1,1,1,0,0,0,0,0,0,0,1,1], diagnosis: 'COVID-19' }
        ];

        const TRAINING_DATASET = RAW_RECORDS.map(record => {
            const row = { id: record.id };
            SYMPTOM_FEATURES.forEach((feat, idx) => { row[feat.key] = record.v[idx]; });
            row.diagnosis = record.diagnosis;
            return row;
        });

