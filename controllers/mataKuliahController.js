const supabaseAdmin = require('../config/supabaseAdmin');

// Mengambil semua data mata kuliah
exports.getAllMataKuliah = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('mata_kuliah')
      .select('*')
      .order('kode_mk', { ascending: true });

    if (error) throw error;

    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: 'Gagal mengambil data mata kuliah',
      error: error.message
    });
  }
};

// Menambahkan mata kuliah
exports.createMataKuliah = async (req, res) => {
  try {
    const { kode_mk, nama_mk, sks, semester, dosen_id } = req.body;

    const { data, error } = await supabaseAdmin
      .from('mata_kuliah')
      .insert([{
        kode_mk,
        nama_mk,
        sks,
        semester,
        dosen_id: dosen_id || null
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      message: 'Mata kuliah berhasil ditambahkan',
      data
    });
  } catch (error) {
    res.status(500).json({
      message: 'Gagal menambahkan mata kuliah',
      error: error.message
    });
  }
};

// Mengedit mata kuliah
exports.updateMataKuliah = async (req, res) => {
  try {
    const { id } = req.params;
    const { kode_mk, nama_mk, sks, semester, dosen_id } = req.body;

    const { data, error } = await supabaseAdmin
      .from('mata_kuliah')
      .update({
        kode_mk,
        nama_mk,
        sks,
        semester,
        dosen_id: dosen_id || null
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: 'Mata kuliah berhasil diperbarui',
      data
    });
  } catch (error) {
    res.status(500).json({
      message: 'Gagal memperbarui mata kuliah',
      error: error.message
    });
  }
};

// Menghapus mata kuliah
exports.deleteMataKuliah = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabaseAdmin
      .from('mata_kuliah')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({
      message: 'Mata kuliah berhasil dihapus'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Gagal menghapus mata kuliah',
      error: error.message
    });
  }
};