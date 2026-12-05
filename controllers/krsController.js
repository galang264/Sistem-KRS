
const supabaseAdmin = require('../config/supabaseAdmin');

// ===================================
// HELPER: MENGAMBIL DATA MAHASISWA
// ===================================

async function getMahasiswaLogin(userId) {
    const { data, error } = await supabaseAdmin
        .from('mahasiswa')
        .select('id')
        .eq('id', userId)
        .single();

    if (error) throw error;
    return data;
}

// ===================================
// HELPER: MENGAMBIL ID MK YANG SUDAH DISETUJUI
// ===================================

async function getApprovedMatkulIds(mahasiswaId) {
    const { data, error } = await supabaseAdmin
        .from('krs')
        .select(`
            detail_krs (
                mata_kuliah_id
            )
        `)
        .eq('mahasiswa_id', mahasiswaId)
        .eq('status', 'disetujui');

    if (error) throw error;

    const ids = [];

    (data || []).forEach(krs => {
        (krs.detail_krs || []).forEach(detail => {
            ids.push(String(detail.mata_kuliah_id));
        });
    });

    return [...new Set(ids)];
}

// ===================================
// MENGAMBIL SEMUA DATA KRS (ADMIN)
// ===================================

exports.getAllKRS = async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('krs')
            .select(`
                id,
                mahasiswa_id,
                semester_akademik,
                status,
                tanggal_pengisian,
                mahasiswa (
                    nim,
                    nama_mahasiswa,
                    program_studi
                ),
                detail_krs (
                    id,
                    mata_kuliah (
                        id,
                        kode_mk,
                        nama_mk,
                        sks,
                        semester
                    )
                )
            `)
            .order('tanggal_pengisian', { ascending: false });

        if (error) throw error;

        const hasil = (data || []).map(krs => {
            const detail = krs.detail_krs || [];

            const totalSKS = detail.reduce((total, item) => {
                return total + Number(item.mata_kuliah?.sks || 0);
            }, 0);

            return {
                ...krs,
                total_sks: totalSKS
            };
        });

        res.json({
            success: true,
            data: hasil
        });

    } catch (error) {
        console.error('Error mengambil KRS:', error);

        res.status(500).json({
            success: false,
            message: 'Gagal mengambil data KRS.',
            error: error.message
        });
    }
};

// ===================================
// MATA KULIAH YANG SUDAH DISETUJUI
// ===================================

exports.getMataKuliahSudahDiambil = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const mahasiswa = await getMahasiswaLogin(userId);

        const ids = await getApprovedMatkulIds(mahasiswa.id);

        res.json({
            success: true,
            data: ids
        });

    } catch (error) {
        console.error('Error mengambil mata kuliah:', error);

        res.status(500).json({
            success: false,
            message: 'Gagal mengambil mata kuliah yang sudah disetujui.',
            error: error.message
        });
    }
};

// ===================================
// MENYIMPAN KRS MAHASISWA
// ===================================

