# Product Requirement Document (PRD): USDA Manahan Web E-Commerce

## 1. Informasi Umum & Ringkasan Produk
* **Nama Produk:** USDA Manahan — *Curated Thrift & Vintage Apparel*
* **Jenis Sistem:** Aplikasi Web E-Commerce (*Single-Stock Thrift Store*)
* **Lokasi Operasional:** Manahan, Surakarta (Solo), Jawa Tengah
* **Tujuan Pengembangan:** Membangun platform penjualan pakaian *thrift* dan *vintage* terkurasi berbasis web yang menangani karakteristik stok tunggal ($1\text{ item} = 1\text{ stok}$), transparansi ukuran aktual ($P \times L$) serta kondisi fisik barang, pembayaran non-tunai berbasis QRIS dengan verifikasi manual admin, serta pencatatan riwayat transaksi secara terstruktur untuk kebutuhan tugas akhir/skripsi.

---

## 2. Arsitektur Akses & Pemisahan Autentikasi
Sistem menerapkan pemisahan hak akses dan rute autentikasi secara ketat antara **Pelanggan (User)** dan **Administrator (Admin)**:

| Peran (Role) | Rute Akses Login | Mekanisme Autentikasi | Hak Akses Utama |
| :--- | :--- | :--- | :--- |
| **Guest (Pengunjung)** | Publik (`/`, `/katalog`, `/produk/{slug}`) | Tanpa sesi login | Melihat landing page, menjelajahi katalog, melihat detail produk, dan menambahkan item ke keranjang lokal/sesi. |
| **Customer (User)** | `/login` & `/register` | Guard `web` (Email/No. WA + Password, atau Google OAuth) | Melakukan checkout, membayar via QRIS, mengelola profil & buku alamat, mengubah password, dan memantau riwayat pesanan. |
| **Administrator** | `/admin` (Terisolasi) | Guard `admin` terpisah (Username/Email Admin + Password) | Mengelola katalog & stok produk, memverifikasi/menyetujui pembayaran QRIS, memperbarui status pengiriman, melihat laporan transaksi terjual, dan mengubah password admin. |

> **Aturan Isolasi `/admin`:** Halaman login admin **tidak boleh** ditautkan pada navbar/footer publik maupun digabung dengan form `/login` milik pelanggan. Akses menuju panel manajemen hanya dapat dibuka dengan mengetikkan URL `/admin` secara langsung pada browser, dilengkapi *middleware* pengecekan *role* admin.

---

## 3. Kebutuhan Fungsional — Sisi Pelanggan (Customer)

### 3.1. Landing Page (`Home`)
* **Hero Section:** Menampilkan proposisi nilai utama (*"Curated Thrift & Vintage Apparel di Jantung Manahan"*), badge status kesiapan barang (*Ready to Wear*), dan tombol CTA utama **"Eksplor Katalog Sekarang"** menuju halaman katalog.
* **Value Proposition Bar & Brand Story:** Menampilkan 4 pilar kurasi (*Kurasi Ketat*, *Dicuci & Di-Steam*, *Kondisi Transparan*, *Satu Barang Satu Pemilik*) serta 3 kartu keunggulan (*Authentic & Curated*, *Hygienic Standard*, *Honest Condition*).
* **Section New Drops:** Menampilkan 4 produk terbaru dalam format *grid card* lengkap dengan tombol **"Lihat Semua Produk"**.
* **Informasi Toko Fisik:** Menampilkan informasi lokasi offline di Manahan, Solo, jam operasional, dan kontak resmi.

### 3.2. Katalog, Pencarian & Filter (`Kategori & Produk`)
* **Navigasi Kategori (Pills):** Filter cepat berdasarkan kategori: `Semua`, `Crewneck & Hoodie`, `T-Shirt / Kaos Vintage`, `Jaket & Workwear`, `Kemeja & Flannel`, dan `Celana / Denim`.
* **Pencarian Real-time / Query:** Kolom pencarian berdasarkan nama produk, merek (*brand*), atau kata kunci ukuran.
* **Sidebar Filter & Pengurutan:**
  * **Ukuran:** `S`, `M`, `L`, `XL`, `Oversize`.
  * **Kondisi:** `Like New (9.5/10)`, `Very Good (9/10)`, `Good with Minor Defect (8/10)`.
  * **Urutkan:** `Terbaru (New Drop)`, `Harga Terendah`, `Harga Tertinggi`.
  * **Toggle Ketersediaan:** Opsi *switch* **"Sembunyikan produk Sold Out"** dan tombol **"Reset Filter"**.
