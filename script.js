/**
 * Aplikasi FTTH Perhitungan Interaktif Dashboard - Core JS Logic
 * Dikembangkan dengan pendekatan presisi matematika standar industri keuangan/SLA.
 */

// Global state penyimpan baris data tabel
let globalDataKalkulasi = [];

// Inisialisasi Efek Typing Text Animation pada Hero Section
document.addEventListener("DOMContentLoaded", () => {
  const textToType = "SELAMAT DATANG DI SISTEM KALKULASI FTTH YANG INTERAKTIF";
  const typingContainer = document.getElementById("typing-text");
  let index = 0;

  function typeEffect() {
    if (index < textToType.length) {
      typingContainer.textContent += textToType.charAt(index);
      index++;
      setTimeout(typeEffect, 60); // Kecepatan ketik (ms)
    }
  }
  typeEffect();
});

/**
 * Format Angka Menjadi Rupiah Kurensi Standar Bank
 */
function formatRupiah(angka) {
  return (
    "Rp " +
    Number(angka).toLocaleString("id-ID", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })
  );
}

/**
 * Sanitasi String Input untuk Koordinat (Mengizinkan Huruf, Angka, dan Karakter Geografis Utama)
 */
function sanitizeKoordinat(str) {
  return str.replace(/[^a-zA-Z0-9.\-\s°,']/g, "").trim();
}

/**
 * Validasi Batas Range Karakteristik Format Modul R1-R60 (Fitur 4)
 * Mengecek kecocokan format regular expression "R1" s.d "R60"
 */
function isValidRangeR(inputString) {
  const match = /^R([1-9]|[1-5][0-9]|60)$/i.test(inputString.trim());
  return match;
}

/**
 * Tambah Record Baru ke Array Utama Global dan Segarkan Layout Render Tabel
 */
function tambahKeDataGlobal(komponen, detail, lokasi, lat, lng, totalBiaya) {
  globalDataKalkulasi.push({
    no: globalDataKalkulasi.length + 1,
    komponen: komponen,
    detail: detail,
    lokasi: lokasi,
    koordinat: `${sanitizeKoordinat(lat)}, ${sanitizeKoordinat(lng)}`,
    total: totalBiaya,
  });
  renderMasterTable();
}

/**
 * Render Ulang Tampilan Data Dom Table Berdasarkan Koleksi State
 */
function renderMasterTable() {
  const tbody = document.getElementById("master-table-body");
  tbody.innerHTML = "";

  if (globalDataKalkulasi.length === 0) {
    tbody.innerHTML = `
            <tr id="empty-row">
                <td colspan="6" class="p-8 text-center text-gray-400 italic">Belum ada data kalkulasi masuk. Isi form dan klik hitung total.</td>
            </tr>`;
    return;
  }

  globalDataKalkulasi.forEach((item, idx) => {
    // Melakukan normalisasi index nomor urut penomoran otomatis
    item.no = idx + 1;

    const row = document.createElement("tr");
    row.className = "border-b border-gray-100 text-gray-700";
    row.innerHTML = `
            <td class="p-4 text-center font-semibold text-gray-500">${item.no}</td>
            <td class="p-4 font-bold text-gray-800">${item.komponen}</td>
            <td class="p-4 text-xs text-gray-600">${item.detail}</td>
            <td class="p-4 text-gray-600">${item.lokasi}</td>
            <td class="p-4 text-xs font-mono text-gray-500">${item.koordinat}</td>
            <td class="p-4 text-right font-extrabold text-blue-600">${formatRupiah(item.total)}</td>
        `;
    tbody.appendChild(row);
  });
}

/**
 * Fungsi Aksi Reset Data Array & Dom ke Nilai 0 Semula
 */
function resetSemuaTabel() {
  if (
    confirm(
      "Apakah Anda yakin ingin menghapus semua rekapitulasi data tabel kalkulasi?",
    )
  ) {
    globalDataKalkulasi = [];
    renderMasterTable();
  }
}

// ==========================================
// LOGIKA PEMROSESAN LOGIK MATEMATIKA FITUR
// ==========================================

// FITUR 1: Perhitungan Tiang FO
function hitungTiang() {
  const nama = document.getElementById("t-nama").value.trim();
  const lokasi = document.getElementById("t-lokasi").value.trim();
  const lat = document.getElementById("t-lat").value;
  const lng = document.getElementById("t-lng").value;
  const panjang = document.getElementById("t-panjang").value;
  const biayaTiang = parseFloat(document.getElementById("t-biaya").value) || 0;
  const biayaPasang =
    parseFloat(document.getElementById("t-pasang").value) || 0;

  if (!nama || !lokasi || !lat || !lng)
    return alert("Mohon lengkapi semua field input Tiang FO.");

  // Operasi penambahan matematis dasar presisi tinggi
  const total = biayaTiang + biayaPasang;
  const detail = `Panjang: ${panjang}, B. Material: ${formatRupiah(biayaTiang)}, B. Pasang: ${formatRupiah(biayaPasang)}`;

  tambahKeDataGlobal("Tiang Fiber Optik", detail, lokasi, lat, lng, total);
  document.getElementById("form-tiang").reset();
}

// FITUR 2: Perhitungan Kabel Feeder Utama
function hitungFeeder() {
  const nama = document.getElementById("f-nama").value.trim();
  const lokasi = document.getElementById("f-lokasi").value.trim();
  const lat = document.getElementById("f-lat").value;
  const lng = document.getElementById("f-lng").value;
  const panjang = document.getElementById("f-panjang").value;
  const core = document.getElementById("f-core").value;
  const idle = document.getElementById("f-idle").value || 0;
  const jasaTarik = parseFloat(document.getElementById("f-jasa").value) || 0;
  const jasaSplice =
    parseFloat(document.getElementById("f-splicing").value) || 0; // Bersifat opsional aman kosong

  if (
    !nama ||
    !lokasi ||
    !lat ||
    !lng ||
    document.getElementById("f-idle").value === ""
  ) {
    return alert("Mohon lengkapi field wajib pada Kalkulasi Kabel Feeder.");
  }

  const total = jasaTarik + jasaSplice;
  const detail = `Panjang Penarikan: ${panjang}, Kapasitas: ${core}, Core Idle: ${idle} Core, Jasa Tarik: ${formatRupiah(jasaTarik)}, Jasa Splicing: ${formatRupiah(jasaSplice)}`;

  tambahKeDataGlobal("Kabel Feeder Utama", detail, lokasi, lat, lng, total);
  document.getElementById("form-feeder").reset();
}

// FITUR 3: Perhitungan Komponen ODP
function hitungODP() {
  const splitter = document.getElementById("odp-split").value;
  const lokasi = document.getElementById("odp-lokasi").value.trim();
  const lat = document.getElementById("odp-lat").value;
  const lng = document.getElementById("odp-lng").value;
  const box = parseFloat(document.getElementById("odp-box").value) || 0;
  const plc = parseFloat(document.getElementById("odp-plc").value) || 0;
  const aksesoris =
    parseFloat(document.getElementById("odp-aksesoris").value) || 0;
  const jasa = parseFloat(document.getElementById("odp-jasa").value) || 0;

  if (!lokasi || !lat || !lng)
    return alert("Mohon isi parameter lokasi & koordinat ODP.");

  const total = box + plc + aksesoris + jasa;
  const detail = `Splitter ${splitter}, Box: ${formatRupiah(box)}, PLC: ${formatRupiah(plc)}, Aksesoris: ${formatRupiah(aksesoris)}, Jasa: ${formatRupiah(jasa)}`;

  tambahKeDataGlobal(`ODP (${splitter})`, detail, lokasi, lat, lng, total);
  document.getElementById("form-odp").reset();
}

// FITUR 4: Perhitungan ODP Dan Area Pekerjaan Rumah Per ODP
function hitungHomepass() {
  const qtyODP = parseInt(document.getElementById("hm-qty").value) || 1;
  const splitter = document.getElementById("hm-split").value;
  const lokasi = document.getElementById("hm-lokasi").value.trim();
  const rangeVal = document.getElementById("hm-range").value.trim();
  const lat = document.getElementById("hm-lat").value;
  const lng = document.getElementById("hm-lng").value;

  // Cost Components
  const tarik = parseFloat(document.getElementById("hm-tarik").value) || 0;
  const aktivasi =
    parseFloat(document.getElementById("hm-aktivasi").value) || 0;
  const bor = parseFloat(document.getElementById("hm-bor").value) || 0;
  const box = parseFloat(document.getElementById("hm-box").value) || 0;
  const plc = parseFloat(document.getElementById("hm-plc").value) || 0;
  const aksesoris =
    parseFloat(document.getElementById("hm-aksesoris").value) || 0;
  const jasa = parseFloat(document.getElementById("hm-jasa").value) || 0;
  const idleClient = document.getElementById("hm-idle").value || 0; // Opsional aman kosong

  // Validasi ketat aturan bisnis: R1 hingga R60
  if (!isValidRangeR(rangeVal)) {
    return alert(
      "VALIDASI GAGAL: Masukan range wilayah salah! Batas range wajib berformat R1 sampai R60 (Contoh: R1, R2, R59, R60).",
    );
  }

  if (!lokasi || !lat || !lng)
    return alert("Mohon lengkapi koordinat & identifikasi lokasi.");

  // Kalkulasi kalkulasi akumulasi total agregasi komponen dikali volume Qty ODP
  const subtotalPerODP = tarik + aktivasi + bor + box + plc + aksesoris + jasa;
  const totalSemua = subtotalPerODP * qtyODP;

  const detail = `Volume: ${qtyODP} ODP, Splitter: ${splitter}, Range: ${rangeVal.toUpperCase()}, Core Idle Client: ${idleClient}, Biaya Satuan: ${formatRupiah(subtotalPerODP)}`;

  tambahKeDataGlobal(
    "ODP & Area Homepass (R1-R60)",
    detail,
    lokasi,
    lat,
    lng,
    totalSemua,
  );
  document.getElementById("form-home").reset();
}

// FITUR 5: Perhitungan Komponen ODC
function hitungODC() {
  const splitter = document.getElementById("odc-split").value;
  const lokasi = document.getElementById("odc-lokasi").value.trim();
  const lat = document.getElementById("odc-lat").value;
  const lng = document.getElementById("odc-lng").value;
  const kabinet = parseFloat(document.getElementById("odc-kabinet").value) || 0;
  const plc = parseFloat(document.getElementById("odc-plc").value) || 0;
  const beton = parseFloat(document.getElementById("odc-beton").value) || 0;
  const splicing =
    parseFloat(document.getElementById("odc-splicing").value) || 0;
  const sewa = parseFloat(document.getElementById("odc-sewa").value) || 0;

  if (!lokasi || !lat || !lng) return alert("Mohon isi penempatan lokasi ODC.");

  const total = kabinet + plc + beton + splicing + sewa;
  const detail = `Ratio Splitter ${splitter}, Kabinet: ${formatRupiah(kabinet)}, PLC Ratio: ${formatRupiah(plc)}, Pondasi: ${formatRupiah(beton)}, Splice: ${formatRupiah(splicing)}, Sewa Lahan: ${formatRupiah(sewa)}`;

  tambahKeDataGlobal(`ODC Core (${splitter})`, detail, lokasi, lat, lng, total);
  document.getElementById("form-odc").reset();
}

// FITUR 6: Perhitungan Drop Core FO
function hitungDropCore() {
  const biayaJarak =
    parseFloat(document.getElementById("dr-jarak-biaya").value) || 0;
  const lokasi = document.getElementById("dr-lokasi").value.trim();
  const lat = document.getElementById("dr-lat").value;
  const lng = document.getElementById("dr-lng").value;
  const core = document.getElementById("dr-core").value;
  const clamp = parseFloat(document.getElementById("dr-clamp").value) || 0;
  const conn = parseFloat(document.getElementById("dr-conn").value) || 0;
  const jasa = parseFloat(document.getElementById("dr-jasa").value) || 0;

  if (!lokasi || !lat || !lng)
    return alert("Mohon lengkapi koordinat penempatan Drop Core.");

  const total = biayaJarak + clamp + conn + jasa;
  const detail = `Tipe Core: ${core}, Komponen: Biaya Jarak (${formatRupiah(biayaJarak)}) + Clamp (${formatRupiah(clamp)}) + Fast Conn (${formatRupiah(conn)}) + Jasa Tarik (${formatRupiah(jasa)})`;

  tambahKeDataGlobal("Kabel Drop Core", detail, lokasi, lat, lng, total);
  document.getElementById("form-drop").reset();
}

// ==========================================
// FITUR 7: EKSPOR DATA ENGINE TERVERIFIKASI
// ==========================================

// BUTTON 1: Pemrosesan Dokumen Ekstensi PDF Otomatis Terunduh
function exportToPDF() {
  if (globalDataKalkulasi.length === 0)
    return alert("Tidak ada data untuk diekspor ke PDF.");

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF("l", "mm", "a4"); // Orientasi Lanskap untuk kecocokan kolom luas tabular

  // Desain Header Dokumen Pro
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(
    "LAPORAN ESTIMASI ANGGARAN BIAYA PERENCANAAN INFRASTRUKTUR FTTH",
    14,
    20,
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(
    `Dicetak Otomatis pada Tanggal: ${new Date().toLocaleString("id-ID")}`,
    14,
    26,
  );
  doc.text(
    "Standard Prosedur Operasional & Verifikasi Validasi Sistem Perhitungan",
    14,
    31,
  );

  // Map Array Objek menjadi Array Matriks Baris untuk autoTable
  const bodyData = globalDataKalkulasi.map((item) => [
    item.no,
    item.komponen,
    item.detail,
    item.lokasi,
    item.koordinat,
    formatRupiah(item.total),
  ]);

  doc.autoTable({
    startY: 36,
    head: [
      [
        "No",
        "Komponen Infrastruktur",
        "Spesifikasi Teknik & Detail Biaya",
        "Lokasi Wilayah",
        "Koordinat Titik",
        "Total Anggaran",
      ],
    ],
    body: bodyData,
    theme: "striped",
    headStyles: { fillColor: [43, 108, 176], fontStyle: "bold", fontSize: 10 },
    styles: { fontSize: 9, cellPadding: 4 },
    columnStyles: {
      0: { halign: "center", cellWidth: 12 },
      5: { halign: "right", fontStyle: "bold" },
    },
    didDrawPage: function (data) {
      // Memberikan Tanda Footer di Bagian Bawah Halaman PDF
      doc.setFontSize(8);
      doc.text(
        "2026@create by valentino Elektrical major",
        14,
        doc.internal.pageSize.height - 10,
      );
    },
  });

  doc.save(`Laporan_Kalkulasi_FTTH_${Date.now()}.pdf`);
}

// BUTTON 2: Pemrosesan Data Ekstensi Excel (.xlsx) Rapi Berformat Tabel Struktural
function exportToExcel() {
  if (globalDataKalkulasi.length === 0)
    return alert("Tidak ada data untuk diekspor ke Excel.");

  // Menyiapkan dataset matriks dengan baris header terformat rapi
  const excelRows = [
    [
      "NO",
      "KOMPONEN INFRASTRUKTUR",
      "SPESIFIKASI TEKNIK & DETAIL BIAYA",
      "LOKASI WILAYAH",
      "KOORDINAT (LAT, LNG)",
      "TOTAL ANGGARAN",
    ],
  ];

  globalDataKalkulasi.forEach((item) => {
    excelRows.push([
      item.no,
      item.komponen,
      item.detail,
      item.lokasi,
      item.koordinat,
      item.total, // Menyimpan dalam format angka asli agar sel Excel bisa dijumlahkan otomatis dengan rumus SUM
    ]);
  });

  // Proses konversi data array lewat engine SheetJS
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(excelRows);

  // Mengatur Auto-fit Lebar Kolom Lembar Kerja Excel Agar Tidak Terpotong (Rapi)
  const colWidths = [
    { wch: 6 }, // No
    { wch: 30 }, // Komponen
    { wch: 65 }, // Detail
    { wch: 20 }, // Lokasi
    { wch: 25 }, // Koordinat
    { wch: 20 }, // Total Anggaran
  ];
  ws["!cols"] = colWidths;

  XLSX.utils.book_append_sheet(wb, ws, "Rekap Biaya FTTH");

  // Unduh File Excel Secara Instan ke Storage Pengguna
  XLSX.writeFile(wb, `Rekap_Kalkulasi_FTTH_${Date.now()}.xlsx`);
}
