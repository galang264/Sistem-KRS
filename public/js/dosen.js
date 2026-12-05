
let daftarDosen = [];

const tabelDosen = document.getElementById('dosenTable');
const formContainer = document.getElementById('formDosenContainer');
const formDosen = document.getElementById('formDosen');

const inputId = document.getElementById('dosenId');
const inputNidn = document.getElementById('inputNidn');
const inputNama = document.getElementById('inputNamaDosen');
const inputEmail = document.getElementById('inputEmailDosen');

// Mengambil data dosen dari server
async function loadDosen() {
    try {
        const response = await fetch('/api/dosen');
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Gagal mengambil data dosen');
        }

        daftarDosen = result.data || [];
        tampilkanDosen(daftarDosen);

    } catch (error) {
        console.error(error);

        tabelDosen.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-danger">
                    Gagal memuat data dosen.
                </td>
            </tr>
        `;
    }
}

// Menampilkan data dosen ke tabel
function tampilkanDosen(data) {
    if (data.length === 0) {
        tabelDosen.innerHTML = `
            <tr>
                <td colspan="5" class="text-center">
                    Belum ada data dosen.
                </td>
            </tr>
        `;
        return;
    }

    tabelDosen.innerHTML = data.map((dosen, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(dosen.nidn)}</td>
            <td>${escapeHTML(dosen.nama_dosen)}</td>
            <td>${escapeHTML(dosen.email)}</td>
            <td>
                <button class="btn btn-warning btn-sm"
                    onclick="editDosen('${dosen.id}')">
                    Edit
                </button>

                <button class="btn btn-danger btn-sm"
                    onclick="hapusDosen('${dosen.id}')">
                    Hapus
                </button>
            </td>
        </tr>
    `).join('');
}

// Mengamankan teks sebelum ditampilkan ke HTML
function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, karakter => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[karakter]);
}

// Membuka form tambah dosen
function bukaForm() {
    formDosen.reset();
    inputId.value = '';
    inputNidn.disabled = false;

    document.getElementById('formTitle').textContent = 'Tambah Dosen';
    formContainer.style.display = 'block';

    formContainer.scrollIntoView({ behavior: 'smooth' });
}

// Menutup form
function tutupForm() {
    formContainer.style.display = 'none';
    formDosen.reset();
    inputNidn.disabled = false;
}

// Menyimpan data dosen
async function simpanDosen(event) {
    event.preventDefault();

    const id = inputId.value;

    const dataDosen = {
        nidn: inputNidn.value.trim(),
        nama_dosen: inputNama.value.trim(),
        email: inputEmail.value.trim()
    };

    if (!dataDosen.nidn || !dataDosen.nama_dosen || !dataDosen.email) {
        alert('Semua data wajib diisi!');
        return;
    }

    const url = id ? `/api/dosen/${id}` : '/api/dosen';
    const method = id ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dataDosen)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Gagal menyimpan data');
        }

        alert(result.message);
        tutupForm();
        loadDosen();

    } catch (error) {
        console.error(error);
        alert('Gagal menyimpan data: ' + error.message);
    }
}

// Mengedit data dosen
function editDosen(id) {
    const dosen = daftarDosen.find(item => item.id === id);

    if (!dosen) {
        alert('Data dosen tidak ditemukan.');
        return;
    }

    inputId.value = dosen.id;
    inputNidn.value = dosen.nidn;
    inputNama.value = dosen.nama_dosen;
    inputEmail.value = dosen.email;

    document.getElementById('formTitle').textContent = 'Edit Data Dosen';

    formContainer.style.display = 'block';
    formContainer.scrollIntoView({ behavior: 'smooth' });
}

// Menghapus data dosen
async function hapusDosen(id) {
    const konfirmasi = confirm('Apakah kamu yakin ingin menghapus data dosen ini?');

    if (!konfirmasi) return;

    try {
        const response = await fetch(`/api/dosen/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Gagal menghapus data');
        }

        alert(result.message);
        loadDosen();

    } catch (error) {
        console.error(error);
        alert('Gagal menghapus data: ' + error.message);
    }
}

// Fitur pencarian dosen
document.getElementById('searchDosen').addEventListener('input', function () {
    const keyword = this.value.toLowerCase();

    const hasil = daftarDosen.filter(dosen =>
        String(dosen.nidn).toLowerCase().includes(keyword) ||
        String(dosen.nama_dosen).toLowerCase().includes(keyword) ||
        String(dosen.email).toLowerCase().includes(keyword)
    );

    tampilkanDosen(hasil);
});

// Tombol tambah dan batal
document.getElementById('btnTambah').addEventListener('click', bukaForm);
document.getElementById('btnBatal').addEventListener('click', tutupForm);

// Submit form
formDosen.addEventListener('submit', simpanDosen);

// Jalankan saat halaman dibuka
loadDosen();