* **Perilaku Kartu Produk:** Menampilkan foto depan (berubah menjadi foto tampak belakang/tag saat *hover* di desktop), badge kondisi, badge ukuran, brand, nama produk, ukuran aktual (`P: ... cm × L: ... cm`), harga, dan tombol **"Tambah ke Keranjang"**. Jika stok habis, tampilkan badge merah `SOLD OUT` dan nonaktifkan tombol menjadi `TERJUAL / SOLD`.

### 3.3. Detail Produk (`Detail Produk Terbuka`)
* **Galeri Multi-Sudut:** Penampil foto utama dengan 3 *thumbnail*: `Depan`, `Belakang`, dan `Neck / Wash Tag`.
* **Informasi Spesifikasi Lengkap:**
  * Indikator stok tunggal (`Stok Tersedia · 1 pcs` atau `Sold Out`).
  * Nama Brand, Judul Produk, Harga (Rupiah), dan Kode SKU (contoh: `USDA-JKT-001`).
  * **Ukuran Aktual (Flat Measurement):** Panjang ($P$) dan Lebar ($L$) dalam satuan $\text{cm}$ menggunakan font *monospace*.
  * **Atribut Teknis:** `Bahan`, `Ketebalan`, `Warna aktual`, dan `Ukuran label`.
  * **Seller's Note ("Jujur apa adanya"):** Deskripsi transparan mengenai kondisi kain, *fading*, resleting/kancing, *defect* (jika ada), serta status *laundry* antibakteri & *steam*.
* **Aksi:** Tombol **"Tambah ke Keranjang"** (tidak memiliki tombol `+` / `-` kuantitas karena setiap barang bersifat unik $1\text{ pcs}$).

### 3.4. Autentikasi & Manajemen Akun (`Login`, `Register`, `Akun`)
* **Registrasi (`/register`):** Input `Nama Lengkap`, `Email`, `Nomor WhatsApp Aktif`, `Password` (minimal 8 karakter), `Konfirmasi Password`, serta opsi **"Lanjutkan dengan Google"**.
* **Login (`/login`):** Input `Email / Nomor WhatsApp` dan `Password`, tautan `Lupa Password?`, serta opsi login Google.
* **Halaman Akun (`/akun`):**
  * **Profil Pengguna:** Menampilkan inisial avatar, nama lengkap, email, nomor WhatsApp, fitur **Edit Profil**, dan fitur **Ubah Password** (memvalidasi password lama sebelum menyimpan password baru).
  * **Buku Alamat:** Menyimpan alamat utama pengiriman untuk mempercepat proses checkout.
  * **Tombol Logout:** Mengakhiri sesi pelanggan dengan aman.

### 3.5. Keranjang & Checkout Wajib Login (`Keranjang & Checkout`)
* **Validasi Login Sebelum Checkout:** Pengunjung (*Guest*) dapat memasukkan produk ke keranjang, namun saat menekan tombol proses checkout, sistem **wajib** mengarahkan pengguna ke halaman `/login` terlebih dahulu apabila belum terautentikasi.
* **Tahapan Checkout (3 Langkah):**
  * **01 · Data Penerima:** Otomatis terisi dari data akun/buku alamat pengguna (`Nama Lengkap`, `Nomor WhatsApp Aktif`, `Alamat Lengkap`) dan dapat disesuaikan sebelum membuat pesanan.
  * **02 · Metode Pengiriman:** Pilihan `Ekspedisi Reguler` (JNE/J&T/SiCepat), `Instant / Gosend` (area Manahan & sekitarnya), atau `Ambil di Toko / Self-Pickup di USDA Manahan` ($\text{Rp}0$).
  * **03 · Metode Pembayaran:** Metode utama **QRIS** (mengikuti spesifikasi wajib proyek; opsi tambahan seperti Transfer/VA dapat disembunyikan atau dinonaktifkan agar fokus pada alur verifikasi QRIS).
* **Ringkasan Belanja:** Menampilkan subtotal item, biaya pengiriman, total pembayaran, dan tombol **"Bayar & Checkout Sekarang"**.

### 3.6. Instruksi Pembayaran QRIS (`Instruksi Pembayaran`)
* Setelah checkout dibuat, sistem menghasilkan kode pesanan unik (contoh: `USDA-261019-01`) dengan status awal **`Menunggu Pembayaran`**.
* **Tampilan QRIS:** Menampilkan gambar QRIS resmi USDA Manahan, nominal total pembayaran yang harus dibayar, batas waktu pembayaran (contoh: hitung mundur 30 menit), tombol **"Simpan QR"**, serta panduan 3 langkah pembayaran.
* **Konfirmasi Pembayaran:** Menyediakan fitur **Upload Bukti Pembayaran** (gambar struk transfer/e-wallet) dan/atau tombol **"Konfirmasi ke WhatsApp Admin"** agar admin dapat segera memverifikasi transaksi.

