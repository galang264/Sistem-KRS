
const supabaseAdmin = require('../config/supabaseAdmin');

// ===================================
// VALIDASI DOSEN PA
// ===================================

async function validasiDosenPA(dosen_pa) {
    if (!dosen_pa) {
        return {
            valid: false,
            message: 'Silakan pilih Dosen PA terlebih dahulu.'
        };
    }

    const { data, error } = await supabaseAdmin
        .from('dosen')
        .select('id')
        .eq('id', dosen_pa)
        .maybeSingle();

    if (error) throw error;

    if (!data) {
        return {
            valid: false,
            message: 'Dosen PA yang dipilih tidak ditemukan.'
        };
    }

    return { valid: true };
}

// ===================================
// MENAMPILKAN SEMUA MAHASISWA
// ===================================

exports.getAllMahasiswa = async (req, res) => {
    try {
        const { data: mahasiswa, error } = await supabaseAdmin
            .from('mahasiswa')
            .select('*')
            .order('nim', { ascending: true });

        if (error) throw error;

        const { data: dosen, error: dosenError } = await supabaseAdmin
            .from('dosen')
            .select('id, nidn, nama_dosen');

        if (dosenError) throw dosenError;

        const data = mahasiswa.map(m => {
            const dosenPA = dosen.find(
                d => String(d.id) === String(m.dosen_pa)
            );

            return {
                ...m,
                dosen_pa_nama: dosenPA
                    ? dosenPA.nama_dosen
                    : null
            };
        });

        res.json({
            success: true,
            data
        });

    } catch (error) {
        console.error('Error mengambil mahasiswa:', error);

        res.status(500).json({
            success: false,
            message: 'Gagal mengambil data mahasiswa.'
        });
    }
};

// ===================================
// MENAMBAHKAN MAHASISWA
// ===================================

exports.createMahasiswa = async (req, res) => {
    let authUserId = null;

    try {
        const {
            nim,
            nama_mahasiswa,
            program_studi,
            angkatan,
            semester,
            email,
            password,
            dosen_pa
        } = req.body;

        if (
            !nim ||
            !nama_mahasiswa ||
            !program_studi ||
            !angkatan ||
            !semester ||
            !email ||
            !password ||
            !dosen_pa
        ) {
            return res.status(400).json({
                success: false,
                message: 'Semua data wajib diisi, termasuk Dosen PA.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password minimal 8 karakter.'
            });
        }

        const validasi = await validasiDosenPA(dosen_pa);

        if (!validasi.valid) {
            return res.status(400).json({
                success: false,
                message: validasi.message
            });
        }

        // Membuat akun mahasiswa di Supabase Auth
        const { data: authData, error: authError } =
            await supabaseAdmin.auth.admin.createUser({
                email,
                password,
                email_confirm: true
            });

        if (authError) throw authError;

        authUserId = authData.user.id;

        // Membuat profil mahasiswa
        const { error: profileError } = await supabaseAdmin
            .from('profiles')
            .insert([{
                id: authUserId,
                nama: nama_mahasiswa,
                role: 'mahasiswa'
            }]);

        if (profileError) throw profileError;

        // Menyimpan data akademik mahasiswa
        const { data, error } = await supabaseAdmin
            .from('mahasiswa')
            .insert([{
                id: authUserId,
                nim,
                nama_mahasiswa,
                program_studi,
                angkatan: Number(angkatan),
                semester: Number(semester),
                dosen_pa
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            success: true,
            message: 'Akun dan data mahasiswa berhasil dibuat.',
            data
        });

    } catch (error) {
        console.error('Error menambahkan mahasiswa:', error);

        // Membersihkan data jika proses pembuatan gagal
        if (authUserId) {
            await supabaseAdmin
                .from('mahasiswa')
                .delete()
                .eq('id', authUserId);

            await supabaseAdmin
                .from('profiles')
                .delete()
                .eq('id', authUserId);

            await supabaseAdmin.auth.admin.deleteUser(authUserId);
        }

        res.status(500).json({
            success: false,
            message: error.message || 'Gagal membuat akun mahasiswa.'
        });
    }
};

// ===================================
// MENGEDIT DATA MAHASISWA
// ===================================

exports.updateMahasiswa = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nim,
            nama_mahasiswa,
            program_studi,
            angkatan,
            semester,
            dosen_pa
        } = req.body;

        if (
            !nim ||
            !nama_mahasiswa ||
            !program_studi ||
            !angkatan ||
            !semester ||
            !dosen_pa
        ) {
            return res.status(400).json({
                success: false,
                message: 'Data wajib diisi lengkap, termasuk Dosen PA.'
            });
        }

        const validasi = await validasiDosenPA(dosen_pa);

        if (!validasi.valid) {
            return res.status(400).json({
                success: false,
                message: validasi.message
            });
        }

        // Memperbarui data mahasiswa
        const { data, error } = await supabaseAdmin
            .from('mahasiswa')
            .update({
                nim,
                nama_mahasiswa,
                program_studi,
                angkatan: Number(angkatan),
                semester: Number(semester),
                dosen_pa
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        // Memperbarui nama pada profil
        const { error: profileError } = await supabaseAdmin
            .from('profiles')
            .update({
                nama: nama_mahasiswa
            })
            .eq('id', id);

        if (profileError) throw profileError;

        res.json({
            success: true,
            message: 'Data mahasiswa berhasil diperbarui.',
            data
        });

    } catch (error) {
        console.error('Error mengedit mahasiswa:', error);

        res.status(500).json({
            success: false,
            message: error.message || 'Gagal memperbarui data mahasiswa.'
        });
    }
};

// ===================================
// MENGHAPUS DATA MAHASISWA
// ===================================

exports.deleteMahasiswa = async (req, res) => {
    try {
        const { id } = req.params;

        const { error } = await supabaseAdmin
            .from('mahasiswa')
            .delete()
            .eq('id', id);

        if (error) throw error;

        res.json({
            success: true,
            message: 'Data mahasiswa berhasil dihapus.'
        });

    } catch (error) {
        console.error('Error menghapus mahasiswa:', error);

        res.status(500).json({
            success: false,
            message: error.message || 'Gagal menghapus data mahasiswa.'
        });
    }
};
