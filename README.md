# CPU Scheduling Simulator (Cryo-OS Anime Edition)

Aplikasi web interaktif untuk mensimulasikan algoritma penjadwalan proses CPU pada mata kuliah **Sistem Operasi**, lengkap dengan visualisasi **Gantt Chart**, tabel metrik eksekusi, perhitungan rata-rata, dan log perhitungan langkah demi langkah untuk **HRN**.

---

## Fitur Utama

- **5 Algoritma Penjadwalan CPU:**
  1. **FCFS** (*First Come First Served* — Non-Preemptive)
  2. **SJF** (*Shortest Job First* — Non-Preemptive)
  3. **SRTF** (*Shortest Remaining Time First* — Preemptive)
  4. **Round Robin** (*Preemptive* dengan input **Time Quantum**)
  5. **HRN** (*Highest Response Ratio Next* — Non-Preemptive, lengkap dengan log perhitungan *Response Ratio* di setiap langkah)
- **Input Dinamis (1–6 Proses):** Mendukung pengaturan *Arrival Time* (`AT`) dan *Burst Time* (`BT`) secara fleksibel, termasuk deteksi otomatis kondisi **CPU Idle**.
- **Validasi Input:** Memastikan `AT >= 0`, `BT > 0`, jumlah proses `1–6`, dan `Time Quantum > 0` berupa bilangan bulat.
- **Visualisasi Otomatis:**
  - **Gantt Chart** proporsional sesuai durasi proses (serta blok arsir khusus untuk `Idle`).
  - **Tabel Hasil** (`CT`, `TAT`, `WT`, `RT`).
  - **Ringkasan Rata-rata** (*Average Turnaround Time*, *Average Waiting Time*, dan *Average Response Time*).

---

## Rumus Metrik yang Digunakan

- **CT** (*Completion Time*): waktu saat proses selesai dieksekusi.
- **TAT** (*Turnaround Time*): `CT - AT`
- **WT** (*Waiting Time*): `TAT - BT`
- **RT** (*Response Time*): `First Start - AT`
- **Response Ratio (HRN)**: `(WT + BT) / BT`

---

## Cara Menjalankan

Aplikasi ini dibuat menggunakan **HTML, CSS, dan JavaScript murni** (*client-side*, tanpa perlu instalasi server atau library tambahan):

1. Pastikan seluruh file berada dalam **satu folder yang sama**:
   - `index.html`
   - `style.css`
   - `script.js`
   - `ice-anime-bg.jpg`
   - `README.md`
2. Klik dua kali file **`index.html`** untuk membukanya di browser (Chrome, Edge, Firefox, dll.).
3. Pilih algoritma, tentukan jumlah proses (`1–6`), klik **Buat Input Proses**, isi nilai `AT` dan `BT`, lalu klik **Hitung Penjadwalan**.

---

## Struktur File

```text
├── index.html        # Struktur halaman dan elemen antarmuka simulator
├── style.css         # Styling tema Cryo-OS Ice Anime & tata letak responsif
├── script.js         # Logika 5 algoritma penjadwalan, validasi, & partikel es
├── ice-anime-bg.jpg  # Aset ilustrasi latar belakang anime
└── README.md         # Dokumentasi project
```