### 3.7. Riwayat & Status Pesanan (`Pesanan Kamu` di Halaman Akun)
Pelanggan dapat memantau seluruh riwayat pesanan yang dikelompokkan berdasarkan status real-time:
1. **`Menunggu Pembayaran` (Badge Kuning):** Pesanan baru dibuat dan menunggu transfer QRIS / persetujuan admin. Tersedia tombol **"Lihat Pembayaran"**.
2. **`Sedang Dikemas` (Badge Biru):** Pembayaran telah **disetujui oleh Admin**; barang sedang disiapkan atau siap diambil (*self-pickup*).
3. **`Dalam Pengiriman` (Badge Hijau Mint):** Paket telah diserahkan ke kurir; menampilkan nomor resi dan tombol **"Lacak Resi"**.
4. **`Selesai` (Badge Hitam/Gelap):** Pesanan telah diterima pelanggan / transaksi tuntas. Tersedia tombol **"Detail Pesanan"**.

---

## 4. Kebutuhan Fungsional — Sisi Administrator (`/admin`)

### 4.1. Autentikasi Terisolasi & Pengaturan Akun Admin
* **Login Admin (`/admin`):** Form login khusus administrator (Username/Email & Password). Jika pengguna biasa mencoba mengakses `/admin`, sistem menolak akses (*403 Forbidden* / redirect ke `/admin`).
* **Ubah Password Admin:** Admin memiliki halaman pengaturan akun untuk mengubah password secara mandiri (input `Password Lama`, `Password Baru`, `Konfirmasi Password Baru`) dengan struktur keamanan yang setara dengan fitur ubah password user.

### 4.2. Manajemen Produk & Inventaris (CRUD Produk)
Admin dapat menambah, mengubah, dan menghapus produk thrift dengan atribut sesuai desain antarmuka:
* **Data Wajib:** `Nama Produk`, `Kategori`, `Harga (Rp)`, `Stok` (default `1` pcs), dan `Upload Foto Produk` (minimal foto tampak depan; mendukung multi-foto untuk tampak belakang & *wash tag*).
* **Data Pendukung Kurasi (Sesuai UI Detail Produk):** `SKU`, `Brand`, `Ukuran Label` (`S`/`M`/`L`/`XL`/`Oversize`), `Ukuran Aktual` (`Panjang cm` & `Lebar cm`), `Skor Kondisi` (`9.5/10`, `9/10`, `8/10`), `Bahan`, `Ketebalan`, `Warna Aktual`, dan `Seller's Note`.

### 4.3. Verifikasi & Persetujuan Pembayaran QRIS
* **Daftar Pesanan Masuk:** Menampilkan daftar pesanan berstatus `Menunggu Pembayaran` beserta detail pemesan, daftar item, total tagihan QRIS, dan lampiran bukti pembayaran (jika diunggah user).
* **Aksi Persetujuan (Approve Payment):**
  * Saat Admin menekan tombol **"Setujui Pembayaran"**, status pesanan otomatis berubah dari `Menunggu Pembayaran` menjadi **`Sedang Dikemas`** (pembayaran dinyatakan sah/selesai).
  * Secara bersamaan, sistem otomatis memperbarui stok produk terkait menjadi **`0` (`SOLD OUT`)** sehingga tidak dapat dibeli oleh pengguna lain.
* **Aksi Penolakan (Reject/Cancel):** Jika bukti pembayaran tidak valid atau melewati batas waktu, admin dapat membatalkan pesanan sehingga stok produk kembali tersedia ($1\text{ pcs}$).

### 4.4. Manajemen Pengiriman & Riwayat Transaksi Terjual
* **Update Status Pengiriman:** Admin dapat mengubah status pesanan dari `Sedang Dikemas` $\rightarrow$ `Dalam Pengiriman` (dengan menginput nomor resi kurir) $\rightarrow$ `Selesai`.
* **Riwayat Transaksi Produk Terjual:** Menampilkan rekapitulasi seluruh pesanan yang pembayarannya telah disetujui dan selesai, lengkap dengan filter tanggal, nomor invoice, nama pembeli, item terjual, metode pengiriman, total nominal pemasukan, serta opsi cetak/ekspor laporan transaksi untuk kebutuhan evaluasi bisnis.

---

