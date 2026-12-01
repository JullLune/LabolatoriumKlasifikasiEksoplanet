# Laboratorium Klasifikasi Eksoplanet

Aplikasi riset dan pembelajaran untuk memeriksa kandidat eksoplanet dari katalog NASA TESS. Aplikasi menggunakan model pembelajaran mesin (machine learning) Random Forest, pemeriksaan sederhana berdasarkan fisika transit, pengelompokan objek serupa, serta visualisasi planet 3D.

> **Catatan:** Hasil aplikasi ini merupakan perkiraan awal untuk riset dan pembelajaran. Hasilnya bukan konfirmasi resmi bahwa suatu objek adalah eksoplanet.

## Isi proyek

```text
app.py                         # Titik masuk aplikasi Flask untuk Vercel
requirements.txt               # Seluruh paket Python yang dibutuhkan
.python-version                # Versi Python 3.12
vercel.json                    # Pengaturan fungsi Vercel
public/static/css/app.css      # Tampilan aplikasi (dipertahankan)
public/static/js/app.js        # Interaksi aplikasi (dipertahankan)
templates/index.html           # Susunan halaman aplikasi
exoplanet_lab/                 # Kode utama aplikasi
  config.py                    # Pengaturan dan status aplikasi
  common.py                    # Fungsi umum dan penyimpanan berkas
  nasa.py                      # Pengambilan data dari NASA
  features.py                  # Pembersihan data dan perhitungan fisika
  modeling.py                  # Pelatihan dan penggunaan model
  storage.py                   # Riwayat, laporan, dan data berbagi
  services.py                  # Penghubung layanan aplikasi
  routes.py                    # Alamat halaman dan API
data/                          # Tempat salinan data
models/                        # Tempat paket model
reports/                       # Tempat laporan hasil analisis
```

## Cara memasang ke Vercel

1. Ekstrak ZIP ini. Pastikan `app.py`, `requirements.txt`, `vercel.json`, folder `public`, `templates`, dan `exoplanet_lab` berada langsung di folder utama proyek (root), bukan berada di dalam folder lain.
2. Unggah isi folder proyek ke GitHub, lalu pilih **Add New → Project** di Vercel dan hubungkan repositori tersebut.
3. Pada pengaturan proyek, gunakan folder utama proyek sebagai **Root Directory**. Tidak perlu menambahkan perintah build khusus.
4. Vercel akan membaca `app.py` sebagai aplikasi Flask dan memasang seluruh paket yang tercantum di `requirements.txt`. Versi Python ditentukan oleh `.python-version` (3.12).
5. Setelah penerapan selesai, buka alamat situs. Masuk ke **Persiapan Data & Status Model**, lalu tekan **Perbarui Data NASA** untuk mengambil data dan melatih model jika belum ada paket model yang disertakan.

Vercel mendeteksi aplikasi Flask melalui objek `app` yang diekspor dari `app.py`. Berkas di dalam `public/` disajikan sebagai aset statis melalui CDN Vercel.

### Alternatif melalui terminal

```bash
npm install -g vercel
vercel
vercel --prod
```

## Paket yang dibutuhkan

Seluruh paket runtime sudah tercantum dalam `requirements.txt`, termasuk `joblib` untuk menyimpan dan memuat model. Modul `common.py` juga sudah mengimpor `joblib` secara langsung agar fungsi penyimpanan model dapat berjalan saat pelatihan selesai.

## Catatan penyimpanan pada Vercel

Sistem berkas aplikasi Vercel hanya dapat dibaca saat berjalan, sedangkan `/tmp` dapat digunakan untuk penyimpanan sementara. Aplikasi diarahkan untuk menyimpan data yang dibuat saat runtime ke `/tmp/exoplanet-lab`.

Isi `/tmp` bersifat sementara, dapat terhapus saat fungsi dimulai ulang, dan tidak otomatis dibagikan ke semua proses Vercel. Karena itu, riwayat, tautan berbagi, salinan data NASA, dan model yang baru dilatih tidak dijamin tetap tersedia setelah mulai ulang. Untuk penggunaan jangka panjang, sambungkan penyimpanan permanen seperti basis data dan penyimpanan berkas eksternal.

Jika memiliki model yang sudah dilatih dengan susunan 15 parameter yang sama dan versi scikit-learn yang sesuai, letakkan berkas `model_bundle.joblib` di folder `models/` sebelum mengirim proyek ke Vercel.

## Batas waktu proses

Pengambilan data NASA, pembersihan data, pelatihan Random Forest, dan pengelompokan dijalankan dalam satu permintaan. Waktu proses bergantung pada kecepatan layanan NASA dan batas fungsi pada paket Vercel yang digunakan. `vercel.json` mengatur `maxDuration` hingga 300 detik; batas yang benar-benar berlaku tetap mengikuti paket dan pengaturan akun Vercel.

## Menjalankan di komputer sendiri

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

Buka `http://127.0.0.1:5000` setelah server berjalan.

## Pemeriksaan setelah penerapan

- `GET /api/status` — memeriksa kesiapan data dan model.
- `GET /api/refresh/progress` — melihat perkembangan pengambilan data dan pelatihan.
- `GET /api/model-report` — melihat laporan hasil pengujian model.
- `GET /static/css/app.css` dan `GET /static/js/app.js` — memastikan aset tampilan tersedia.

## Perubahan pada revisi ini

- Memperbaiki `NameError: joblib is not defined` dengan mengimpor `joblib` pada modul yang benar-benar menggunakannya.
- Memastikan `joblib` tetap tercantum sebagai dependensi runtime di `requirements.txt`.
- Memindahkan aset CSS dan JavaScript ke `public/static/` untuk penyajian aset statis Vercel. Isi desain dan interaksi visual tidak diubah.
- Mengganti nama tampilan aplikasi menjadi **Laboratorium Klasifikasi Eksoplanet**.
- Menyederhanakan istilah dan kalimat agar lebih ramah bagi pengguna pemula, serta mengutamakan istilah **model pembelajaran mesin (machine learning)** dengan penjelasan sederhana untuk istilah teknis.
- Mempertahankan struktur halaman, kelas CSS, ID elemen, alur kerja, dan API yang sudah ada.
- Memperbaiki kamus nama fitur `FEATURE_NAMES_ID` agar status dan grafik parameter dapat dirender.
"# LabolatoriumKlasifikasiEksoplanet" 
