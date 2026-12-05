
const supabaseAdmin = require('../config/supabaseAdmin');

// ==========================================
// MENGAMBIL SEMUA DATA DOSEN (ADMIN)
// ==========================================
exports.getAllDosen = async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('dosen')
            .select('*')
            .order('nidn', { ascending: true });

        if (error) throw error;

        res.json({
            success: true,
            data
        });

    } catch (error) {
        console.error('Error mengambil data dosen:', error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// MENGAMBIL MAHASISWA BIMBINGAN (DOSEN)
// ==========================================
exports.getMahasiswaBimbingan = async (req, res) => {
    try {
        // Mengambil ID akun dosen yang sedang login
        const userId = req.session.user.id;

        // Mencari data dosen berdasarkan akun login
        const { data: dosen, error: dosenError } = await supabaseAdmin
            .from('dosen')
            .select('id, nama_dosen')
            .eq('user_id', userId)
            .maybeSingle();

        if (dosenError) throw dosenError;

        if (!dosen) {
            return res.json({
                success: true,
                data: [],
                message: 'Data dosen belum terhubung dengan akun login.'
            });
        }

        // Mengambil mahasiswa yang memiliki dosen_pa sesuai dosen login
        const { data, error } = await supabaseAdmin
            .from('mahasiswa')
            .select(`
                id,
                nim,
                nama_mahasiswa,
                program_studi,
                angkatan,
                semester
            `)
            .eq('dosen_pa', dosen.id)
            .order('nim', { ascending: true });

        if (error) throw error;

        res.json({
            success: true,
            data
        });

    } catch (error) {
        console.error('Error mengambil mahasiswa bimbingan:', error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// MENAMBAHKAN DOSEN SEKALIGUS AKUN LOGIN
// ==========================================
exports.createDosen = async (req, res) => {
    let authUserId = null;

    try {
        const { nidn, nama_dosen, email, password } = req.body;

        if (!nidn || !nama_dosen || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'NIDN, nama dosen, email, dan password wajib diisi.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password minimal 8 karakter.'
            });
        }

        const emailNormalized = email.trim().toLowerCase();

        // Membuat akun Supabase Auth
        const { data: authData, error: authError } =
            await supabaseAdmin.auth.admin.createUser({
                email: emailNormalized,
                password,
                email_confirm: true,
                user_metadata: {
                    nama: nama_dosen
                }
            });

        if (authError) throw authError;

        authUserId = authData.user.id;

        // Membuat profil dosen
        const { error: profileError } = await supabaseAdmin
            .from('profiles')
            .insert([{
                id: authUserId,
                nama: nama_dosen,
                role: 'dosen'
            }]);

        if (profileError) throw profileError;

        // Membuat data dosen sekaligus menghubungkan akun
        const { data, error: dosenError } = await supabaseAdmin
            .from('dosen')
            .insert([{
                nidn,
                nama_dosen,
                email: emailNormalized,
                user_id: authUserId
            }])
            .select()
            .single();

        if (dosenError) throw dosenError;

        res.status(201).json({
            success: true,
            message: 'Data dosen dan akun login berhasil dibuat.',
            data
        });

    } catch (error) {
        console.error('Error membuat akun dosen:', error.message);

        // Membersihkan akun jika proses pembuatan gagal
        if (authUserId) {
            await supabaseAdmin
                .from('profiles')
                .delete()
                .eq('id', authUserId);

            await supabaseAdmin.auth.admin.deleteUser(authUserId);
        }

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// MENGUBAH DATA DOSEN
// ==========================================
exports.updateDosen = async (req, res) => {
    try {
        const { id } = req.params;
        const { nidn, nama_dosen, email } = req.body;

        const { data, error } = await supabaseAdmin
            .from('dosen')
            .update({
                nidn,
                nama_dosen,
                email: email ? email.trim().toLowerCase() : email
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        // Memperbarui nama profil jika dosen memiliki akun
        if (data.user_id) {
            const { error: profileError } = await supabaseAdmin
                .from('profiles')
                .update({ nama: nama_dosen })
                .eq('id', data.user_id);

            if (profileError) throw profileError;
        }

        res.json({
            success: true,
            message: 'Data dosen berhasil diperbarui.',
            data
        });

    } catch (error) {
        console.error('Error mengubah dosen:', error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// MENGHAPUS DATA DOSEN
// ==========================================
exports.deleteDosen = async (req, res) => {
    try {
        const { id } = req.params;

        const { data: dosen, error: getError } = await supabaseAdmin
            .from('dosen')
            .select('user_id')
            .eq('id', id)
            .single();

        if (getError) throw getError;

        const { error } = await supabaseAdmin
            .from('dosen')
            .delete()
            .eq('id', id);

        if (error) throw error;

        if (dosen.user_id) {
            const { error: authError } =
                await supabaseAdmin.auth.admin.deleteUser(dosen.user_id);

            if (authError) {
                console.error(
                    'Data dosen terhapus, tetapi akun Auth gagal dihapus:',
                    authError.message
                );
            }
        }

        res.json({
            success: true,
            message: 'Data dosen berhasil dihapus.'
        });

    } catch (error) {
        console.error('Error menghapus dosen:', error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
