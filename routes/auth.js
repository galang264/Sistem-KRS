
const express = require('express');
const router = express.Router();

const createSupabaseClient = require('../config/supabase');

// ===================================
// PROSES LOGIN
// ===================================

router.post('/login', async (req, res) => {
    let supabase;

    try {
        const { email, password, role } = req.body;

        // Validasi input
        if (!email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: 'Semua kolom wajib diisi.'
            });
        }

        // Validasi role
        const allowedRoles = ['admin', 'mahasiswa', 'dosen'];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Role tidak valid.'
            });
        }

        // Buat Supabase client
        supabase = createSupabaseClient();

        // Login menggunakan Supabase Auth
        const { data, error } =
            await supabase.auth.signInWithPassword({
                email,
                password
            });

        if (error || !data.user) {
            return res.status(401).json({
                success: false,
                message: 'Email atau password salah.'
            });
        }

        // Ambil profil pengguna
        const { data: profile, error: profileError } =
            await supabase
                .from('profiles')
                .select('id, nama, role')
                .eq('id', data.user.id)
                .single();

        if (profileError || !profile) {
    console.error('Gagal mengambil profil:', profileError);

    return res.status(403).json({
        success: false,
        message: 'Profil pengguna gagal diambil. Periksa terminal server.'
    });
}

        // Validasi kecocokan role
        if (profile.role !== role) {
            return res.status(403).json({
                success: false,
                message: 'Role yang dipilih tidak sesuai dengan akun.'
            });
        }

        // Simpan session pengguna
        req.session.regenerate((err) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Gagal membuat session.'
                });
            }

            req.session.user = {
                id: profile.id,
                nama: profile.nama,
                email: data.user.email,
                role: profile.role
            };

            req.session.save((saveError) => {
                if (saveError) {
                    return res.status(500).json({
                        success: false,
                        message: 'Gagal menyimpan session.'
                    });
                }

                return res.json({
                    success: true,
                    message: 'Login berhasil!',
                    role: profile.role,
                    redirect: profile.role === 'mahasiswa'
                        ? '/dashboard/mahasiswa/home'
                        : `/dashboard/${profile.role}`
                });
            });
        });

    } catch (error) {
        console.error('Login error:', error);

        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
});

// ===================================
// CEK SESSION LOGIN
// ===================================

router.get('/me', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'Belum login.'
        });
    }

    res.json({
        success: true,
        user: req.session.user
    });
});

// ===================================
// LOGOUT
// ===================================

router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Gagal logout.'
            });
        }

        res.clearCookie('connect.sid');

        res.json({
            success: true,
            message: 'Logout berhasil.'
        });
    });
});

module.exports = router;