## 5. Aturan Bisnis Utama (Business Rules)
1. **Unique Single-Stock Rule:** Setiap produk *thrift* memiliki kuantitas stok maksimal $1\text{ pcs}$. Sistem tidak menyediakan tombol penambahan jumlah beli (`+`/`-`) pada halaman detail produk maupun keranjang.
2. **Checkout Authentication Gate:** Keranjang belanja boleh diisi oleh pengunjung sebelum login, tetapi transaksi checkout **wajib** terikat pada `user_id` yang sedang login.
3. **Manual QRIS Verification Gate:** Status pembayaran tidak berubah otomatis oleh *payment gateway* pihak ketiga, melainkan dinyatakan sah/lunas setelah melalui tindakan persetujuan manual (**Approve**) oleh Admin di panel `/admin`.
4. **Concurrency & Stock Lock:** Ketika pesanan dibuat dan menunggu verifikasi QRIS, produk ditandai dalam proses transaksi (*reserved*) atau divalidasi ulang saat checkout agar dua pengguna tidak membayar barang yang sama secara bersamaan.

---

## 6. Spesifikasi Desain UI/UX (Design System)
Mengacu pada *Panduan Visual & Implementasi* yang telah dirancang:

* **Palet Warna:**
  * *Forest Thrifting Green* (`#16A34A`) — Tombol aksi utama (CTA), harga, aksen aktif.
  * *Dark Emerald* (`#14532D`) — State *hover* tombol utama.
  * *Mint Surface* (`#DCFCE7`) — Latar notifikasi/banner informasi & badge status tersedia.
  * *Jet Black* (`#111827`) — Header/Navbar, Footer, judul utama, tombol tambah ke keranjang.
  * *Charcoal Gray* (`#374151`) — Teks deskripsi sekunder.
  * *Pure White* (`#FFFFFF`) & *Off-White* (`#F9FAFB`) — Latar halaman dan kartu produk.
  * *Crimson Red* (`#DC2626`) — Badge `SOLD OUT`, tombol hapus, dan pesan validasi error.
  * *Thin Border* (`#E5E7EB`) — Garis batas kartu dan input form.
* **Tipografi:**
  * *Heading:* **Plus Jakarta Sans** (Bold/ExtraBold).
  * *Body & UI:* **Inter** (Regular/Medium/SemiBold).
  * *Data Teknis (SKU, Dimensi $P \times L$, Kode Pesanan):* **JetBrains Mono**.
* **Responsivitas:** Layout mendukung tampilan *Desktop* (grid produk 3–4 kolom, navigasi top-bar) dan *Mobile* (grid produk 2 kolom, *bottom navigation bar* untuk Home, Katalog, Keranjang, dan Akun).

---

## 7. Rancangan Struktur Tabel Database (Relasional)
Untuk mempermudah implementasi backend (misalnya menggunakan Laravel & MySQL), berikut struktur tabel inti yang dibutuhkan:

1. **`users`**
   * `id` (PK), `name`, `email`, `whatsapp`, `password`, `google_id` (nullable), `address`, `created_at`, `updated_at`
2. **`admins`** *(tabel terpisah dari `users` untuk isolasi login `/admin`)*
   * `id` (PK), `name`, `username`, `email`, `password`, `created_at`, `updated_at`
3. **`categories`**
   * `id` (PK), `name`, `slug`
4. **`products`**
   * `id` (PK), `category_id` (FK), `sku`, `brand`, `name`, `slug`, `price`, `stock` (default `1`), `size_label`, `length_cm`, `width_cm`, `condition_grade`, `material`, `thickness`, `actual_color`, `sellers_note`, `image_front`, `image_back`, `image_tag`, `status` (`available`, `reserved`, `sold`), `created_at`, `updated_at`
5. **`carts`**
   * `id` (PK), `user_id` (FK), `product_id` (FK), `created_at`
6. **`orders`**
   * `id` (PK), `order_code` (contoh: `USDA-261019-01`), `user_id` (FK), `recipient_name`, `recipient_whatsapp`, `shipping_address`, `shipping_method`, `shipping_cost`, `subtotal`, `total_amount`, `payment_method` (`QRIS`), `payment_proof` (path gambar), `payment_status` (`unpaid`, `approved`, `rejected`), `order_status` (`menunggu_pembayaran`, `sedang_dikemas`, `dalam_pengiriman`, `selesai`, `dibatalkan`), `tracking_number` (nullable), `approved_by` (FK ke `admins.id`), `approved_at`, `created_at`, `updated_at`
7. **`order_items`**
   * `id` (PK), `order_id` (FK), `product_id` (FK), `price_at_purchase`