exports.createKRS = async (req, res) => {
    let krsId = null;
    let krsBaruDibuat = false;

    try {
        const { semester_akademik, mata_kuliah } = req.body;

        // Validasi input
        if (
            !semester_akademik ||
            !Array.isArray(mata_kuliah) ||
            mata_kuliah.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Semester dan minimal satu mata kuliah wajib dipilih.'
            });
        }

        // Cegah ID duplikat
        const daftarIdMK = [...new Set(
            mata_kuliah.map(id => String(id))
        )];

        if (daftarIdMK.length !== mata_kuliah.length) {
            return res.status(400).json({
                success: false,
                message: 'Terdapat mata kuliah yang dipilih lebih dari satu kali.'
            });
        }

        // Ambil mahasiswa yang login
        const userId = req.session.user.id;
        const mahasiswa = await getMahasiswaLogin(userId);

        // Ambil data mata kuliah dari database
        const { data: daftarMatkul, error: matkulError } =
            await supabaseAdmin
                .from('mata_kuliah')
                .select('id, kode_mk, nama_mk, sks')
                .in('id', daftarIdMK);

        if (matkulError) throw matkulError;

        if (!daftarMatkul || daftarMatkul.length !== daftarIdMK.length) {
            return res.status(400).json({
                success: false,
                message: 'Ada mata kuliah yang tidak ditemukan.'
            });
        }

        // CEK MATA KULIAH YANG SUDAH DISETUJUI
        const matkulSudahDiambil = await getApprovedMatkulIds(mahasiswa.id);

        const matkulDuplikat = daftarMatkul.filter(matkul =>
            matkulSudahDiambil.includes(String(matkul.id))
        );

        if (matkulDuplikat.length > 0) {
            return res.status(400).json({
                success: false,
                message:
                    'Mata kuliah berikut sudah pernah disetujui dan tidak boleh diambil ulang: ' +
                    matkulDuplikat.map(m => m.nama_mk).join(', ')
            });
        }

        // HITUNG TOTAL SKS DARI DATABASE
        const totalSKS = daftarMatkul.reduce(
            (total, matkul) => total + Number(matkul.sks),
            0
        );

        // BATAS MAKSIMAL 24 SKS
        if (totalSKS > 24) {
            return res.status(400).json({
                success: false,
                message: `Total pilihanmu ${totalSKS} SKS. Maksimal pengambilan adalah 24 SKS.`
            });
        }

        // CEK KRS SEMESTER INI
        const { data: krsLama, error: cekError } =
            await supabaseAdmin
                .from('krs')
                .select('id, status')
                .eq('mahasiswa_id', mahasiswa.id)
                .eq('semester_akademik', semester_akademik)
                .maybeSingle();

        if (cekError) throw cekError;

        if (krsLama && krsLama.status !== 'ditolak') {
            return res.status(409).json({
                success: false,
                message: 'Kamu sudah memiliki pengajuan KRS untuk semester ini.'
            });
        }

        // Jika KRS sebelumnya ditolak, gunakan kembali KRS tersebut
        if (krsLama && krsLama.status === 'ditolak') {
            krsId = krsLama.id;

            const { error: hapusDetailError } = await supabaseAdmin
                .from('detail_krs')
                .delete()
                .eq('krs_id', krsId);

            if (hapusDetailError) throw hapusDetailError;

            const { error: updateError } = await supabaseAdmin
                .from('krs')
                .update({
                    status: 'diajukan',
                    tanggal_pengisian: new Date().toISOString()
                })
                .eq('id', krsId);

            if (updateError) throw updateError;

        } else {
            // Buat KRS baru
            const { data: krsBaru, error: krsError } =
                await supabaseAdmin
                    .from('krs')
                    .insert({
                        mahasiswa_id: mahasiswa.id,
                        semester_akademik,
                        status: 'diajukan'
                    })
                    .select('id')
                    .single();

            if (krsError) throw krsError;

            krsId = krsBaru.id;
            krsBaruDibuat = true;
        }

        // Simpan detail KRS
        const detailKRS = daftarIdMK.map(id => ({
            krs_id: krsId,
            mata_kuliah_id: id
        }));

        const { error: detailError } = await supabaseAdmin
            .from('detail_krs')
            .insert(detailKRS);

        if (detailError) {
            // Bersihkan jika penyimpanan detail gagal
            if (krsBaruDibuat) {
                await supabaseAdmin
                    .from('krs')
                    .delete()
                    .eq('id', krsId);
            }

            throw detailError;
        }

        res.status(201).json({
            success: true,
            message: 'KRS berhasil diajukan!',
            data: {
                id: krsId,
                semester_akademik,
                jumlah_mata_kuliah: daftarIdMK.length,
                total_sks: totalSKS,
                status: 'diajukan'
            }
        });

    } catch (error) {
        console.error('Error menyimpan KRS:', error);

        res.status(500).json({
            success: false,
            message: 'Gagal menyimpan KRS.',
            error: error.message
        });
    }
};

// ===================================
// MENGAMBIL RIWAYAT KRS MAHASISWA
// ===================================

