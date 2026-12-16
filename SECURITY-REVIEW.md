# Ringkasan tinjauan keamanan untuk repositori publik

## Kesimpulan

Pada berkas yang tersedia di checkout ini, tidak ditemukan kredensial atau kunci privat yang terkonfirmasi. Tidak ada pemblokir terkonfirmasi untuk publikasi berdasarkan pemeriksaan ini, tetapi detail operasional perusahaan dalam CV sebaiknya dipastikan telah disetujui untuk konsumsi publik.

## Temuan

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟡 MEDIUM | `scripts/cv/cv.html` | 80–86 | CV mengungkap ukuran tim, jumlah sistem internal, detail produk/proses, dan metrik performa perusahaan. Pastikan informasi operasional tersebut disetujui untuk publik sebelum repo dibuka. | 6/10 |
| 2 | ⚪ LOW | `public/data/github-contributions.json` | 1 | Berkas publik memuat nama akun, hitungan kontribusi harian, dan tanggal pembaruan sehingga pola aktivitas dapat diketahui. Tampaknya digunakan sebagai fitur profil; pastikan paparan ini memang diinginkan. | 8/10 |

## Bukan temuan kebocoran

- `.env.production` berisi konfigurasi yang dipakai browser. Reverb app key dan Turnstile site key adalah nilai publik pada konteks penggunaan ini; tidak ditemukan kredensial backend di berkas tersebut. Jangan menaruh secret server-side dalam variabel `VITE_*`.
- CV publik memuat informasi identitas profesional dan kontak yang tampaknya memang ditujukan untuk publik.

## Batasan pemeriksaan

Checkout ini dangkal dan hanya menyediakan satu commit, sehingga riwayat commit lama atau berkas yang pernah dihapus tidak dapat diaudit. Metadata tertanam pada berkas PDF/biner juga tidak berhasil diperiksa. Karena itu, hasil ini bukan jaminan bahwa seluruh riwayat atau metadata bebas dari informasi sensitif. Jalankan pemindaian secret pada riwayat lengkap sebelum publikasi jika repo pernah memuat pekerjaan privat.
