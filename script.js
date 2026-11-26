// ====== PENGATURAN: ubah bagian ini ======
const NAMA_RESTORAN = "Warung Kita";
const NOMOR_WA = "6281234567890"; // format internasional, tanpa + dan tanpa 0 di depan
// =========================================

const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");
const $ = (id) => document.getElementById(id);

let menu = [];
let kategoriAktif = "";
const keranjang = {}; // { idMenu: jumlah }

document.title = NAMA_RESTORAN + " - Menu & Pesan";
$("nama-restoran").textContent = NAMA_RESTORAN;

fetch("menu.json")
  .then((r) => r.json())
  .then((data) => {
    menu = data;
    kategoriAktif = menu[0].kategori;
    gambarTab();
    gambarMenu();
  })
  .catch(() => {
    $("daftar").innerHTML = "<li>Menu gagal dimuat. Buka lewat server (Live Server atau GitHub Pages), bukan klik dua kali file.</li>";
  });

function gambarTab() {
  const daftar = [...new Set(menu.map((m) => m.kategori))];
  $("tab").innerHTML = "";
  daftar.forEach((k) => {
    const b = document.createElement("button");
    b.textContent = k;
    b.setAttribute("aria-selected", k === kategoriAktif);
    b.onclick = () => { kategoriAktif = k; gambarTab(); gambarMenu(); };
    $("tab").appendChild(b);
  });
}

function kontrol(id) {
  const jml = keranjang[id] || 0;
  const el = document.createElement("div");
  if (!jml) {
    const b = document.createElement("button");
    b.className = "tambah"; b.textContent = "Tambah";
    b.onclick = () => ubah(id, 1);
    return b;
  }
  el.className = "qty";
  el.innerHTML = `<button aria-label="Kurangi">−</button><span>${jml}</span><button aria-label="Tambah">+</button>`;
  const [kurang, , tambah] = el.children;
  kurang.onclick = () => ubah(id, -1);
  tambah.onclick = () => ubah(id, 1);
  return el;
}

function gambarMenu() {
  const ul = $("daftar");
  ul.innerHTML = "";
  menu.filter((m) => m.kategori === kategoriAktif).forEach((m) => {
    const li = document.createElement("li");
    li.className = "item";
    li.innerHTML = `
      <div class="item-teks">
        <h3></h3><p></p><span class="harga">${rupiah(m.harga)}</span><div class="aksi"></div>
      </div>
      <div class="foto" data-huruf="${m.nama[0]}"><img alt="Ilustrasi ${m.nama}" loading="lazy"></div>`;
    li.querySelector("h3").textContent = m.nama;
    li.querySelector("p").textContent = m.deskripsi;
    const img = li.querySelector("img");
    img.onerror = () => img.remove();
    img.src = m.gambar;
    li.querySelector(".aksi").appendChild(kontrol(m.id));
    ul.appendChild(li);
  });
}

function ubah(id, selisih) {
  keranjang[id] = Math.max(0, (keranjang[id] || 0) + selisih);
  if (!keranjang[id]) delete keranjang[id];
  gambarMenu();
  gambarBar();
  gambarKeranjang();
}

function ringkasan() {
  const baris = menu.filter((m) => keranjang[m.id]).map((m) => ({ ...m, jml: keranjang[m.id] }));
  const jumlah = baris.reduce((a, b) => a + b.jml, 0);
  const total = baris.reduce((a, b) => a + b.jml * b.harga, 0);
  return { baris, jumlah, total };
}

function gambarBar() {
  const { jumlah, total } = ringkasan();
  $("bar").hidden = jumlah === 0;
  $("bar-jumlah").textContent = jumlah + " item";
  $("bar-total").textContent = rupiah(total);
}

function gambarKeranjang() {
  const { baris, total } = ringkasan();
  const ul = $("k-daftar");
  ul.innerHTML = "";
  if (!baris.length) ul.innerHTML = '<li class="k-kosong">Belum ada pesanan.</li>';
  baris.forEach((m) => {
    const li = document.createElement("li");
    li.innerHTML = "<span></span>";
    li.firstChild.textContent = `${m.nama} (${rupiah(m.harga)})`;
    li.appendChild(kontrol(m.id));
    ul.appendChild(li);
  });
  $("k-total").textContent = rupiah(total);
  $("kirim").disabled = !baris.length;
}

$("buka-keranjang").onclick = () => { gambarKeranjang(); $("keranjang").showModal(); };

$("kirim").onclick = () => {
  const { baris, total } = ringkasan();
  if (!baris.length) return;
  const nama = $("in-nama").value.trim();
  const meja = $("in-meja").value.trim();
  const catatan = $("in-catatan").value.trim();
  const pesan = [
    `Halo ${NAMA_RESTORAN}, saya mau pesan:`,
    ...baris.map((m) => `- ${m.jml}x ${m.nama} = ${rupiah(m.jml * m.harga)}`),
    `Total: ${rupiah(total)}`,
    nama && `Nama: ${nama}`,
    meja && `Nomor meja: ${meja}`,
    catatan && `Catatan: ${catatan}`,
  ].filter(Boolean).join("\n");
  window.open(`https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(pesan)}`, "_blank");
};