exports.getKRSsaya = async (req, res) => {
    try {
        const mahasiswa = await getMahasiswaLogin(req.session.user.id);

        const { data, error } = await supabaseAdmin
            .from('krs')
            .select(`
                id,
                semester_akademik,
                status,
                tanggal_pengisian,
                detail_krs (
                    id,
                    mata_kuliah (
                        id,
                        kode_mk,
                        nama_mk,
                        sks,
                        semester
                    )
                )
            `)
            .eq('mahasiswa_id', mahasiswa.id)
            .order('tanggal_pengisian', { ascending: false });

        if (error) throw error;

        res.json({
            success: true,
            data: data || []
        });

    } catch (error) {
        console.error('Error mengambil riwayat KRS:', error);

        res.status(500).json({
            success: false,
            message: 'Gagal mengambil riwayat KRS.',
            error: error.message
        });
    }
};

// ===================================
// MENGAMBIL DATA DASHBOARD MAHASISWA
// ===================================

exports.getDashboardMahasiswa = async (req, res) => {
    try {
        const mahasiswa = await supabaseAdmin
            .from('mahasiswa')
            .select(`
                id,
                nim,
                nama_mahasiswa,
                program_studi,
                angkatan,
                semester,
                dosen_pa
            `)
            .eq('id', req.session.user.id)
            .single();

        if (mahasiswa.error) throw mahasiswa.error;

        // Nama dosen PA
        let namaDosenPA = '-';

        if (mahasiswa.data.dosen_pa) {
            const { data: dosen, error } = await supabaseAdmin
                .from('dosen')
                .select('nama_dosen')
                .eq('id', mahasiswa.data.dosen_pa)
                .maybeSingle();

            if (error) throw error;

            if (dosen) {
                namaDosenPA = dosen.nama_dosen;
            }
        }

        // Ambil seluruh KRS mahasiswa
        const { data: daftarKRS, error: krsError } =
            await supabaseAdmin
                .from('krs')
                .select(`
                    id,
                    semester_akademik,
                    status,
                    tanggal_pengisian,
                    detail_krs (
                        id,
                        mata_kuliah (
                            id,
                            kode_mk,
                            nama_mk,
                            sks,
                            semester
                        )
                    )
                `)
                .eq('mahasiswa_id', mahasiswa.data.id)
                .order('tanggal_pengisian', { ascending: false });

        if (krsError) throw krsError;

        const krsTerakhir = daftarKRS?.[0] || null;
        const detailMatkul = krsTerakhir?.detail_krs || [];

        const jumlahMK = detailMatkul.length;

        const totalSKS = detailMatkul.reduce((total, detail) => {
            return total + Number(detail.mata_kuliah?.sks || 0);
        }, 0);

        res.json({
            success: true,
            data: {
                mahasiswa: {
                    id: mahasiswa.data.id,
                    nim: mahasiswa.data.nim,
                    nama_mahasiswa: mahasiswa.data.nama_mahasiswa,
                    program_studi: mahasiswa.data.program_studi,
                    angkatan: mahasiswa.data.angkatan,
                    semester: mahasiswa.data.semester,
                    dosen_pa: namaDosenPA
                },
                ringkasan: {
                    jumlah_mata_kuliah: jumlahMK,
                    total_sks: totalSKS,
                    status_krs: krsTerakhir
                        ? krsTerakhir.status
                        : 'Belum Ada',
                    semester_akademik: krsTerakhir
                        ? krsTerakhir.semester_akademik
                        : '-'
                },
                krs_terakhir: krsTerakhir
            }
        });

    } catch (error) {
        console.error('Error mengambil dashboard mahasiswa:', error);

        res.status(500).json({
            success: false,
            message: 'Gagal mengambil data dashboard mahasiswa.',
            error: error.message
        });
    }
};

// ===================================
// MENGAMBIL PENGAJUAN KRS DOSEN PA
// ===================================

