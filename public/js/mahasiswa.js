
const API_URL = '/api/mahasiswa';

let daftarMahasiswa = [];
let mahasiswaEditId = null;

// ===================================
// MENGAMBIL DATA MAHASISWA
// ===================================

async function loadMahasiswa() {
    const tbody = document.getElementById('mahasiswaTable');

    tbody.innerHTML = `
        <tr><td colspan="8">Memuat data mahasiswa...</td></tr>
    `;

    try {
        const response = await fetch(API_URL);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Gagal mengambil data.');
        }

        daftarMahasiswa = result.data || [];
        tampilkanMahasiswa(daftarMahasiswa);

        const total = document.getElementById('totalMahasiswa');
        if (total) total.textContent = daftarMahasiswa.length;

    } catch (error) {
        console.error(error);
        tbody.innerHTML = `
            <tr><td colspan="8">Gagal mengambil data mahasiswa.</td></tr>
        `;
    }
}

// ===================================
// MENAMPILKAN DATA KE TABEL
// ===================================

function tampilkanMahasiswa(data) {
    const tbody = document.getElementById('mahasiswaTable');

    if (!data.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align:center;">
                    Belum ada data mahasiswa.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = data.map((m, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(m.nim)}</td>
            <td>${escapeHTML(m.nama_mahasiswa)}</td>
            <td>${escapeHTML(m.program_studi)}</td>
            <td>${escapeHTML(m.angkatan)}</td>
            <td>${escapeHTML(m.semester)}</td>
            <td>${escapeHTML(m.dosen_pa || '-')}</td>
            <td>
                <button onclick="editMahasiswa('${m.id}')">Edit</button>
                <button onclick="hapusMahasiswa('${m.id}')">Hapus</button>
            </td>
        </tr>
    `).join('');
}

// ===================================
// MENCEGAH HTML INJECTION
// ===================================

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

// ===================================
// MEMBUKA FORM TAMBAH / EDIT
// ===================================

function bukaForm(data = null) {
    const container = document.getElementById('formMahasiswaContainer');
    const isEdit = data !== null;

    mahasiswaEditId = isEdit ? data.id : null;

    document.getElementById('formTitle').textContent =
        isEdit ? 'Edit Data Mahasiswa' : 'Tambah Mahasiswa Baru';

    document.getElementById('inputNim').value =
        isEdit ? data.nim : '';

    document.getElementById('inputNama').value =
        isEdit ? data.nama_mahasiswa : '';

    document.getElementById('inputProdi').value =
        isEdit ? data.program_studi : 'Sistem Informasi';

    document.getElementById('inputAngkatan').value =
        isEdit ? data.angkatan : 2026;

    document.getElementById('inputSemester').value =
        isEdit ? data.semester : '';

    document.getElementById('emailGroup').hidden = isEdit;
    document.getElementById('passwordGroup').hidden = isEdit;

    document.getElementById('inputEmail').required = !isEdit;
    document.getElementById('inputPassword').required = !isEdit;

    document.getElementById('inputEmail').value = '';
    document.getElementById('inputPassword').value = '';

    document.getElementById('btnSimpanMahasiswa').textContent =
        isEdit ? 'Simpan Perubahan' : 'Simpan Mahasiswa';

    container.hidden = false;
    container.scrollIntoView({ behavior: 'smooth' });
}

// ===================================
// MENUTUP FORM
// ===================================

function tutupForm() {
    document.getElementById('formMahasiswaContainer').hidden = true;
    document.getElementById('formMahasiswa').reset();
    mahasiswaEditId = null;
}

// ===================================
// MENYIMPAN DATA MAHASISWA
// ===================================

async function simpanMahasiswa(event) {
    event.preventDefault();

    const isEdit = mahasiswaEditId !== null;

    const payload = {
        nim: document.getElementById('inputNim').value.trim(),
        nama_mahasiswa: document.getElementById('inputNama').value.trim(),
        program_studi: document.getElementById('inputProdi').value.trim(),
        angkatan: Number(document.getElementById('inputAngkatan').value),
        semester: Number(document.getElementById('inputSemester').value),
        dosen_pa: null
    };

    if (
        !payload.nim ||
        !payload.nama_mahasiswa ||
        !payload.program_studi ||
        !Number.isInteger(payload.angkatan) ||
        !Number.isInteger(payload.semester) ||
        payload.semester < 1 ||
        payload.semester > 14
    ) {
        alert('Periksa kembali data yang dimasukkan.');
        return;
    }

    if (!isEdit) {
        payload.email = document.getElementById('inputEmail').value.trim();
        payload.password = document.getElementById('inputPassword').value;

        if (!payload.email || payload.password.length < 8) {
            alert('Email wajib diisi dan password minimal 8 karakter.');
            return;
        }
    }

    const tombol = document.getElementById('btnSimpanMahasiswa');
    tombol.disabled = true;
    tombol.textContent = 'Menyimpan...';

    try {
        const response = await fetch(
            isEdit
                ? `${API_URL}/${encodeURIComponent(mahasiswaEditId)}`
                : API_URL,
            {
                method: isEdit ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            }
        );

        const responseText = await response.text();
        const result = JSON.parse(responseText);

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Gagal menyimpan data.');
        }

        alert(result.message || 'Data berhasil disimpan.');

        tutupForm();
        await loadMahasiswa();

    } catch (error) {
        console.error('Kesalahan simpan:', error);
        alert(error.message || 'Terjadi kesalahan pada server.');

    } finally {
        tombol.disabled = false;
        tombol.textContent = isEdit
            ? 'Simpan Perubahan'
            : 'Simpan Mahasiswa';
    }
}

// ===================================
// EDIT MAHASISWA
// ===================================

function editMahasiswa(id) {
    const mahasiswa = daftarMahasiswa.find(
        m => String(m.id) === String(id)
    );

    if (!mahasiswa) {
        alert('Data mahasiswa tidak ditemukan.');
        return;
    }

    bukaForm(mahasiswa);
}

// ===================================
// HAPUS MAHASISWA
// ===================================

async function hapusMahasiswa(id) {
    if (!confirm('Yakin ingin menghapus mahasiswa ini?')) return;

    try {
        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            { method: 'DELETE' }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Gagal menghapus data.');
        }

        alert(result.message);
        await loadMahasiswa();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// ===================================
// PENCARIAN
// ===================================

document.getElementById('searchMahasiswa')
    .addEventListener('input', function () {
        const keyword = this.value.toLowerCase();

        const hasil = daftarMahasiswa.filter(m =>
            String(m.nim).toLowerCase().includes(keyword) ||
            String(m.nama_mahasiswa).toLowerCase().includes(keyword) ||
            String(m.program_studi).toLowerCase().includes(keyword)
        );

        tampilkanMahasiswa(hasil);
    });

// ===================================
// TOMBOL TAMBAH, BATAL, DAN SIMPAN
// ===================================

document.getElementById('btnTambah')
    .addEventListener('click', () => bukaForm());

document.getElementById('btnBatal')
    .addEventListener('click', tutupForm);

document.getElementById('formMahasiswa')
    .addEventListener('submit', simpanMahasiswa);

// ===================================
// JALANKAN
// ===================================

loadMahasiswa();