exports.getKRSdosen = async (req, res) => {
    try {
        const userId = req.session.user.id;

        const { data: dosen, error: dosenError } = await supabaseAdmin
            .from('dosen')
            .select('id')
            .eq('user_id', userId)
            .maybeSingle();

        if (dosenError) throw dosenError;

        if (!dosen) {
            return res.status(404).json({
                success: false,
                message: 'Data dosen tidak ditemukan.'
            });
        }

        const { data: mahasiswa, error: mahasiswaError } =
            await supabaseAdmin
                .from('mahasiswa')
                .select('id')
                .eq('dosen_pa', dosen.id);

        if (mahasiswaError) throw mahasiswaError;

        if (!mahasiswa || mahasiswa.length === 0) {
            return res.json({
                success: true,
                data: []
            });
        }

        const daftarIdMahasiswa = mahasiswa.map(item => item.id);

        const { data, error } = await supabaseAdmin
            .from('krs')
            .select(`
                id,
                mahasiswa_id,
                semester_akademik,
                status,
                tanggal_pengisian,
                mahasiswa (
                    nim,
                    nama_mahasiswa,
                    program_studi
                ),
                detail_krs (
                    id,
                    mata_kuliah (
                        id,
                        kode_mk,
                        nama_mk,
                        sks,
                        semester
                    )
                )
            `)
            .in('mahasiswa_id', daftarIdMahasiswa)
            .order('tanggal_pengisian', { ascending: false });

        if (error) throw error;

        const hasil = (data || []).map(krs => {
            const detail = krs.detail_krs || [];

            const totalSKS = detail.reduce((total, item) => {
                return total + Number(item.mata_kuliah?.sks || 0);
            }, 0);

            return {
                ...krs,
                total_sks: totalSKS
            };
        });

        res.json({
            success: true,
            data: hasil
        });

    } catch (error) {
        console.error('Error mengambil KRS dosen:', error);

        res.status(500).json({
            success: false,
            message: 'Gagal mengambil pengajuan KRS.',
            error: error.message
        });
    }
};

// ===================================
// MENYETUJUI ATAU MENOLAK KRS
// ===================================

exports.validasiKRS = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const userId = req.session.user.id;

        if (!['disetujui', 'ditolak'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status hanya boleh disetujui atau ditolak.'
            });
        }

        // Cari dosen yang sedang login
        const { data: dosen, error: dosenError } = await supabaseAdmin
            .from('dosen')
            .select('id')
            .eq('user_id', userId)
            .maybeSingle();

        if (dosenError) throw dosenError;

        if (!dosen) {
            return res.status(404).json({
                success: false,
                message: 'Data dosen tidak ditemukan.'
            });
        }

        // Pastikan KRS milik mahasiswa bimbingan dosen
        const { data: krs, error: krsError } = await supabaseAdmin
            .from('krs')
            .select(`
                id,
                status,
                mahasiswa!inner (
                    dosen_pa
                )
            `)
            .eq('id', id)
            .maybeSingle();

        if (krsError) throw krsError;

        if (!krs) {
            return res.status(404).json({
                success: false,
                message: 'Pengajuan KRS tidak ditemukan.'
            });
        }

        const dataMahasiswa = Array.isArray(krs.mahasiswa)
            ? krs.mahasiswa[0]
            : krs.mahasiswa;

        if (!dataMahasiswa || dataMahasiswa.dosen_pa !== dosen.id) {
            return res.status(403).json({
                success: false,
                message: 'Kamu tidak berwenang memvalidasi KRS ini.'
            });
        }

        if (krs.status !== 'diajukan') {
            return res.status(400).json({
                success: false,
                message: 'KRS ini sudah pernah divalidasi.'
            });
        }

        // Perbarui status
        const { data, error } = await supabaseAdmin
            .from('krs')
            .update({ status })
            .eq('id', id)
            .eq('status', 'diajukan')
            .select()
            .single();

        if (error) throw error;

        res.json({
            success: true,
            message: status === 'disetujui'
                ? 'KRS berhasil disetujui.'
                : 'KRS berhasil ditolak.',
            data
        });

    } catch (error) {
        console.error('Error validasi KRS:', error);

        res.status(500).json({
            success: false,
            message: 'Gagal memvalidasi KRS.',
            error: error.message
        });
    }
};
