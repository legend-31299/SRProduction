// script.js: Script file started loading.
// URL Gambar Kosong (Transparan) untuk default agar tidak kena blokir AdBlocker/Internet
const EMPTY_IMAGE_URL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

// GANTI INI dengan API Key ImgBB Anda sendiri (Dapatkan di https://api.imgbb.com/)
const IMGBB_API_KEY = "340a8a76da4f4aa16468527130145b7a"; // Segera ganti dengan API Key baru Anda

// --- ROLE-BASED ACCESS CONTROL (Sistem Login Sederhana) ---
let currentUserRole = 'customer'; // Default peran awal
let adminPass = 'admin123'; // Password default Admin
let ownerPass = 'owner123'; // Password default Owner
const rolePermissions = {
    customer: ['beranda', 'pesan', 'checkout'],
    admin: ['beranda', 'pesan', 'pembukuan', 'checkout'],
    owner: ['beranda', 'pesan', 'pembukuan', 'laporan', 'checkout', 'bep', 'setting']
};

function openLoginModal() {
    document.getElementById('login-modal').style.display = 'block';
    document.getElementById('login-password').focus();
}

function closeLoginModal() {
    document.getElementById('login-modal').style.display = 'none';
    document.getElementById('login-password').value = '';
}

function handleLogin() {
    const passInput = document.getElementById('login-password');
    const pass = passInput ? passInput.value : '';
    
    // Silakan sesuaikan password di bawah ini sesuai keinginan Anda
    if (pass === ownerPass) {
        currentUserRole = 'owner';
    } else if (pass === adminPass) {
        currentUserRole = 'admin';
    } else if (pass === '') {
        currentUserRole = 'customer';
    } else {
        alert("Password salah! Kosongkan password jika ingin masuk sebagai Customer.");
        return;
    }
    
    // Simpan role ke localStorage agar sesi bertahan saat refresh
    localStorage.setItem('userRole', currentUserRole);
    closeLoginModal();

    applyRolePermissions();
    masukToko();
}

function handleLogout() {
    if (confirm("Apakah Anda yakin ingin keluar?")) {
        localStorage.removeItem('userRole');
        location.reload(); // Refresh halaman untuk kembali ke Welcome Screen
    }
}

function checkSavedSession() {
    const savedRole = localStorage.getItem('userRole');
    if (savedRole) {
        currentUserRole = savedRole;
        applyRolePermissions();
        
        // Langsung tampilkan aplikasi dan sembunyikan welcome screen tanpa menunggu animasi
        const screen = document.getElementById('welcome-screen');
        const appContainer = document.getElementById('app-container');
        if (screen) screen.style.display = 'none';
        if (appContainer) appContainer.style.display = 'block';
        document.body.classList.add('sidebar-hidden');
    }
}

function applyRolePermissions() {
    const mapping = {
        'pembukuan': ['owner', 'admin'],
        'laporan': ['owner'],
        'bep': ['owner'],
        'setting': ['owner']
    };
    
    Object.keys(mapping).forEach(id => {
        const el = document.getElementById('menu-' + id);
        if (el) el.style.display = mapping[id].includes(currentUserRole) ? 'block' : 'none';
    });
}

// Fungsi Masuk Toko (Dari Welcome Screen) - Didefinisikan di awal agar tetap bisa diakses meskipun Firebase bermasalah
function masukToko() {
  console.log("script.js: masukToko() function called.");
  const screen = document.getElementById('welcome-screen');
  if (screen) screen.style.opacity = '0';
  
  setTimeout(() => {
    if (screen) screen.style.display = 'none';
    const appContainer = document.getElementById('app-container');
    if (appContainer) appContainer.style.display = 'block';
    document.body.classList.add('sidebar-hidden');
    window.scrollTo(0,0);
  }, 500); // Tunggu transisi opacity selesai (0.5s)
}

// --- DEFAULT CONSTANTS (DIPINDAHKAN KE ATAS UNTUK MENGHINDARI REFERENCE ERROR) ---
const defaultPrices = {
  standard: 40000,
  premium: 60000,
  exclusive: 90000,
  custom: 120000
};

const defaultCorePrices = {
  standard: 50000,
  premium: 75000,
  exclusive: 110000,
  custom: 150000
};

const defaultDescriptions = {
  standard: "Bahan beludru halus, nyaman dipakai sehari-hari.",
  premium: "Kualitas terbaik, tahan air dan awet.",
  exclusive: "Desain mewah dengan detail bordir emas.",
  custom: "Bisa request motif dan ukuran sesuai keinginan."
};

const defaultHeaderTexts = {
    title: 'SR PRODUCTION (SONGKOK EXCLUSIVE)',
    subtitle: 'Belanja mudah & cepat'
};

const defaultWelcomeTexts = {
    title: 'Selamat Datang di<br>SR PRODUCTION',
    subtitle: 'Pusat Songkok Exclusive'
};

const defaultFooterTexts = {
    location: 'Pademonegoro Rt. 01 Rw. 01<br>Sukodono, Sidoarjo, Jawa Timur',
    hours: 'Buka: 08.00 - 21.00 WIB',
    waNumber: '6281235494130',
    instaUrl: '#',
    fbUrl: '#',
    tiktokUrl: '#',
    copyright: '2024 SR PRODUCTION.'
};

const defaultHomeTexts = {
  model_1: { title: "Songkok Nasional", desc: "Hitam polos elegan & nyaman." },
  model_2: { title: "Songkok AC", desc: "Dilengkapi ventilasi udara." },
  model_3: { title: "Songkok Bordir", desc: "Motif seni tradisional mewah." },
  model_4: { title: "Songkok Tinggi", desc: "Tampil lebih berwibawa." },
  model_5: { title: "Songkok Anak", desc: "Nyaman untuk si kecil." }
};

// --- START FIREBASE SETUP ---
// Konfigurasi dari Firebase Console Anda
const firebaseConfig = {
  apiKey: "AIzaSyCzRBt7DuowG-H4ihVkpk7KtmgEZW4uVQ8", // Pastikan API Key ini valid dan tidak terbatas (restricted)
  authDomain: "sr-songkok.firebaseapp.com",
  projectId: "sr-songkok",
  storageBucket: "sr-songkok.appspot.com",
  messagingSenderId: "128966883739",
  appId: "1:128966883739:web:e4c8cb32939115685a493e",
  measurementId: "G-L0HSQF3WJ8"
};

let app, db, auth, storage;
try {
  if (typeof firebase !== 'undefined') {
    // Inisialisasi Firebase dengan proteksi error
    app = firebase.initializeApp(firebaseConfig);
    db = firebase.firestore(); 
    auth = firebase.auth(); 
    storage = firebase.storage(); 
  } else {
    console.error("Firebase SDK tidak ditemukan. Pastikan koneksi internet stabil.");
  }
} catch (error) {
  console.error("Firebase Initialization Error:", error);
}
// --- END FIREBASE SETUP ---

let cart = [];
let total = 0;
let riwayatTransaksi = [];
let totalPendapatan = 0;
let riwayatGaji = []; // Akan dipindahkan ke Firebase nanti
let riwayatBelanja = [];
let databaseBahan = []; // Akan dipindahkan ke Firebase
let isBahanLoaded = false; // Flag untuk memastikan data bahan sudah siap
let modalTerhutang = 0;
const defaultProfitShare = [
    { nama: 'Aziz', persen: 55 },
    { nama: 'Anam', persen: 40 },
    { nama: 'Yayasan', persen: 5 }
];
let profitShare = [...defaultProfitShare];
let tempOrderList = {
  standard: [],
  premium: [],
  exclusive: [],
  custom: []
};
let currentPrices = { ...defaultPrices };
let currentCorePrices = { ...defaultCorePrices };
let currentDescriptions = { ...defaultDescriptions };
let currentHomeTexts = { ...defaultHomeTexts };
let currentFooterTexts = { ...defaultFooterTexts };

let resepBahan = {
  dasar: [],
  standard: [],
  premium: [],
  exclusive: [],
  custom: []
};
const defaultResepBahan = {
  dasar: [
    { nama: 'Nomor Kopyah', qty: 1 },
    { nama: 'Text Anti Air', qty: 1 },
    { nama: 'Kain Kardilac', qty: 1 },
    { nama: 'Plastik Hitam Isi Kopyah', qty: 1 },
    { nama: 'Kain Palesan', qty: 1 },
    { nama: 'Jaring-Jaring AC', qty: 1 },
    { nama: 'Plastil Polos Bening', qty: 1 },
    { nama: 'Kardus Pak Kodian', qty: 1 },
    { nama: 'Kardus packing/unit', qty: 1 },
    { nama: 'Cap', qty: 1 },
    { nama: 'Cat Tembok Hitam', qty: 1 }
  ],
  standard: [ { nama: 'Bludru Standard', qty: 1 }, { nama: 'Tampuk Standard', qty: 1 } ],
  premium: [ { nama: 'Bludru Premium', qty: 1 }, { nama: 'Tampuk Premium', qty: 1 } ],
  exclusive: [ { nama: 'Bludru Exclusive', qty: 1 }, { nama: 'Tampuk Exclusive', qty: 1 } ], // Pastikan default sudah benar
  custom: []
};
const satuanBelanjaGlobal = {
  'Nomor Kopyah': 'roll',
  'Text Anti Air': 'roll',
  'Kain Kardilac': 'pcs',
  'Plastik Hitam Isi Kopyah': 'pcs',
  'Kain Palesan': 'pcs',
  'Jaring-Jaring AC': 'meter',
  'Plastil Polos Bening': 'pak',
  'Kardus Pak Kodian': 'bal',
  'Kardus packing/unit': 'pcs',
  'Cap': 'pcs',
  'Cat Tembok Hitam': 'kg'
};
const konversiBelanjaGlobal = {
  'Nomor Kopyah': 125,
  'Text Anti Air': 500,
  'Kain Kardilac': 650,
  'Plastik Hitam Isi Kopyah': 650,
  'Kain Palesan': 650,
  'Jaring-Jaring AC': 20,
  'Plastil Polos Bening': 100,
  'Kardus Pak Kodian': 400,
  'Kardus packing/unit': 1,
  'Cap': 1,
  'Cat Tembok Hitam': 1000
};

function collectAndCheckout() {
    const productTypes = ['standard', 'premium', 'exclusive', 'custom'];
    const productNames = {
        standard: 'Kopyah Standard',
        premium: 'Kopyah Premium',
        exclusive: 'Kopyah Exclusive',
        custom: 'Kopyah Custom'
    };

    const hasTempItems = productTypes.some(type => tempOrderList[type].length > 0);

    // If there are no temporary items and the cart is also empty, tell the user to add items.
    if (!hasTempItems && cart.length === 0) {
        alert("Silakan tambahkan item terlebih dahulu dengan menekan tombol 'Tambah Ukuran & Jumlah'.");
        return;
    }

    // If there are no temporary items but the cart has items, just go to checkout.
    if (!hasTempItems && cart.length > 0) {
        gantiHalaman('checkout');
        return;
    }

    // Handle potential async operation for custom product's embroidery image
    let readerPromise = Promise.resolve();
    let bordir = null;
    let bordirFile = null;
    let bordirData = null;

    // Check if custom product has items and needs image processing
    if (tempOrderList.custom.length > 0) {
        const bordirSelect = document.getElementById('bordir-custom');
        if (bordirSelect && bordirSelect.value === 'ya') {
            bordir = 'Ya';
            const fileInput = document.getElementById('input-bordir-custom');
            if (fileInput.files.length === 0) {
                alert("Silakan upload gambar untuk bordir jika opsi 'Ya' dipilih untuk Kopyah Custom.");
                return; // Stop the process
            }
            bordirFile = fileInput.files[0].name;

            // Unggah gambar bordir ke ImgBB agar tidak melebihi batas ukuran dokumen Firestore (1MB)
            showToast("Mengunggah gambar bordir...");
            readerPromise = compressImage(fileInput.files[0], 800, 0.7)
                .then(blob => uploadToImgBB(blob))
                .then(url => { bordirData = url; });
        } else {
            bordir = 'Tidak';
        }
    }

    // Wait for the file to be read (if any)
    readerPromise.then(() => {
        productTypes.forEach(type => {
      if (tempOrderList[type] && tempOrderList[type].length > 0) {
                const bahanCosts = getBahanReferenceCosts();
                const basePrice = currentPrices[type];
                const productName = productNames[type];

                tempOrderList[type].forEach(item => {
                    let finalPrice = basePrice;
                    finalPrice += (heightCosts[item.height.toString()] || 0);
                    if (type === 'custom' && bordir === 'Ya') {
                        finalPrice += extraCostBordir;
                    }
                    
                    // Tambahkan harga dinamis berdasarkan bahan (Khusus Custom)
                    if (type === 'custom') {
                        if (item.bludru) {
                            const key = normalizeIngredientName(item.bludru).toLowerCase();
                            finalPrice += (bahanCosts[key] || 0);
                        }
                        if (item.tampuk) {
                            if (item.tampuk === 'Tampuk Full AC') {
                                const key = normalizeIngredientName('Jaring-Jaring AC').toLowerCase();
                                finalPrice += (bahanCosts[key] || 0) * 3;
                            } else {
                                const key = normalizeIngredientName(item.tampuk).toLowerCase();
                                finalPrice += (bahanCosts[key] || 0);
                            }
                        }
                    }

                    finishAddToCart(type, productName, Math.round(finalPrice), item.size, item.height, item.qty, (type === 'custom' ? bordir : null), (type === 'custom' ? bordirFile : null), (type === 'custom' ? bordirData : null), normalizeIngredientName(item.tampuk), normalizeIngredientName(item.bludru));
                });

                tempOrderList[type] = [];
                renderTempOrderList(type);
                updateSummary(type);
            }
        });

        gantiHalaman('checkout');

    }).catch(error => {
        console.error("Error reading file:", error);
        alert("Terjadi kesalahan saat membaca file gambar bordir.");
    });
}

function finishAddToCart(type, nama, finalPrice, size, height, qty, bordir, bordirFile, bordirData, tampuk, bludru) {
  // Cek apakah item sudah ada di keranjang (grouping)
  const existingItemIndex = cart.findIndex(item => item.nama === nama && item.size === size && item.height === height && item.bordir === bordir && item.bordirFile === bordirFile && item.tampuk === tampuk && item.bludru === bludru);

  if (existingItemIndex > -1) {
    cart[existingItemIndex].qty += qty;
    cart[existingItemIndex].subtotal = Math.round(cart[existingItemIndex].harga * cart[existingItemIndex].qty);
  } else {
    const subtotal = Math.round(finalPrice * qty);
    cart.push({ nama, harga: finalPrice, size, height, qty, subtotal, bordir, bordirFile, bordirData, tampuk, bludru });
  }

  total = cart.reduce((sum, item) => sum + item.subtotal, 0);
  updateCheckoutButton();
  renderCart();
  showToast(`${nama} berhasil ditambahkan!`);
}

async function updateCheckoutButton(lastModifiedType = null) {
  // 1. Calculate total items
  let totalTempItems = 0;
  Object.values(tempOrderList).forEach(list => {
      totalTempItems += list.length;
  });
  const totalCount = cart.length + totalTempItems;

  // Update the count in the button text
  document.getElementById('cart-count').innerText = totalCount;

  // 2. Get the button container
  const btnContainer = document.getElementById('global-checkout-container');
  if (btnContainer) {
    // 3. Control visibility
    if (totalCount > 0) {
      btnContainer.style.display = 'block';
    } else {
      btnContainer.style.display = 'none';
      return; // No need to move if it's hidden
    }

    // 4. Move the button if a type is provided
    if (lastModifiedType) {
      const listContainer = document.getElementById(`list-ukuran-${lastModifiedType}`);
      if (listContainer) {
          const cardElement = listContainer.closest('.card');
          if (cardElement) {
              cardElement.after(btnContainer);
          }
      }
    }
  }
}

function renderCart() {
  const list = document.getElementById("cartList");
  list.innerHTML = "";

  cart.forEach((item, i) => {
    const li = document.createElement("li");
    li.style.borderBottom = "1px solid #333";
    li.style.padding = "10px 0";
    li.style.display = "flex";
    li.style.justifyContent = "space-between";
    li.style.alignItems = "center";
    li.style.flexWrap = "wrap";

    // Info Item
    const infoDiv = document.createElement("div");
    infoDiv.style.flex = "1";
    
    let details = `(No.${item.size}, T:${item.height}cm)`;
    if (item.bludru) {
        details += `<br>Bludru: ${item.bludru}`;
    }
    if (item.tampuk) {
        details += `<br>Tampuk: ${item.tampuk}`;
    }
    if (item.bordir === 'Ya') {
      details += `<br>Bordir: Ya <small>(${item.bordirFile})</small>`;
    }
    infoDiv.innerHTML = `${i+1}. ${item.nama} <br> <small style="color:#ccc;">${details}</small>`;
    
    // Controls Container
    const controlsDiv = document.createElement("div");
    controlsDiv.style.display = "flex";
    controlsDiv.style.alignItems = "center";
    controlsDiv.style.gap = "5px";

    // Tombol Kurang (-)
    const btnMinus = document.createElement("button");
    btnMinus.textContent = "-";
    btnMinus.style.cssText = "background:#333; color:#fff; border:1px solid #D4AF37; width:25px; cursor:pointer; border-radius:4px;";
    btnMinus.onclick = function() { updateItemQty(i, -1); };

    // Teks Jumlah
    const qtyText = document.createElement("span");
    qtyText.textContent = `${item.qty}`;
    qtyText.style.margin = "0 5px";

    // Tombol Tambah (+)
    const btnPlus = document.createElement("button");
    btnPlus.textContent = "+";
    btnPlus.style.cssText = "background:#333; color:#fff; border:1px solid #D4AF37; width:25px; cursor:pointer; border-radius:4px;";
    btnPlus.onclick = function() { updateItemQty(i, 1); };

    // Harga Subtotal
    const priceText = document.createElement("span");
    priceText.textContent = `Rp ${Math.round(item.subtotal).toLocaleString()}`;
    priceText.style.cssText = "margin: 0 10px; font-weight: bold; color: #D4AF37; white-space: nowrap;";

    const btn = document.createElement("button");
    btn.textContent = "Hapus";
    btn.className = "btn-hapus-item";
    btn.onclick = function() { removeFromCart(i); };

    controlsDiv.appendChild(btnMinus);
    controlsDiv.appendChild(qtyText);
    controlsDiv.appendChild(btnPlus);
    controlsDiv.appendChild(priceText);
    controlsDiv.appendChild(btn);

    li.appendChild(infoDiv);
    li.appendChild(controlsDiv);
    list.appendChild(li);
  });

  document.getElementById("total").innerText = 
    "Total: Rp " + total.toLocaleString();
}

function updateItemQty(index, change) {
  const item = cart[index];
  
  // Jika qty 1 dan ditekan kurang, jangan lakukan apa-apa
  if (item.qty + change < 1) return;

  // Update total global
  total -= item.subtotal;

  // Update qty & subtotal
  item.qty += change;
  item.subtotal = Math.round(item.harga * item.qty);

  // Update total global
  total += item.subtotal;

  updateCheckoutButton();
  renderCart();
}

async function removeFromCart(index) {
  // Kurangi total harga
  total -= cart[index].subtotal;
  // Hapus item dari array
  cart.splice(index, 1);
  // Update tampilan
  updateCheckoutButton();
  renderCart();
}

async function prosesCheckout() {
  if(cart.length === 0){
    alert("Keranjang masih kosong");
    return;
  }

  const nama = document.getElementById('nama').value;
  const noHp = document.getElementById('noHp').value;
  const alamat = document.getElementById('alamat').value;
  const keterangan = document.getElementById('keterangan').value;
  const metodePembayaran = document.getElementById('metodePembayaran').value;

  if(nama === "" || alamat === "" || noHp === "" || metodePembayaran === ""){
    alert("Mohon lengkapi Nama, No HP, Alamat, dan Metode Pembayaran");
    return;
  }

  // Panggil fungsi pemotongan stok
  if (!(await potongStokDariKeranjang())) {
    return; // Hentikan jika stok tidak cukup atau user membatalkan
  }

  let pesan = `Halo SR Production, saya mau pesan:%0A%0A`;
  pesan += `👤 Nama: ${nama}%0A`;
  pesan += `📱 No HP: ${noHp}%0A`;
  pesan += `📍 Alamat: ${alamat}%0A%0A`;
  if (keterangan) pesan += `📝 Catatan: ${keterangan}%0A%0A`;
  pesan += `💳 Pembayaran: ${metodePembayaran}%0A%0A`;
  pesan += `🛒 Pesanan:%0A`;

  let itemsString = "";
  let totalQty = 0;
  
  cart.forEach((item, i) => {
    let itemDesc = `${i+1}. ${item.nama} (No.${item.size}, T:${item.height}cm, ${item.qty}x)`;
    if (item.bludru) {
        itemDesc += ` [Bludru: ${item.bludru}]`;
    }
    if (item.tampuk) {
        itemDesc += ` [Tampuk: ${item.tampuk}]`;
    }
    if (item.bordir === 'Ya') {
      itemDesc += ` [Bordir: Ya - ${item.bordirFile}]`;
    }
    pesan += `${itemDesc} - Rp ${item.subtotal.toLocaleString()}%0A`;
    
    let detailInfo = `<b>${item.nama}</b> (No.${item.size}, T:${item.height}cm, ${item.qty} pcs)`;
    if (item.tampuk) detailInfo += ` [Tampuk: ${item.tampuk}]`;
    if (item.bludru) detailInfo += ` [Bludru: ${item.bludru}]`;

    if (item.bordir === 'Ya') {
      detailInfo += ` [Bordir: Ya - ${item.bordirFile || 'Logo'}]`;
      if (item.bordirData) {
        detailInfo += ` <br><span style="color:#D4AF37; cursor:pointer; text-decoration:underline; font-weight:bold;" onclick="zoomImage('${item.bordirData}')">[Lihat Gambar]</span>`;
      }
    }
    itemsString += (i > 0 ? "<br>" : "") + detailInfo;

    totalQty += item.qty;
  });
  pesan += `%0A💰 *Total: Rp ${total.toLocaleString()}*`;

  const kode = 'ORD-' + Date.now().toString().slice(-6);

  // Simpan transaksi ke Firebase. bordirData sekarang berisi URL, bukan base64, sehingga aman disimpan.
  await simpanTransaksi(kode, nama, noHp, alamat, itemsString, totalQty, total, keterangan, metodePembayaran, cart);

  // Reset Keranjang setelah checkout
  cart = [];
  total = 0;
  document.getElementById('nama').value = "";
  document.getElementById('alamat').value = "";
  document.getElementById('noHp').value = "";
  document.getElementById('keterangan').value = "";
  document.getElementById('metodePembayaran').value = "";
  updateCheckoutButton();

  renderCart();
  alert("Pesanan Anda telah kami terima dan sedang diproses. Terima kasih!");
  gantiHalaman('pesan'); // Kembali ke halaman depan
}

async function generateInvoiceFromOrder(docId) {
  const order = riwayatTransaksi.find(item => item.id === docId);
  if (!order) return;

  const modal = document.getElementById('invoice-modal');
  const content = document.getElementById('invoice-modal-content');
  content.innerHTML = ''; // Bersihkan konten sebelumnya

  const logoSrc = document.getElementById('logo-header').src;
  const items = order.cartItems || [];

  // Buat Tanggal Invoice (Tanggal saat ini)
  const now = new Date();
  const invoiceDate = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;

  // Gunakan Harga Jual jika sudah diatur manual, jika belum gunakan total dasar
  const finalTotal = order.hargaJual !== undefined ? order.hargaJual : order.total;

  // Buat Nomor Invoice Khusus
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const invoiceNumber = `INV/${year}/${month}/${order.kode}`;
  
  // Buat nama file aman untuk PDF (ganti / dengan -)
  const safeFileName = invoiceNumber.replace(/\//g, '-');

  // --- 1. BUAT TAMPILAN LENGKAP UNTUK DICETAK ---
  let watermarkHTML = '';
  if (order.status === 'Selesai') {
    watermarkHTML = `
    <div style="position: absolute; top: 40%; left: 50%; transform: translate(-50%, -50%) rotate(-25deg);
                font-size: 60px; font-weight: bold; color: rgba(40, 167, 69, 0.25); 
                border: 6px solid rgba(40, 167, 69, 0.25); padding: 5px 30px; border-radius: 10px;
                text-transform: uppercase; pointer-events: none; z-index: 0; white-space: nowrap;">
      LUNAS
    </div>
    `;
  }

  let invoicePrintHTML = `
  <div class="invoice-print-view">
    <div style="position: relative;">
      ${watermarkHTML}
      <div style="position: relative; z-index: 1;">
        <div style="text-align: center; margin-bottom: 10px; border-bottom: 2px solid #555; padding-bottom: 5px;">
          <img src="${logoSrc}" alt="Logo Toko" style="max-width: 80px; max-height: 60px; width: auto; margin-bottom: 5px;">
          <h2 style="margin: 0; text-transform: uppercase; font-size: 20px;">SR PRODUCTION</h2>
          <p style="margin: 0; font-size: 12px;">Pusat Songkok Exclusive</p>
        </div>
        <div style="margin-bottom: 10px; border-bottom: 1px dashed #555; padding-bottom: 5px; display: flex; justify-content: space-between; align-items: center;">
          <h3 style="margin: 0; color: #D4AF37; font-size: 16px;">INVOICE</h3>
          <div style="text-align: right; font-size: 11px;">
            <p style="margin: 0;"><strong>No:</strong> ${invoiceNumber}</p>
            <p style="margin: 0 0 5px 0;"><strong>Tgl Invoice:</strong> ${invoiceDate}</p>
            <p style="margin: 0;"><strong>Tgl Order:</strong> ${order.waktu}</p>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 11px;">
          <div style="width: 48%;">
            <h4 style="margin-top: 0; margin-bottom: 5px; border-bottom: 1px solid #888; padding-bottom: 2px; font-size: 12px;">Bill From:</h4>
            <p style="margin: 0;"><strong>SR Production</strong></p>
            <p style="margin: 0 0 5px 0;">Pademonegoro Rt. 01 Rw. 01 Kec. Sukodono Kabupaten Sidoarjo</p>
            <p style="margin: 0;">081235494130</p>
          </div>
          <div style="width: 48%;">
            <h4 style="margin-top: 0; margin-bottom: 5px; border-bottom: 1px solid #888; padding-bottom: 2px; font-size: 12px;">Bill To:</h4>
            <p style="margin: 0;"><strong>${order.nama}</strong></p>
            <p style="margin: 0;">${order.alamat}</p>
            <p style="margin: 0;">${order.noHp}</p>
          </div>
        </div>
        <p style="font-size: 11px; margin: 5px 0;"><strong>Metode Pembayaran:</strong> ${order.pembayaran}</p>
        <h3 style="font-size: 14px; margin: 10px 0 5px 0;">Detail Pesanan</h3>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 10px; display: table; font-size: 11px;">
          <thead>
            <tr style="border-bottom: 2px solid #555;">
              <th style="text-align: left; padding: 4px;">Item</th>
              <th style="text-align: center; padding: 4px;">Detail</th>
              <th style="text-align: center; padding: 4px;">Qty</th>
              <th style="text-align: right; padding: 4px;">Subtotal</th>
            </tr>
          </thead>
          <tbody>
  `;
  if (items.length > 0) {
    items.forEach(item => {
      // Gunakan customPrice jika ada (harga edit per item), jika tidak gunakan harga dasar
      const activePrice = item.customPrice !== undefined ? item.customPrice : item.harga;
      const activeSubtotal = activePrice * item.qty;
      
      invoicePrintHTML += `
      <tr style="border-bottom: 1px solid #444;">
        <td style="padding: 4px;">${item.nama}</td>
        <td style="padding: 4px; text-align: center;">No.${item.size}, T:${item.height}cm</td>
        <td style="padding: 4px; text-align: center;">${item.qty}</td>
        <td style="padding: 4px; text-align: right;">Rp ${activeSubtotal.toLocaleString()}</td>
      </tr>
      `;
    });
  } else {
    invoicePrintHTML += `<tr><td colspan="4" style="padding: 10px;">Detail item tidak tersedia untuk format lama.</td></tr>`;
  }
  invoicePrintHTML += `
          </tbody>
        </table>
        <h3 style="text-align: right; font-size: 14px; margin: 10px 0;">Total: Rp ${finalTotal.toLocaleString()}</h3>
        <div style="display: flex; justify-content: space-between; margin-top: 20px; margin-bottom: 10px; text-align: center; page-break-inside: avoid; font-size: 12px;">
          <div style="width: 45%;">
            <p style="margin-bottom: 40px;">Penerima</p>
            <p style="font-weight: bold;">( ${order.nama} )</p>
          </div>
          <div style="width: 45%;">
            <p style="margin-bottom: 40px;">Hormat Kami</p>
            <p style="font-weight: bold;">( SR PRODUCTION )</p>
          </div>
        </div>
        <div style="margin-top: 15px; padding-top: 10px; border-top: 1px dashed #555; font-size: 11px; text-align: center; page-break-inside: avoid;">
          <p style="margin: 0 0 2px 0;"><strong>Rekening transfer :</strong></p>
          <p style="margin: 0; font-size: 13px; font-weight: bold;">0184493701 (BCA) Atas nama Ach. fadhli aziz</p>
        </div>
        <div style="text-align: center; margin-top: 10px; border-top: 1px solid #555; padding-top: 10px; font-style: italic; font-size: 11px;">
          <p>Terima kasih atas kepercayaan Anda</p>
        </div>
      </div>
    </div>
  </div>
  `;

  // --- 2. BUAT TAMPILAN RINGKAS UNTUK DI LAYAR ---
  let invoiceScreenHTML = `
  <div class="invoice-screen-view">
    <h3 style="color: #D4AF37; margin-top:0;">Invoice</h3>
    <p><strong>No. Invoice:</strong> ${invoiceNumber}</p>
    <p><strong>Pelanggan:</strong> ${order.nama}</p>
    <p><strong>Tgl Invoice:</strong> ${invoiceDate}</p>
    <p><strong>Tgl Order:</strong> ${order.waktu}</p>
    <hr style="border-color: #444;">
    <h4 style="margin-bottom: 10px;">Item Pesanan:</h4>
    <ul style="padding-left: 20px; margin: 0;">
  `;
  if (items.length > 0) {
    items.forEach(item => {
      invoiceScreenHTML += `
      <li style="margin-bottom: 8px;">${item.nama} (No.${item.size}, T:${item.height}cm) - <strong>${item.qty} pcs</strong></li>
      `;
    });
  } else {
    invoiceScreenHTML += `<li>Detail item tidak tersedia.</li>`;
  }
  invoiceScreenHTML += `
    </ul>
    <hr style="border-color: #444; margin-top: 15px;">
    <h3 style="text-align: right;">Total: Rp ${finalTotal.toLocaleString()}</h3>
  </div>
  `;

  // --- 3. GABUNGKAN SEMUA HTML DAN TOMBOL CETAK ---
  const finalHTML = `
    ${invoiceScreenHTML}
    ${invoicePrintHTML}
    <div class="invoice-actions" style="display: flex; gap: 10px; margin-top: 20px;">
      <button class="btn-print" onclick="window.print()" style="background: #D4AF37; color: #000; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; font-weight: bold; flex: 1;">🖨️ Cetak</button>
      <button class="btn-pdf" onclick="window.print()" style="background: #28a745; color: #fff; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; font-weight: bold; flex: 1;">📄 Simpan PDF</button>
    </div>
  `;

  content.innerHTML = finalHTML;
  modal.style.display = 'block';
}

function closeInvoiceModal() {
  document.getElementById('invoice-modal').style.display = 'none';
}

function generateInvoice() {
  const invoiceContent = document.getElementById('invoice-content');
  invoiceContent.innerHTML = ''; // Bersihkan konten sebelumnya

  invoiceNumber = generateInvoiceNumber();

  // Ambil data pelanggan dari form checkout
  const nama = document.getElementById('nama').value;
  const noHp = document.getElementById('noHp').value;
  const alamat = document.getElementById('alamat').value;
  const metodePembayaran = document.getElementById('metodePembayaran').value;

  // Buat elemen-elemen HTML untuk invoice
  let invoiceHTML = `
  <h3>Informasi Pelanggan</h3>
  <p><strong>Nama:</strong> ${nama}</p>
  <p><strong>No. HP:</strong> ${noHp}</p>
  <p><strong>Alamat:</strong> ${alamat}</p>
  <p><strong>Metode Pembayaran:</strong> ${metodePembayaran}</p>
  <p><strong>Nomor Invoice:</strong> ${invoiceNumber}</p>

  <h3>Detail Pesanan</h3>
  <ul>
  `;

  // Loop melalui item di keranjang
  cart.forEach(item => {
  invoiceHTML += `
  <li>${item.nama} (No.${item.size}, T:${item.height}cm, ${item.qty}x) - Rp ${item.subtotal.toLocaleString()}</li>
  `;
  });

  invoiceHTML += `
  </ul>
  <h3>Total: Rp ${total.toLocaleString()}</h3>
  `;
  invoiceContent.innerHTML = invoiceHTML;
}

// Fungsi Ganti Halaman
function gantiHalaman(halaman) {
  // Validasi ijin akses berdasarkan role sebelum pindah halaman
  if (rolePermissions[currentUserRole] && !rolePermissions[currentUserRole].includes(halaman)) {
    showToast("Akses Ditolak: Menu ini tidak tersedia untuk akun Anda.");
    return;
  }

  const pages = ['beranda', 'pesan', 'pembukuan', 'laporan', 'checkout', 'bep', 'setting'];
  pages.forEach(id => {
    const el = document.getElementById('halaman-' + id);
    el.style.display = 'none';
    el.classList.remove('fade-in-up'); // Reset animasi agar bisa diputar ulang
  });

  if (halaman === 'pembukuan') {
    bukaSubPembukuan('order');
  }

  if (halaman === 'laporan') {
    renderLaporanKeuangan();
    renderTabelManajemenBagiHasil();
    
  }

  if (halaman === 'bep') {
    renderBEPPage();
  }

  const target = document.getElementById('halaman-' + halaman);
  target.style.display = 'block';
  target.classList.add('fade-in-up'); // Jalankan animasi
  
  if (halaman === 'setting') {
    kembaliKeSetting();
    loadModalTerhutang();
    renderBagiHasilSettingUI();
  }
  
  // Update Active Menu State
  document.querySelectorAll('.menu a').forEach(el => el.classList.remove('active'));
  const activeNav = document.getElementById('nav-' + halaman);
  if (activeNav) activeNav.classList.add('active');

  // Scroll ke atas saat ganti halaman
  window.scrollTo(0,0);

  // Tambahan: Tutup sidebar secara otomatis setelah memilih menu
  if (!document.body.classList.contains('sidebar-hidden')) {
    document.body.classList.add('sidebar-hidden');
  }
}

// --- FITUR CETAK SLIP GAJI ---

let filteredGajiList = [];

function cariGajiKaryawan() {
  const namaInput = document.getElementById('input-cetak-gaji-nama').value.toLowerCase().trim();
  const container = document.getElementById('container-tabel-cetak-gaji');
  const tbody = document.getElementById('tabel-cetak-gaji-body');
  
  if (!namaInput) {
    alert("Mohon masukkan nama karyawan.");
    return;
  }

  // Filter data dari riwayatGaji global
  filteredGajiList = riwayatGaji.filter(item => {
    const nameMatch = item.nama && item.nama.toLowerCase().includes(namaInput);
    
    // Cek status gaji di riwayatTransaksi terkait
    const order = riwayatTransaksi.find(t => t.kode === item.kode);
    const statusGaji = order ? (order.gajiStatus || 'Belum') : 'Belum';

    return nameMatch && statusGaji !== 'Sudah';
  });

  if (filteredGajiList.length === 0) {
    alert("Tidak ditemukan data gaji yang statusnya 'Belum' untuk karyawan tersebut.");
    container.style.display = 'none';
    return;
  }

  // Render tabel
  tbody.innerHTML = '';
  filteredGajiList.forEach((item, index) => {
    const row = `
      <tr>
        <td style="text-align: center;">
          <input type="checkbox" class="cb-gaji-item" data-index="${index}" onchange="hitungTotalSlipGaji()">
        </td>
        <td>${item.waktu.split('|')[0].trim()}</td>
        <td>${item.kode}</td>
        <td>${item.jml} pcs</td>
        <td>Rp ${item.total.toLocaleString()}</td>
      </tr>
    `;
    tbody.innerHTML += row;
  });

  document.getElementById('cb-gaji-all').checked = false;
  container.style.display = 'block';
  hitungTotalSlipGaji();
}

function toggleSelectAllGaji(source) {
  const checkboxes = document.querySelectorAll('.cb-gaji-item');
  checkboxes.forEach(cb => cb.checked = source.checked);
  hitungTotalSlipGaji();
}

function hitungTotalSlipGaji() {
  const checkboxes = document.querySelectorAll('.cb-gaji-item:checked');
  let total = 0;

  checkboxes.forEach(cb => {
    const index = cb.getAttribute('data-index');
    total += filteredGajiList[index].total;
  });

  document.getElementById('total-selected-gaji').innerText = `Total: Rp ${total.toLocaleString()}`;
}

function generateSlipGaji() {
  const checkboxes = document.querySelectorAll('.cb-gaji-item:checked');
  if (checkboxes.length === 0) {
    alert("Pilih setidaknya satu item untuk dicetak.");
    return;
  }

  const selectedItems = [];
  let grandTotal = 0;
  let namaKaryawan = "";

  checkboxes.forEach(cb => {
    const index = cb.getAttribute('data-index');
    const item = filteredGajiList[index];
    selectedItems.push(item);
    grandTotal += item.total;
    if (!namaKaryawan) namaKaryawan = item.nama; // Ambil nama dari item pertama
  });

  const modal = document.getElementById('slip-gaji-modal');
  const content = document.getElementById('slip-gaji-content');
  const logoSrc = document.getElementById('logo-header').src;
  const now = new Date();
  const tglCetak = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;

  let slipHTML = `
    <div class="invoice-print-view">
      <div style="text-align: center; margin-bottom: 10px; border-bottom: 2px solid #555; padding-bottom: 5px;">
        <img src="${logoSrc}" alt="Logo Toko" style="max-width: 80px; max-height: 60px; width: auto; margin-bottom: 5px;">
        <h2 style="margin: 0; text-transform: uppercase; font-size: 20px;">SR PRODUCTION</h2>
        <p style="margin: 0; font-size: 12px;">SLIP GAJI KARYAWAN</p>
      </div>

      <div style="display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 12px;">
        <div>
          <p style="margin: 2px 0;"><strong>Nama:</strong> ${namaKaryawan}</p>
          <p style="margin: 2px 0;"><strong>Periode Cetak:</strong> ${tglCetak}</p>
        </div>
        <div style="text-align: right;">
          <p style="margin: 2px 0;"><strong>Jml Pekerjaan:</strong> ${selectedItems.length}</p>
        </div>
      </div>

      <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px; font-size: 11px;">
        <thead>
          <tr style="border-bottom: 1px solid #555;">
            <th style="text-align: left; padding: 5px;">Tanggal</th>
            <th style="text-align: left; padding: 5px;">Kode Order</th>
            <th style="text-align: center; padding: 5px;">Qty</th>
            <th style="text-align: right; padding: 5px;">Upah</th>
          </tr>
        </thead>
        <tbody>
  `;

  selectedItems.forEach(item => {
    slipHTML += `
      <tr style="border-bottom: 1px dashed #444;">
        <td style="padding: 5px;">${item.waktu.split('|')[0]}</td>
        <td style="padding: 5px;">${item.kode}</td>
        <td style="padding: 5px; text-align: center;">${item.jml}</td>
        <td style="padding: 5px; text-align: right;">Rp ${item.total.toLocaleString()}</td>
      </tr>
    `;
  });

  slipHTML += `
        </tbody>
      </table>

      <h3 style="text-align: right; margin-top: 10px; border-top: 2px solid #555; padding-top: 10px;">Total Terima: Rp ${grandTotal.toLocaleString()}</h3>

      <div style="display: flex; justify-content: space-between; margin-top: 40px; text-align: center; font-size: 12px;">
        <div style="width: 40%;"><p>Penerima</p><br><br><br><p>( ${namaKaryawan} )</p></div>
        <div style="width: 40%;"><p>SR Production</p><br><br><br><p>( Admin )</p></div>
      </div>
    </div>
    
    <div class="invoice-actions" style="margin-top: 20px; text-align: center;">
       <button onclick="window.print()" style="background: #D4AF37; color: #000; border: none; padding: 10px 30px; border-radius: 5px; cursor: pointer; font-weight: bold;">🖨️ Cetak Slip</button>
    </div>
  `;

  content.innerHTML = slipHTML;
  modal.style.display = 'block';
}

function closeSlipGajiModal() {
  document.getElementById('slip-gaji-modal').style.display = 'none';
}

// --- FITUR CETAK SLIP BAGI HASIL ---

let filteredBagiHasilList = [];
let selectedPartnerName = "";
let selectedPartnerPersen = 0;

function cariBagiHasilPartner() {
  const namaInput = document.getElementById('input-cetak-bagihasil-nama').value.toLowerCase().trim();
  const container = document.getElementById('container-tabel-cetak-bagihasil');
  const tbody = document.getElementById('tabel-cetak-bagihasil-body');
  const labelPersen = document.getElementById('label-persen-bagihasil');

  if (!namaInput) {
    alert("Mohon masukkan nama penerima bagi hasil.");
    return;
  }

  // 1. Cari partner di setting profitShare
  const partner = profitShare.find(p => p.nama.toLowerCase().includes(namaInput));

  if (!partner) {
    alert("Nama penerima tidak ditemukan di pengaturan Bagi Hasil.");
    container.style.display = 'none';
    return;
  }

  selectedPartnerName = partner.nama;
  selectedPartnerPersen = partner.persen;
  labelPersen.innerText = `${selectedPartnerPersen}%`;

  // 2. Filter transaksi yang Selesai DAN Status Bagi Hasil 'Belum'
  const orders = riwayatTransaksi.filter(t => 
    t.status === 'Selesai' && 
    t.bagiHasilStatus !== 'Sudah'
  );
  
  filteredBagiHasilList = [];

  // 3. Hitung profit dan bagian per order
  orders.forEach(order => {
    // Hitung Omzet Order
    const omzetKotorOrder = order.hargaJual !== undefined ? order.hargaJual : order.total;
    
    // Hitung Modal Order
    let modalProduksiOrder = 0;
    let itemsToCost = (order.cartItems && Array.isArray(order.cartItems) && order.cartItems.length > 0) 
                      ? order.cartItems 
                      : parseItemsString(order.items);

    itemsToCost.forEach(cartItem => {
        const type = getProductTypeFromName(cartItem.nama);
        if (type) {
            const modalPerPcs = calculateProductionCost(type, false, cartItem);
            modalProduksiOrder += modalPerPcs * cartItem.qty;
        }
    });

    const omzetBersihOrder = omzetKotorOrder - modalProduksiOrder;

    // Jika profit positif, masukkan ke list
    if (omzetBersihOrder > 0) {
        const bagianPartner = omzetBersihOrder * (selectedPartnerPersen / 100);
        filteredBagiHasilList.push({
            id: order.id,
            kode: order.kode,
            waktu: order.waktu,
            profit: omzetBersihOrder,
            bagian: bagianPartner
        });
    }
  });

  if (filteredBagiHasilList.length === 0) {
    alert("Tidak ada order 'Selesai' dengan status bagi hasil 'Belum' dan profit positif.");
    container.style.display = 'none';
    return;
  }

  // 4. Render Tabel
  tbody.innerHTML = '';
  filteredBagiHasilList.forEach((item, index) => {
    const row = `
      <tr>
        <td style="text-align: center;">
          <input type="checkbox" class="cb-bagihasil-item" data-index="${index}" onchange="hitungTotalSlipBagiHasil()">
        </td>
        <td>${item.waktu.split('|')[0].trim()}</td>
        <td>${item.kode}</td>
        <td>Rp ${item.profit.toLocaleString()}</td>
        <td style="font-weight: bold; color: var(--color-primary);">Rp ${item.bagian.toLocaleString()}</td>
      </tr>
    `;
    tbody.innerHTML += row;
  });

  document.getElementById('cb-bagihasil-all').checked = false;
  container.style.display = 'block';
  hitungTotalSlipBagiHasil();
}

function toggleSelectAllBagiHasil(source) {
  const checkboxes = document.querySelectorAll('.cb-bagihasil-item');
  checkboxes.forEach(cb => cb.checked = source.checked);
  hitungTotalSlipBagiHasil();
}

function hitungTotalSlipBagiHasil() {
  const checkboxes = document.querySelectorAll('.cb-bagihasil-item:checked');
  let total = 0;

  checkboxes.forEach(cb => {
    const index = cb.getAttribute('data-index');
    total += filteredBagiHasilList[index].bagian;
  });

  document.getElementById('total-selected-bagihasil').innerText = `Total: Rp ${total.toLocaleString()}`;
}

function generateSlipBagiHasil() {
  const checkboxes = document.querySelectorAll('.cb-bagihasil-item:checked');
  if (checkboxes.length === 0) {
    alert("Pilih setidaknya satu item untuk dicetak.");
    return;
  }

  let grandTotal = 0;
  let slipRows = '';

  checkboxes.forEach(cb => {
    const index = cb.getAttribute('data-index');
    const item = filteredBagiHasilList[index];
    grandTotal += item.bagian;
    slipRows += `
      <tr style="border-bottom: 1px dashed #444;">
        <td style="padding: 5px;">${item.waktu.split('|')[0]}</td>
        <td style="padding: 5px;">${item.kode}</td>
        <td style="padding: 5px; text-align: right;">Rp ${item.profit.toLocaleString()}</td>
        <td style="padding: 5px; text-align: right;">Rp ${item.bagian.toLocaleString()}</td>
      </tr>
    `;
  });

  const modal = document.getElementById('slip-bagihasil-modal');
  const content = document.getElementById('slip-bagihasil-content');
  const logoSrc = document.getElementById('logo-header').src;
  const now = new Date();
  const tglCetak = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;

  let slipHTML = `
    <div class="invoice-print-view">
      <div style="text-align: center; margin-bottom: 10px; border-bottom: 2px solid #555; padding-bottom: 5px;">
        <img src="${logoSrc}" alt="Logo Toko" style="max-width: 80px; max-height: 60px; width: auto; margin-bottom: 5px;">
        <h2 style="margin: 0; text-transform: uppercase; font-size: 20px;">SR PRODUCTION</h2>
        <p style="margin: 0; font-size: 12px;">SLIP BAGI HASIL</p>
      </div>

      <div style="display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 12px;">
        <div>
          <p style="margin: 2px 0;"><strong>Penerima:</strong> ${selectedPartnerName}</p>
        </div>
        <div style="text-align: right;">
          <p style="margin: 2px 0;"><strong>Periode Cetak:</strong> ${tglCetak}</p>
          <p style="margin: 2px 0;"><strong>Jml Order:</strong> ${checkboxes.length}</p>
        </div>
      </div>

      <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px; font-size: 11px;">
        <thead>
          <tr style="border-bottom: 1px solid #555;">
            <th style="text-align: left; padding: 5px;">Tanggal</th>
            <th style="text-align: left; padding: 5px;">Kode Order</th>
            <th style="text-align: right; padding: 5px;">Profit Bersih</th>
            <th style="text-align: right; padding: 5px;">Bagian</th>
          </tr>
        </thead>
        <tbody>
          ${slipRows}
        </tbody>
      </table>

      <h3 style="text-align: right; margin-top: 10px; border-top: 2px solid #555; padding-top: 10px;">Total Terima: Rp ${grandTotal.toLocaleString()}</h3>

      <div style="display: flex; justify-content: space-between; margin-top: 40px; text-align: center; font-size: 12px;">
        <div style="width: 40%;"><p>Penerima</p><br><br><br><p>( ${selectedPartnerName} )</p></div>
        <div style="width: 40%;"><p>SR Production</p><br><br><br><p>( Admin )</p></div>
      </div>
    </div>
    
    <div class="invoice-actions" style="margin-top: 20px; text-align: center;">
       <button onclick="window.print()" style="background: #D4AF37; color: #000; border: none; padding: 10px 30px; border-radius: 5px; cursor: pointer; font-weight: bold;">🖨️ Cetak Slip</button>
    </div>
  `;

  content.innerHTML = slipHTML;
  modal.style.display = 'block';
}

function closeSlipBagiHasilModal() {
  document.getElementById('slip-bagihasil-modal').style.display = 'none';
}

// Fungsi Simpan Transaksi Internal
async function simpanTransaksi(kode, nama, noHp, alamat, items, totalQty, hargaTotal, keterangan, metodePembayaran, cartItems) {
  const transaksiData = {
    kode: kode || '-',
    nama: nama,
    noHp: noHp,
    alamat: alamat,
    items: items, // Hapus replace global agar tidak merusak URL gambar di dalam HTML
    qty: totalQty,
    total: hargaTotal,
    ket: keterangan || '-',
    pembayaran: metodePembayaran,
    waktu: firebase.firestore.FieldValue.serverTimestamp(), // Menggunakan waktu server, lebih akurat
    status: 'Menunggu DP',
    bagiHasilStatus: 'Belum',
    gajiStatus: 'Belum',
    cartItems: (cartItems || []).map(ci => ({
      ...ci,
      nama: normalizeIngredientName(ci.nama),
      tampuk: normalizeIngredientName(ci.tampuk),
      bludru: normalizeIngredientName(ci.bludru)
    }))
  };

  try {
    // Simpan data ke koleksi 'riwayatTransaksi' di Firestore
    const docRef = await db.collection("riwayatTransaksi").add(transaksiData);
    console.log("Transaksi berhasil disimpan ke Firebase dengan ID: ", docRef.id);
    showToast("Transaksi berhasil disimpan ke database online!");

    // Catatan: Fungsi renderTabelOrder() dan updateOrderCodeDropdown() tidak lagi relevan di sini.
    // Data akan dimuat secara real-time dari Firebase pada langkah selanjutnya.
  } catch (error) {
    console.error("Error saat menyimpan transaksi ke Firebase: ", error);
    alert("Gagal menyimpan transaksi ke database online. Cek koneksi internet Anda.");
  }
}

function renderTabelOrder() {
  const tabel = document.getElementById('tabel-pembukuan');
  if (!tabel) return;
  tabel.innerHTML = "";

  // Data riwayatTransaksi sekarang sudah terurut dari yang terbaru oleh Firebase
  riwayatTransaksi.forEach((item, index) => {
    // Tentukan nilai awal untuk input Harga Jual (default ke item.total jika belum di-set)
    const hargaJualVal = item.hargaJual !== undefined ? item.hargaJual : item.total;
    
    // Cek apakah item memiliki struktur data cartItems yang bisa diedit per item
    let hargaJualCell = '';
    if (item.cartItems && item.cartItems.length > 0) {
       // Jika ada data detail, tampilkan tombol untuk edit detail
       hargaJualCell = `
         <div style="display: flex; align-items: center; gap: 5px;">
           <span style="font-weight: bold;">Rp ${hargaJualVal.toLocaleString()}</span>
           <button onclick="showEditHargaModal('${item.id}')" style="background: #444; color: #fff; border: 1px solid #777; padding: 2px 6px; border-radius: 4px; cursor: pointer; font-size: 10px;">✏️ Detail</button>
         </div>
       `;
    } else {
       // Fallback untuk data lama (input manual total)
       hargaJualCell = `<input type="number" class="input-form-table" value="${hargaJualVal}" onchange="updateHargaJual('${item.id}', this.value)" style="width: 100px;">`;
    }

    let row = `<tr>
      <td>${index + 1}</td>
      <td>${item.waktu}</td>
      <td>${item.kode || '-'}</td>
      <td>${item.nama || '-'}</td>
      <td>${item.noHp || '-'}</td>
      <td>${item.alamat || '-'}</td>
      <td>${item.items || ''}</td>
      <td>${item.qty || 0}</td>
      <td>Rp ${item.total.toLocaleString()}</td>
      <td>${hargaJualCell}</td>
      <td>${item.ket || '-'}</td>
      <td style="cursor:pointer; color:${getStatusColor(item.status)}" onclick="gantiStatusOrder('${item.id}')">${item.status || 'Menunggu DP'}</td>
      <td>${item.pembayaran || '-'}</td>
      <td><button onclick="hapusOrder('${item.id}')" style="background: #b30000; color: #fff; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-size: 12px;">Hapus</button></td>
    </tr>`;
    tabel.innerHTML += row;
  });
}

function renderDashboardSummary() {
  const omzetEl = document.getElementById('dashboard-omzet-hari-ini');
  const orderListEl = document.getElementById('dashboard-order-terakhir');

  if (!omzetEl || !orderListEl) return;

  // 1. Hitung Omzet Hari Ini
  const today = new Date().toLocaleDateString('id-ID');
  let omzetHariIni = 0;

  riwayatTransaksi.forEach(order => {
    // Firebase waktu adalah string, kita perlu cara untuk membandingkannya.
    // Asumsi format waktu: "Senin, 28/10/2024 | 14:30"
    if (order.waktu && order.waktu.includes(today.split(' ')[0])) { // Cek tanggalnya saja
      const finalPrice = order.hargaJual !== undefined ? order.hargaJual : order.total;
      omzetHariIni += finalPrice;
    }
  });

  omzetEl.innerText = `Rp ${omzetHariIni.toLocaleString()}`;

  // 2. Tampilkan 3 Order Terakhir
  orderListEl.innerHTML = '';
  const lastThreeOrders = riwayatTransaksi.slice(0, 3);

  if (lastThreeOrders.length > 0) {
    lastThreeOrders.forEach(order => {
      const li = document.createElement('li');
      li.style.marginBottom = '8px';
      li.innerHTML = `<b>${order.nama}</b> - <span style="color: ${getStatusColor(order.status)};">${order.status}</span>`;
      orderListEl.appendChild(li);
    });
  } else {
    orderListEl.innerHTML = '<li>Belum ada order.</li>';
  }
}

// --- FITUR EDIT HARGA PER ITEM ---
let currentEditDocId = null;
let currentEditItems = [];

function showEditHargaModal(docId) {
  const order = riwayatTransaksi.find(t => t.id === docId);
  if (!order || !order.cartItems) {
    alert("Data detail item tidak ditemukan.");
    return;
  }

  currentEditDocId = docId;
  // Clone array agar tidak mengubah data asli sebelum disimpan
  currentEditItems = JSON.parse(JSON.stringify(order.cartItems));
  
  const modal = document.getElementById('edit-harga-modal');
  const container = document.getElementById('edit-harga-content');
  container.innerHTML = '';

  let html = `<table style="width: 100%; border-collapse: collapse; font-size: 13px;">
    <thead>
      <tr style="border-bottom: 1px solid #555; color: var(--color-primary);">
        <th style="padding: 8px; text-align: left;">Item</th>
        <th style="padding: 8px; text-align: center;">Qty</th>
        <th style="padding: 8px; text-align: right;">Harga Dasar</th>
        <th style="padding: 8px; text-align: right;">Harga Jual (Satuan)</th>
        <th style="padding: 8px; text-align: right;">Subtotal</th>
      </tr>
    </thead>
    <tbody>`;

  currentEditItems.forEach((item, index) => {
    const currentPrice = item.customPrice !== undefined ? item.customPrice : item.harga;
    const subtotal = currentPrice * item.qty;

    html += `
      <tr style="border-bottom: 1px solid #333;">
        <td style="padding: 8px;">${item.nama}<br><small style="color: #888;">No.${item.size}, T:${item.height}cm</small></td>
        <td style="padding: 8px; text-align: center;">${item.qty}</td>
        <td style="padding: 8px; text-align: right; color: #888;">Rp ${item.harga.toLocaleString()}</td>
        <td style="padding: 8px; text-align: right;">
          <input type="number" id="input-edit-harga-${index}" value="${currentPrice}" 
             style="width: 90px; padding: 5px; background: #333; color: #fff; border: 1px solid #555; border-radius: 4px; text-align: right;">
        </td>
        <td style="padding: 8px; text-align: right; font-weight: bold;">Rp ${subtotal.toLocaleString()}</td>
      </tr>
    `;
  });
  html += `</tbody></table>`;
  
  container.innerHTML = html;
  modal.style.display = 'block';
}

async function simpanHargaDetail() {
  if (!currentEditDocId) return;

  let newTotal = 0;
  
  // Update harga di array temporary
  currentEditItems.forEach((item, index) => {
    const input = document.getElementById(`input-edit-harga-${index}`);
    const newPrice = parseInt(input.value) || 0;
    
    item.customPrice = newPrice;
    // Kita tidak mengubah field 'harga' asli agar history harga dasar tetap ada
    // Field 'subtotal' di update untuk kemudahan, tapi invoice akan hitung ulang
    item.subtotal = newPrice * item.qty; 
    
    newTotal += item.subtotal;
  });

  try {
    await db.collection('riwayatTransaksi').doc(currentEditDocId).update({
      cartItems: currentEditItems,
      hargaJual: newTotal // Update total global transaksi agar laporan keuangan sesuai
    });
    
    showToast("Harga detail berhasil diperbarui!");
    closeEditHargaModal();
  } catch (error) {
    console.error("Error update harga detail:", error);
    alert("Gagal menyimpan perubahan harga.");
  }
}

function closeEditHargaModal() {
  document.getElementById('edit-harga-modal').style.display = 'none';
}

async function updateHargaJual(docId, newVal) {
  const val = parseInt(newVal);
  if (isNaN(val) || val < 0) {
    alert("Masukkan harga jual yang valid.");
    return;
  }
  try {
    await db.collection('riwayatTransaksi').doc(docId).update({ hargaJual: val });
    showToast("Harga jual berhasil diperbarui.");
  } catch (error) {
    console.error("Error updating harga jual:", error);
    alert("Gagal memperbarui harga jual.");
  }
}

function getStatusColor(status) {
  if (status === 'Selesai') return '#28a745'; // Hijau
  if (status === 'Dalam Pengiriman') return '#17a2b8'; // Cyan/Biru Muda
  if (status === 'On Proses') return '#ffc107'; // Kuning
  if (status === 'Dalam Antrian') return '#fd7e14'; // Oranye
  return '#dc3545'; // Merah (Menunggu DP)
}

/**
 * Extracts product type from a product name string.
 * @param {string} productName The name of the product.
 * @returns {string|null} The type ('standard', 'premium', etc.) or null.
 */
function getProductTypeFromName(productName) {
    if (!productName) return null;
    const lowerName = productName.toLowerCase();
    if (lowerName.includes('standard')) return 'standard';
    if (lowerName.includes('premium')) return 'premium';
    if (lowerName.includes('exclusive') || lowerName.includes('exclusif')) return 'exclusive';
    if (lowerName.includes('custom')) return 'custom';
    return null;
}

/**
 * Parses the HTML 'items' string from a transaction to get an array of items.
 * This is a fallback for old transaction data.
 * @param {string} itemsString The HTML string of items.
 * @returns {Array<{nama: string, qty: number}>} An array of item objects.
 */
function parseItemsString(itemsString) {
    if (!itemsString) return [];
    const items = [];
    const itemLines = itemsString.split(/<br\s*\/?>/i);
    const nameRegex = /<b>(.*?)<\/b>/;
    const qtyRegex = /,\s*(\d+)\s*pcs\)/i;

    itemLines.forEach(line => {
        const nameMatch = line.match(nameRegex);
        const qtyMatch = line.match(qtyRegex);

        if (nameMatch && nameMatch[1] && qtyMatch && qtyMatch[1]) {
            const qty = parseInt(qtyMatch[1], 10);
            if (!isNaN(qty)) {
                items.push({
                    nama: nameMatch[1].trim(),
                    qty: qty
                });
            }
        }
    });
    return items;
}

function renderLaporanKeuangan() {
  // 1. Hitung Omzet Kotor (Total Pendapatan)
  // Gunakan hargaJual jika ada, jika tidak gunakan total (harga dasar)
  const omzetKotor = riwayatTransaksi.reduce((sum, item) => {
    const finalPrice = item.hargaJual !== undefined ? item.hargaJual : item.total;
    return sum + finalPrice;
  }, 0);

  // 2. Hitung Total Pengeluaran (berdasarkan Modal Produksi / COGS)
  let totalModalProduksi = 0;
  const bahanCostsMap = getBahanReferenceCosts();

  riwayatTransaksi.forEach(transaksi => {
    // Prioritaskan data terstruktur `cartItems` jika ada, jika tidak, parse dari string `items` (untuk data lama)
    let itemsToCost = (transaksi.cartItems && Array.isArray(transaksi.cartItems) && transaksi.cartItems.length > 0) ? transaksi.cartItems : parseItemsString(transaksi.items);

    itemsToCost.forEach(item => {
        const type = getProductTypeFromName(item.nama);
        if (type) {
            // `calculateProductionCost` sudah termasuk biaya bahan dan gaji per pcs
            const modalPerPcs = calculateProductionCost(type, false, item, bahanCostsMap);
            totalModalProduksi += modalPerPcs * item.qty;
        }
    });
  });
  const totalPengeluaran = totalModalProduksi;

  // 3. Hitung Omzet Bersih
  const omzetBersih = omzetKotor - totalPengeluaran;

  // 4. Hitung Bagi Hasil (jika omzet bersih positif)
  const containerBagiHasil = document.getElementById('laporan-bagi-hasil-container');
  if (containerBagiHasil) containerBagiHasil.innerHTML = '';
  let dataBagiHasilUntukGrafik = [];

  // 5. Update UI
  const formatToRupiah = (number) => 'Rp ' + number.toLocaleString('id-ID');

  profitShare.forEach(penerima => {
      const bagian = omzetBersih > 0 ? omzetBersih * (penerima.persen / 100) : 0;
      dataBagiHasilUntukGrafik.push({nama: penerima.nama, persen: penerima.persen, bagian: bagian});
  
      if (containerBagiHasil) {
          const div1 = document.createElement('div');
          div1.style.fontWeight = 'bold';
          div1.textContent = `${penerima.nama} (${penerima.persen}%)`;
  
          const div2 = document.createElement('div');
          div2.style.textAlign = 'right';
          div2.style.color = '#fff';
          div2.style.fontWeight = 'bold';
          div2.textContent = formatToRupiah(bagian);
  
          containerBagiHasil.appendChild(div1);
          containerBagiHasil.appendChild(div2);
      }
  });

  const elOmzetKotor = document.getElementById('laporan-omzet-kotor');
  if (elOmzetKotor) elOmzetKotor.innerText = formatToRupiah(omzetKotor);

  const elTotalPengeluaran = document.getElementById('laporan-total-pengeluaran');
  if (elTotalPengeluaran) elTotalPengeluaran.innerText = formatToRupiah(totalPengeluaran);

  const elOmzetBersih = document.getElementById('laporan-omzet-bersih');
  if (elOmzetBersih) elOmzetBersih.innerText = formatToRupiah(omzetBersih);

  const elModalTerhutang = document.getElementById('laporan-modal-terhutang');
  const elDeskripsiModal = document.getElementById('laporan-deskripsi-modal');
  if (elModalTerhutang) {
    if (modalTerhutang < 0) {
      elModalTerhutang.innerText = "Surplus " + formatToRupiah(Math.abs(modalTerhutang));
      elModalTerhutang.style.color = "#28a745"; // Warna Hijau untuk Surplus
      if (elDeskripsiModal) elDeskripsiModal.innerText = "Keuntungan yang sudah melebihi modal.";
    } else {
      elModalTerhutang.innerText = formatToRupiah(modalTerhutang);
      elModalTerhutang.style.color = "#ffc107"; // Warna Kuning/Gold untuk Hutang
      if (elDeskripsiModal) elDeskripsiModal.innerText = "Modal yang belum kembali.";
    }
  }

  // 6. Render Grafik
  // renderGrafikBagiHasil(dataBagiHasilUntukGrafik); // Grafik dihapus sesuai permintaan
}

function renderTabelManajemenBagiHasil() {
  const tabel = document.getElementById('tabel-bagihasil-management');
  if (!tabel) return;
  tabel.innerHTML = "";

  // Tampilkan dari yang terbaru
  riwayatTransaksi.forEach(item => {
    const bahanCostsMap = getBahanReferenceCosts();
    const statusBagiHasilColor = item.bagiHasilStatus === 'Sudah' ? '#28a745' : '#ffc107';
    const statusGajiColor = (item.gajiStatus === 'Sudah') ? '#28a745' : '#ffc107';
    const gajiStatusText = item.gajiStatus || 'Belum';
    
    // Tentukan nilai awal untuk input Harga Jual (default ke item.total jika belum di-set)
    const hargaJualVal = item.hargaJual !== undefined ? item.hargaJual : item.total;
    
    // Cek apakah item memiliki struktur data cartItems yang bisa diedit per item
    let hargaJualCell = '';
    if (item.cartItems && item.cartItems.length > 0) {
       // Jika ada data detail, tampilkan tombol untuk edit detail
       hargaJualCell = `
         <div style="display: flex; align-items: center; gap: 5px;">
           <span style="font-weight: bold;">Rp ${hargaJualVal.toLocaleString()}</span>
           <button onclick="showEditHargaModal('${item.id}')" style="background: #444; color: #fff; border: 1px solid #777; padding: 2px 6px; border-radius: 4px; cursor: pointer; font-size: 10px;">✏️ Detail</button>
         </div>
       `;
    } else {
       // Fallback untuk data lama (input manual total)
       hargaJualCell = `<input type="number" class="input-form-table" value="${hargaJualVal}" onchange="updateHargaJual('${item.id}', this.value)" style="width: 100px;">`;
    }

    let row = `<tr>
      <td onclick="showDetailOrder('${item.id}')" style="cursor: pointer; text-decoration: underline; color: var(--color-primary);">${item.kode || '-'}</td>
      <td>${item.nama || '-'}</td>
      <td>${hargaJualCell}</td>
      <td onclick="gantiStatusOrder('${item.id}')" style="cursor:pointer; color:${getStatusColor(item.status)}">${item.status || 'Menunggu DP'}</td>
      <td onclick="toggleGajiStatus('${item.id}')" style="cursor:pointer; font-weight:bold; color:${statusGajiColor}">${gajiStatusText}</td>
      <td onclick="toggleBagiHasilStatus('${item.id}')" style="cursor:pointer; font-weight:bold; color:${statusBagiHasilColor}">${item.bagiHasilStatus}</td>
      <td><button onclick="showDetailBagiHasil('${item.id}')" style="padding: 5px 10px; font-size: 12px; width: auto; border-radius: 5px;">Lihat Detail</button></td>
      <td><button onclick="generateInvoiceFromOrder('${item.id}')" style="padding: 5px 10px; font-size: 12px; width: auto; border-radius: 5px;">Buat Invoice</button></td>
      <td><button onclick="hapusOrder('${item.id}')" style="background: #b30000; color: #fff; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-size: 12px;">Hapus Order</button></td>
    </tr>`;
    tabel.innerHTML += row;
  });
}

async function toggleGajiStatus(docId) {
  const docRef = db.collection('riwayatTransaksi').doc(docId);
  const doc = await docRef.get();

  if (!doc.exists) {
    console.error("Dokumen tidak ditemukan!");
    return;
  }
  
  const item = doc.data();
  const currentStatus = item.gajiStatus || 'Belum';
  const newStatus = currentStatus === 'Sudah' ? 'Belum' : 'Sudah';

  if (newStatus === 'Sudah' && !confirm(`Tandai status gaji untuk order ${item.kode} (${item.nama}) sebagai 'Sudah'?`)) {
    return;
  }

  try {
    await docRef.update({ gajiStatus: newStatus });
    showToast(`Status gaji diubah menjadi ${newStatus}`);
  } catch (error) {
    console.error("Error mengubah status gaji: ", error);
    alert("Gagal mengubah status gaji: " + error);
  }
}

async function toggleBagiHasilStatus(docId) {
  const docRef = db.collection('riwayatTransaksi').doc(docId);
  const doc = await docRef.get();

  if (!doc.exists) {
    console.error("Dokumen tidak ditemukan!");
    return;
  }
  
  const item = doc.data();
  const currentStatus = item.bagiHasilStatus || 'Belum';
  const newStatus = currentStatus === 'Sudah' ? 'Belum' : 'Sudah';

  if (newStatus === 'Sudah' && !confirm(`Tandai bagi hasil untuk order ${item.kode} (${item.nama}) sebagai 'Sudah'?`)) {
    return;
  }

  // --- START: Logika Pengurangan Modal Terhutang ---
  let modalChangeAmount = 0;
  // 1. Cari penerima bagi hasil 'modal' di pengaturan.
  const modalRecipient = profitShare.find(p => p.nama.toLowerCase().includes('modal'));

  if (modalRecipient) {
    // 2. Hitung omzet bersih khusus untuk order ini.
    const order = riwayatTransaksi.find(t => t.id === docId);
    if (order) {
      // Gunakan hargaJual jika ada
      const omzetKotorOrder = order.hargaJual !== undefined ? order.hargaJual : order.total;
      let modalProduksiOrder = 0;
      
      // Gunakan data `cartItems` jika ada, jika tidak, parse dari string `items` (untuk data lama)
      let itemsToCost = (order.cartItems && Array.isArray(order.cartItems) && order.cartItems.length > 0) 
                        ? order.cartItems 
                        : parseItemsString(order.items);

      itemsToCost.forEach(cartItem => {
          const type = getProductTypeFromName(cartItem.nama);
          if (type) {
              const modalPerPcs = calculateProductionCost(type, false, cartItem);
              modalProduksiOrder += modalPerPcs * cartItem.qty;
          }
      });

      const omzetBersihOrder = omzetKotorOrder - modalProduksiOrder;

      // 3. Hitung jumlah yang akan dipotong/dikembalikan dari modal terhutang.
      if (omzetBersihOrder > 0) {
        const potentialChange = omzetBersihOrder * (modalRecipient.persen / 100);
        if (newStatus === 'Sudah') {
          // Sesuai logika: Menandai 'Sudah' berarti membayar hutang.
          // Maka, Modal Terhutang harus BERKURANG.
          modalChangeAmount = -potentialChange;
        } else { // newStatus adalah 'Belum'
          // Sesuai logika: Membatalkan pembayaran berarti hutang kembali.
          // Maka, Modal Terhutang harus BERTAMBAH kembali.
          modalChangeAmount = potentialChange;
        }
      }
    }
  }
  // --- END: Logika Pengurangan Modal Terhutang ---

  try {
    // Jika tidak ada perubahan pada modal, lakukan update sederhana dan keluar.
    if (modalChangeAmount === 0) {
      showToast(`Status bagi hasil diubah menjadi ${newStatus}`);
      await docRef.update({ bagiHasilStatus: newStatus });
      return; // Keluar dari fungsi
    }

    // Gunakan transaksi untuk membaca dan menulis secara atomik,
    // ini penting untuk mencegah nilai modal menjadi negatif.
    const actualChange = await db.runTransaction(async (transaction) => {
      const settingsRef = db.collection('settings').doc('main');
      const settingsDoc = await transaction.get(settingsRef);

      if (!settingsDoc.exists) {
        throw "Dokumen pengaturan ('settings/main') tidak ditemukan!";
      }

      const currentModalValue = settingsDoc.data().modalTerhutang || 0;
      let finalChange = modalChangeAmount;

      // Logika pembatas negatif dihapus agar bisa surplus (minus)
      
      const newModalValue = currentModalValue + finalChange;

      // Lakukan update di dalam transaksi
      transaction.update(settingsRef, { modalTerhutang: newModalValue });
      transaction.update(docRef, { bagiHasilStatus: newStatus });

      // Kembalikan nilai perubahan aktual untuk digunakan di toast.
      return finalChange;
    });

    // Tampilkan notifikasi setelah transaksi berhasil.
    if (actualChange < 0) { showToast(`Status diubah & Modal Terhutang dikurangi Rp ${(-actualChange).toLocaleString()}`); } 
    else { showToast(`Status diubah & Modal Terhutang dikembalikan Rp ${actualChange.toLocaleString()}`); }
  } catch (error) {
    console.error("Error dalam transaksi bagi hasil: ", error);
    alert("Gagal mengubah status bagi hasil: " + error);
  }
}

async function gantiStatusOrder(docId) {
  const docRef = db.collection('riwayatTransaksi').doc(docId);
  const doc = await docRef.get();

  if (!doc.exists) {
    console.error("Dokumen tidak ditemukan!");
    return;
  }

  const currentStatus = doc.data().status || 'Menunggu DP';
  const statuses = ['Menunggu DP', 'Dalam Antrian', 'On Proses', 'Dalam Pengiriman', 'Selesai'];
  const nextIndex = (statuses.indexOf(currentStatus) + 1) % statuses.length;
  const newStatus = statuses[nextIndex];
  
  if (!confirm(`Apakah Anda yakin ingin mengubah status dari "${currentStatus}" menjadi "${newStatus}"?`)) {
    return;
  }

  try {
    await docRef.update({ status: newStatus });
    showToast(`Status order diubah menjadi ${newStatus}`);
    // Listener onSnapshot akan me-render ulang tabel secara otomatis.
  } catch (error) {
    console.error("Error mengubah status: ", error);
    alert("Gagal mengubah status order.");
  }
}

async function potongStokDariKeranjang() {
    let bahanDibutuhkan = {}; // { 'Nama Bahan': totalQty, ... }
    
    cart.forEach(item => {
        const namaProduk = item.nama;
        const qtyProduk = item.qty;

        let resepProduk = [];
        const lowerNamaProduk = namaProduk.toLowerCase();

        if (lowerNamaProduk.includes('custom')) {
            resepProduk = [...resepBahan.dasar, ...resepBahan.custom];

            if (item.bludru) {
                resepProduk.push({ nama: item.bludru, qty: 1 });
            }
            if (item.tampuk) {
                if (item.tampuk === 'Tampuk Full AC') {
                    resepProduk.push({ nama: 'Jaring-Jaring AC', qty: 3 });
                } else {
                    resepProduk.push({ nama: item.tampuk, qty: 1 });
                }
            }
        } else if (lowerNamaProduk.includes('exclusive') || lowerNamaProduk.includes('exclusif')) {
            resepProduk = [...resepBahan.dasar, ...resepBahan.exclusive];
        } else if (lowerNamaProduk.includes('premium')) {
            resepProduk = [...resepBahan.dasar, ...resepBahan.premium];
        } else if (lowerNamaProduk.includes('standard')) {
            resepProduk = [...resepBahan.dasar, ...resepBahan.standard];
        }

        resepProduk.forEach(bahan => {
            const totalBahanDibutuhkan = bahan.qty * qtyProduk;
            bahanDibutuhkan[bahan.nama] = (bahanDibutuhkan[bahan.nama] || 0) + totalBahanDibutuhkan;
        });
    });

    // Cek apakah semua bahan dari resep ada di database
    let errorMessages = [];
    for (const namaBahan in bahanDibutuhkan) {
        const bahanDiDb = databaseBahan.find(b => normalizeIngredientName(b.nama).toLowerCase() === normalizeIngredientName(namaBahan).toLowerCase());

        if (!bahanDiDb) {
            errorMessages.push(`Bahan "${namaBahan}" dari resep tidak ditemukan di Database Bahan. Proses dibatalkan.`);
        }
    }

    if (errorMessages.length > 0) {
        alert("Gagal memproses pesanan:\n" + errorMessages.join("\n"));
        return false;
    }

    // Potong stok di Firestore
    const batch = db.batch(); // Gunakan batch untuk update multiple dokumen
    let updatePromises = [];

    for (const namaBahan in bahanDibutuhkan) {
        const bahanDiDb = databaseBahan.find(b => normalizeIngredientName(b.nama).toLowerCase() === normalizeIngredientName(namaBahan).toLowerCase());
        const dibutuhkan = bahanDibutuhkan[namaBahan];
        
        if (bahanDiDb && bahanDiDb.id) { // Pastikan bahanDiDb ditemukan dan punya ID Firestore
            const docRef = db.collection('databaseBahan').doc(bahanDiDb.id);
            batch.update(docRef, { stok: firebase.firestore.FieldValue.increment(-dibutuhkan) });
        }
    }

    await batch.commit(); // Kirim semua update sekaligus

    // renderTabelBahan() akan dipanggil otomatis oleh onSnapshot listener
    renderTabelBahan();
    showToast("Stok bahan berhasil dipotong.");
    return true;
}

async function hapusOrder(docId) {
  if(confirm("Anda yakin ingin menghapus riwayat order ini secara permanen dari database?")) {
    try {
      await db.collection('riwayatTransaksi').doc(docId).delete();
      showToast("Order berhasil dihapus.");
      // Listener onSnapshot akan me-render ulang tabel secara otomatis.
    } catch (error) {
      console.error("Error menghapus order: ", error);
      alert("Gagal menghapus order.");
    }
  }
}

function updateOrderCodeDropdown() {
  const select = document.getElementById('input-gaji-kode');
  if (!select) return;

  select.innerHTML = '<option value="" disabled selected>Pilih Kode Pesanan</option>';

  // Tampilkan dari yang terbaru
  [...riwayatTransaksi].reverse().forEach(order => {
    const option = document.createElement('option');
    option.value = order.kode;
    option.text = `${order.kode} - ${order.nama}`;
    select.appendChild(option);
  });
}

// --- FITUR GAJI, BELANJA, BAHAN ---

async function simpanGaji() {
  const nama = document.getElementById('input-gaji-nama').value;
  const kode = document.getElementById('input-gaji-kode').value;
  const jml = parseInt(document.getElementById('input-gaji-jml').value);
  const perPcs = parseInt(document.getElementById('input-gaji-per-pcs').value);

  if (!nama || !kode || isNaN(jml) || isNaN(perPcs)) {
    alert("Mohon lengkapi semua data gaji dengan benar.");
    return;
  }

  const totalNominal = jml * perPcs;

  try {
    await db.collection('riwayatGaji').add({
      nama, kode, jml, total: totalNominal, 
      waktu: firebase.firestore.FieldValue.serverTimestamp()
    });
    showToast("Data gaji berhasil disimpan ke database online.");
  } catch (error) {
    console.error("Error saat menyimpan gaji: ", error);
    alert("Gagal menyimpan data gaji. Cek koneksi internet Anda.");
  }
  
  document.getElementById('input-gaji-nama').value = '';
  document.getElementById('input-gaji-kode').value = '';
  document.getElementById('input-gaji-jml').value = '';
  document.getElementById('input-gaji-per-pcs').value = '';
}

function renderTabelGaji() {
  const tabel = document.getElementById('tabel-gaji');
  if (!tabel) return;
  tabel.innerHTML = "";
  riwayatGaji.forEach((item, index) => {
    const row = `<tr>
      <td>${index + 1}</td>
      <td>${item.waktu}</td>
      <td>${item.nama || '-'}</td>
      <td>${item.kode || '-'}</td>
        <td>${Math.round(item.jml || 0)} pcs</td>
        <td>Rp ${Math.round(item.total).toLocaleString()}</td>
      <td><button onclick="hapusGaji('${item.id}')" style="background: #b30000; color: #fff; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-size: 12px;">Hapus</button></td>
    </tr>`;
    tabel.innerHTML += row;
  });
}

async function hapusGaji(docId) {
  if(confirm("Anda yakin ingin menghapus data gaji ini dari database?")) {
    try {
      await db.collection('riwayatGaji').doc(docId).delete();
      showToast("Data gaji berhasil dihapus.");
      // Tabel akan di-render ulang oleh onSnapshot
    } catch (error) {
      console.error("Error menghapus gaji: ", error);
      alert("Gagal menghapus data gaji.");
    }
  }
}

function updateBelanjaBahanDropdown() {
  const select = document.getElementById('input-belanja-nama');
  if (!select) return;

  select.innerHTML = '<option value="" disabled selected>Pilih Bahan yang Dibeli</option>';
  databaseBahan.forEach(bahan => {
    const option = document.createElement('option');
    option.value = bahan.nama;
    option.text = bahan.nama;
    select.appendChild(option);
  });
}

async function updateSatuanBelanja() {
  const namaBahan = document.getElementById('input-belanja-nama').value;
  const satuanDisplay = document.getElementById('input-belanja-satuan-display');
  const konversiContainer = document.getElementById('konversi-belanja-container');
  const konversiInput = document.getElementById('input-belanja-konversi');

  if (!namaBahan || !satuanDisplay || !konversiContainer) return;

  const bahanDiDb = databaseBahan.find(b => normalizeIngredientName(b.nama).toLowerCase() === normalizeIngredientName(namaBahan).toLowerCase());
  const satuanBeli = satuanBelanjaGlobal[namaBahan] || (bahanDiDb ? bahanDiDb.satuan : 'pcs');
  const satuanDb = bahanDiDb ? bahanDiDb.satuan : 'pcs';

  satuanDisplay.value = satuanBeli;
  konversiInput.value = ''; // Reset konversi input

  if (satuanBeli.toLowerCase() !== satuanDb.toLowerCase()) {
    konversiContainer.style.display = 'block';
    document.getElementById('label-satuan-konversi').innerText = satuanBeli;
    document.getElementById('label-satuan-db').innerText = satuanDb;
    
    const defaultKonversi = konversiBelanjaGlobal[namaBahan];
    if (defaultKonversi) {
      konversiInput.value = defaultKonversi;
    } else {
      konversiInput.placeholder = `Jumlah ${satuanDb} per 1 ${satuanBeli}`;
    }
  } else {
    konversiContainer.style.display = 'none';
  }
}

async function simpanBelanja() {
  const namaBahan = document.getElementById('input-belanja-nama').value;
  const jumlahBeli = parseFloat(document.getElementById('input-belanja-jumlah').value);
  const nominal = parseInt(document.getElementById('input-belanja-nominal').value);
  const konversiContainer = document.getElementById('konversi-belanja-container');
  const konversiInput = document.getElementById('input-belanja-konversi');
  let konversiNilai = parseFloat(konversiInput.value);
  
  if (!namaBahan || isNaN(jumlahBeli) || jumlahBeli <= 0 || isNaN(nominal)) {
    alert("Mohon lengkapi semua data belanja dengan benar (Nama, Jumlah > 0, Nominal).");
    return;
  }
  
  const bahanDiDb = databaseBahan.find(b => normalizeIngredientName(b.nama).toLowerCase() === normalizeIngredientName(namaBahan).toLowerCase());
  if (!bahanDiDb) {
    alert("Error: Bahan tidak ditemukan di database. Silakan tambahkan dulu melalui menu Database Bahan.");
    return;
  }
  
  const satuanBeli = document.getElementById('input-belanja-satuan-display').value;
  
  if (konversiContainer.style.display === 'none') {
    konversiNilai = 1;
  }
  
  if (isNaN(konversiNilai) || konversiNilai <= 0) {
    alert("Mohon isi nilai konversi dengan benar (lebih dari 0).");
    return;
  }
  
  const stokDitambah = jumlahBeli * konversiNilai;
  
  try {
    // 1. Simpan riwayat belanja ke koleksi 'riwayatBelanja'
    await db.collection('riwayatBelanja').add({
      namaBahan, jumlah: jumlahBeli, satuan: satuanBeli, nominal, 
      waktu: firebase.firestore.FieldValue.serverTimestamp(), 
      konversi: konversiNilai
    });

    // 2. Update stok di koleksi 'databaseBahan' secara atomik
    await db.collection('databaseBahan').doc(bahanDiDb.id).update({
      stok: firebase.firestore.FieldValue.increment(stokDitambah)
    });

    showToast(`Stok ${namaBahan} berhasil ditambah ${stokDitambah.toLocaleString()} ${bahanDiDb.satuan}.`);
  } catch (error) {
    console.error("Error saat menyimpan belanja: ", error);
    alert("Gagal menyimpan data belanja. Cek koneksi internet Anda.");
  }
  
  document.getElementById('input-belanja-nama').value = '';
  document.getElementById('input-belanja-jumlah').value = '';
  document.getElementById('input-belanja-nominal').value = '';
  document.getElementById('input-belanja-satuan-display').value = '';
  konversiInput.value = '';
  konversiContainer.style.display = 'none';
}

function renderTabelBelanja() {
  const tabel = document.getElementById('tabel-belanja');
  if (!tabel) return;
  tabel.innerHTML = "";
  riwayatBelanja.forEach((item, index) => {
    const row = `<tr>
      <td>${index + 1}</td>
      <td>${item.namaBahan}</td>
      <td>${item.jumlah}</td>
      <td>${item.satuan}</td>
      <td>Rp ${item.nominal.toLocaleString()}</td>
      <td>${item.waktu}</td>
      <td><button onclick="hapusBelanja('${item.id}')" style="background: #b30000; color: #fff; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-size: 12px;">Hapus</button></td>
    </tr>`;
    tabel.innerHTML += row;
  });
}

async function hapusBelanja(docId) {
  const item = riwayatBelanja.find(b => b.id === docId);
  if (!item) return;

  const konversi = item.konversi || 1;
  const stokDikembalikan = item.jumlah * konversi;
  const bahanDiDb = databaseBahan.find(b => normalizeIngredientName(b.nama).toLowerCase() === normalizeIngredientName(item.namaBahan).toLowerCase());
  const satuanDb = bahanDiDb ? bahanDiDb.satuan : 'unit';

  if (confirm(`Hapus data belanja "${item.namaBahan}"? Ini akan mengurangi stok sebanyak ${stokDikembalikan.toLocaleString()} ${satuanDb}.`)) {
    try {
      const batch = db.batch();

      // 1. Hapus dokumen dari 'riwayatBelanja'
      const belanjaDocRef = db.collection('riwayatBelanja').doc(docId);
      batch.delete(belanjaDocRef);

      // 2. Kembalikan stok di 'databaseBahan'
      if (bahanDiDb && bahanDiDb.id) {
        const bahanDocRef = db.collection('databaseBahan').doc(bahanDiDb.id);
        batch.update(bahanDocRef, { stok: firebase.firestore.FieldValue.increment(-stokDikembalikan) });
      }

      await batch.commit();
      showToast("Data belanja dihapus dan stok dikembalikan.");
    } catch (error) {
      console.error("Error saat menghapus belanja: ", error);
      alert("Gagal menghapus data belanja. Cek koneksi internet Anda.");
    }
  }
}

async function autofillBahanKonversi() {
    const namaBahanInput = document.getElementById('input-bahan-nama');
    const namaBahan = namaBahanInput.value.trim();
    
    const satuanBeliInput = document.getElementById('input-bahan-satuan-beli');
    const konversiInput = document.getElementById('input-bahan-konversi');

    if (!namaBahan || !satuanBeliInput || !konversiInput) return;

    // Cari key yang cocok di konfigurasi global (case-insensitive)
    const matchedKey = Object.keys(satuanBelanjaGlobal).find(key => key.toLowerCase() === namaBahan.toLowerCase());

    if (matchedKey) {
        // Jika cocok, isi otomatis field satuan beli dan konversi
        satuanBeliInput.value = satuanBelanjaGlobal[matchedKey] || '';
        konversiInput.value = konversiBelanjaGlobal[matchedKey] || '';
    }
    // Jika tidak cocok, jangan lakukan apa-apa, biarkan pengguna mengisi manual.
}

async function tambahBahan() {
  const nama = document.getElementById('input-bahan-nama').value.trim();
  const stok = parseInt(document.getElementById('input-bahan-stok').value) || 0;
  const satuan = document.getElementById('input-bahan-satuan').value.trim();

  const hargaBeli = parseInt(document.getElementById('input-bahan-harga-beli').value);
  const satuanBeli = document.getElementById('input-bahan-satuan-beli').value.trim();
  const konversi = parseInt(document.getElementById('input-bahan-konversi').value);

  if (!nama || !satuan) {
    alert("Mohon lengkapi Nama Bahan dan Satuan Stok.");
    return;
  }

  // Normalisasi nama sebelum pengecekan (Hapus spasi ganda & sesuaikan ejaan)
  const displayNama = normalizeIngredientName(nama);
  const namaNormal = displayNama.toLowerCase();

  // Pengecekan Duplikat yang lebih ketat
  const existing = databaseBahan.find(b => {
    return normalizeIngredientName(b.nama).toLowerCase() === namaNormal;
  });

  if (existing) {
    alert(`Bahan dengan nama "${nama}" sudah ada di database.`);
    return;
  }

  if (isNaN(hargaBeli) || isNaN(konversi) || konversi <= 0) {
    alert("Mohon lengkapi Harga Beli dan Jumlah Konversi dengan angka yang valid (konversi > 0).");
    return;
  }

  const hargaAcuan = Math.round(hargaBeli / konversi);

  try {
    await db.collection('databaseBahan').add({
      nama: displayNama, stok, satuan, hargaBeli, satuanBeli, konversi, hargaAcuan
    });
    showToast("Bahan berhasil ditambahkan ke database online.");
  } catch (error) {
    console.error("Error saat menambahkan bahan ke Firebase: ", error);
    alert("Gagal menambahkan bahan. Cek koneksi internet Anda.");
  }
  renderTabelBahan();
  
  document.getElementById('input-bahan-nama').value = '';
  document.getElementById('input-bahan-stok').value = '';
  document.getElementById('input-bahan-satuan').value = '';
  document.getElementById('input-bahan-harga-beli').value = '';
  document.getElementById('input-bahan-satuan-beli').value = '';
  document.getElementById('input-bahan-konversi').value = '';
  alert("Bahan berhasil ditambahkan.");
}

async function renderTabelBahan() {
  const tabel = document.getElementById('tabel-bahan');
  if (!tabel) return;
  tabel.innerHTML = "";
  databaseBahan.forEach((item, index) => {
    const row = `<tr>
      <td>${index + 1}</td>
      <td>${item.nama}</td>
      <td><span onclick="editStokBahan('${item.id}')" style="text-decoration: underline; cursor: pointer;">${item.stok}</span></td>
      <td>${item.satuan}</td>
      <td><input type="number" id="db-harga-${item.id}" class="input-form-table" value="${item.hargaBeli || 0}"></td>
      <td><input type="text" id="db-satuanbeli-${item.id}" class="input-form-table" value="${item.satuanBeli || ''}" placeholder="roll, bal.."></td>
      <td><input type="number" id="db-konversi-${item.id}" class="input-form-table" value="${item.konversi || 1}"></td>
      <td>Rp ${item.hargaAcuan ? Math.round(item.hargaAcuan).toLocaleString('id-ID', { maximumFractionDigits: 0 }) : '0'}</td>
      <td>
        <button onclick="updateBahanFromTable('${item.id}')" style="background: #D4AF37; color: #000; border: none; padding: 5px 8px; border-radius: 4px; cursor: pointer; font-size: 11px; margin-bottom: 3px;">Update</button>
        <button onclick="hapusBahan('${item.id}')" style="background: #b30000; color: #fff; border: none; padding: 5px 8px; border-radius: 4px; cursor: pointer; font-size: 11px;">Hapus</button>
      </td>
    </tr>`;
    tabel.innerHTML += row;
  });
}

async function updateBahanFromTable(docId) {
  const item = databaseBahan.find(b => b.id === docId);
  if (!item) return;

  const newHargaBeli = parseInt(document.getElementById(`db-harga-${docId}`).value);
  const newSatuanBeli = document.getElementById(`db-satuanbeli-${docId}`).value.trim();
  const newKonversi = parseInt(document.getElementById(`db-konversi-${docId}`).value);

  if (isNaN(newHargaBeli) || newHargaBeli < 0 || isNaN(newKonversi) || newKonversi <= 0) {
    alert("Input tidak valid. Harga harus angka positif dan konversi harus angka lebih dari 0.");
    return;
  }

  item.hargaBeli = newHargaBeli;
  item.satuanBeli = newSatuanBeli;
  item.konversi = newKonversi;
  item.hargaAcuan = Math.round(newHargaBeli / newKonversi);

  try {
    await db.collection('databaseBahan').doc(docId).update({
      hargaBeli: newHargaBeli,
      satuanBeli: newSatuanBeli,
      konversi: newKonversi,
      hargaAcuan: item.hargaAcuan // Update hargaAcuan di Firestore
    });
    showToast(`Data bahan "${item.nama}" telah diperbarui.`);
  } catch (error) {
    console.error("Error saat memperbarui bahan di Firebase: ", error);
    alert("Gagal memperbarui bahan. Cek koneksi internet Anda.");
  }
}

/**
 * Memperbarui semua data bahan yang ada di tabel sekaligus.
 * Berguna jika banyak perubahan harga/konversi dilakukan secara massal.
 */
async function updateSemuaBahan() {
  if (!confirm("Apakah Anda yakin ingin memperbarui SEMUA data bahan berdasarkan input di tabel?")) return;

  const batch = db.batch();
  let count = 0;

  databaseBahan.forEach(item => {
    const elHarga = document.getElementById(`db-harga-${item.id}`);
    const elSatuanBeli = document.getElementById(`db-satuanbeli-${item.id}`);
    const elKonversi = document.getElementById(`db-konversi-${item.id}`);

    if (elHarga && elSatuanBeli && elKonversi) {
      const newHargaBeli = parseInt(elHarga.value);
      const newSatuanBeli = elSatuanBeli.value.trim();
      const newKonversi = parseInt(elKonversi.value);

      // Hanya update jika input valid (harga >= 0 dan konversi > 0)
      if (!isNaN(newHargaBeli) && newHargaBeli >= 0 && !isNaN(newKonversi) && newKonversi > 0) {
        const newHargaAcuan = Math.round(newHargaBeli / newKonversi);
        
        const docRef = db.collection('databaseBahan').doc(item.id);
        batch.update(docRef, {
          hargaBeli: newHargaBeli,
          satuanBeli: newSatuanBeli,
          konversi: newKonversi,
          hargaAcuan: newHargaAcuan
        });
        count++;
      }
    }
  });

  if (count === 0) return;

  try {
    await batch.commit();
    showToast(`✅ Berhasil memperbarui ${count} data bahan sekaligus.`);
  } catch (error) {
    console.error("Error update semua bahan:", error);
    alert("Gagal memperbarui data: " + error.message);
  }
}

async function editStokBahan(docId) {
  const item = databaseBahan.find(b => b.id === docId);
  const newStok = prompt(`Masukkan stok baru untuk ${item.nama}:`, item.stok);
  if (newStok !== null) {
    const parsedStok = parseInt(newStok);
    if (!isNaN(parsedStok)) {
      try {
        await db.collection('databaseBahan').doc(docId).update({ stok: parsedStok });
        showToast(`Stok ${item.nama} berhasil diubah.`);
      } catch (error) {
        console.error("Error saat mengubah stok bahan di Firebase: ", error);
        alert("Gagal mengubah stok bahan. Cek koneksi internet Anda.");
      }
    } else { alert("Stok harus berupa angka."); }
  }
}

async function hapusBahan(docId) {
  if(confirm("Anda yakin ingin menghapus bahan ini secara permanen dari database?")) {
    try {
      await db.collection('databaseBahan').doc(docId).delete();
      showToast("Bahan berhasil dihapus.");
    } catch (error) {
      console.error("Error menghapus bahan: ", error);
      alert("Gagal menghapus bahan.");
    }
  }
}

// --- NAVIGASI PEMBUKUAN ---
function bukaSubPembukuan(sub) {
  document.getElementById('sub-pembukuan-order').style.display = 'none';
  document.getElementById('sub-pembukuan-gaji').style.display = 'none';
  document.getElementById('sub-pembukuan-belanja').style.display = 'none';
  document.getElementById('sub-pembukuan-bahan').style.display = 'none';
  document.getElementById('sub-pembukuan-' + sub).style.display = 'block';
  
  if (sub === 'gaji') {
    updateOrderCodeDropdown();
  }
  if (sub === 'belanja') {
    updateBelanjaBahanDropdown();
  }
}

// --- FITUR PENCARIAN TABEL ---
function searchTable(inputId, tableId) {
  const input = document.getElementById(inputId);
  const filter = input.value.toLowerCase();
  const table = document.getElementById(tableId);
  const tr = table.getElementsByTagName("tr");

  for (let i = 0; i < tr.length; i++) {
    const tdArray = tr[i].getElementsByTagName("td");
    let found = false;
    for (let j = 0; j < tdArray.length; j++) {
      if (tdArray[j]) {
        const txtValue = tdArray[j].textContent || tdArray[j].innerText;
        if (txtValue.toLowerCase().indexOf(filter) > -1) {
          found = true;
          break;
        }
      }
    }
    tr[i].style.display = found ? "" : "none";
  }
}

// Fungsi pembantu untuk mengunggah gambar ke ImgBB
async function uploadToImgBB(file) {
    const formData = new FormData();
    // Menggunakan timestamp agar nama file unik dan menghindari nama default "blob.jpg"
    const fileName = `sr_img_${Date.now()}.jpg`;
    formData.append("image", file, fileName);

    try {
        const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
            method: "POST",
            body: formData
        });
        const data = await response.json();
        if (data.success) {
            return data.data.url; // Mengembalikan URL langsung gambar
        } else {
            throw new Error(data.error.message);
        }
    } catch (error) {
        console.error("Upload Error:", error);
        throw error;
    }
}

// Fungsi untuk kompresi gambar sebelum upload agar tidak lemot dan hemat storage
function compressImage(file, maxWidth = 1024, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => resolve(blob), 'image/jpeg', quality);
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
}

// --- FITUR UBAH GAMBAR ---

// Fungsi Terapkan Logo (Apply)
async function terapkanLogo() {
  const input = document.getElementById('input-logo');
  const file = input && input.files[0];
  if (file) {
    if (!file.type.startsWith('image/')) {
      alert('File yang dipilih bukan gambar. Silakan pilih file gambar.');
      return;
    }
    try {
      showToast("Mengunggah Logo...");
      const compressedBlob = await compressImage(file, 800, 0.8);
      const downloadURL = await uploadToImgBB(compressedBlob);

      await db.collection('settings').doc('images').update({
        'imageUrls.logo': downloadURL,
        'imageNames.logo': file.name
      });
      
      showToast("Logo berhasil diperbarui!");
      input.value = '';
    } catch (error) {
      console.error("Error logo: ", error);
      alert("Gagal: " + error.message);
    }
  } else {
    alert("Silakan pilih file logo terlebih dahulu.");
  }
}

// Fungsi Reset Logo
async function resetLogo() {
  if (confirm("Kembalikan logo ke default?")) {
    try {
      // Set URL logo kembali ke path lokal default di Firestore
      await db.collection('settings').doc('images').update({
        'imageUrls.logo': EMPTY_IMAGE_URL,
        'imageNames.logo': ""
      });
      showToast("Logo berhasil direset.");
    } catch (error) {
      console.error("Error resetting logo: ", error);
      alert("Gagal mereset logo.");
    }
  }
}

// Fungsi Terapkan Gambar (Apply)
async function terapkanGambar() {
  const uploadPromises = [];
  const urlsToUpdate = {};
  let fileCount = 0;

    for (let i = 1; i <= 5; i++) {
        const input = document.getElementById(`input-img-${i}`);
        if (input && input.files[0]) {
            const file = input.files[0];
            if (!file.type.startsWith('image/')) {
                alert('File pada slot ' + i + ' bukan gambar.');
                continue;
            }
            fileCount++;
            
            const task = (async (index, f) => {
                const blob = await compressImage(f, 1024, 0.7);
                const url = await uploadToImgBB(blob);
                urlsToUpdate[`imageUrls.gallery.img_${index}`] = url;
                urlsToUpdate[`imageNames.gallery.img_${index}`] = f.name;
            })(i, file);
            uploadPromises.push(task);
        }
    }
  
  if (fileCount === 0) {
    alert("Silakan pilih minimal satu gambar untuk diterapkan.");
    return;
  }
  showToast(`Sedang mengunggah ${fileCount} gambar ke Galeri...`);

  try {
    await Promise.all(uploadPromises);
    if (Object.keys(urlsToUpdate).length > 0) {
      await db.collection('settings').doc('images').update(urlsToUpdate);
      showToast("Galeri berhasil diperbarui!");
      for (let i = 1; i <= 5; i++) { const inp = document.getElementById(`input-img-${i}`); if (inp) inp.value = ''; }
    }
  } catch (error) {
    console.error("Error galeri: ", error);
    alert("Gagal unggah galeri: " + error.message);
  }
}

// Fungsi Reset Gambar ke Awal
async function resetGambar() {
  if(confirm("Kembalikan semua gambar galeri ke default?")) {
    const defaultGalleryUrls = {
      'imageUrls.gallery.img_1': EMPTY_IMAGE_URL,
      'imageNames.gallery.img_1': "",
      'imageUrls.gallery.img_2': EMPTY_IMAGE_URL,
      'imageNames.gallery.img_2': "",
      'imageUrls.gallery.img_3': EMPTY_IMAGE_URL,
      'imageNames.gallery.img_3': "",
      'imageUrls.gallery.img_4': EMPTY_IMAGE_URL,
      'imageNames.gallery.img_4': "",
      'imageUrls.gallery.img_5': EMPTY_IMAGE_URL,
      'imageNames.gallery.img_5': "",
    };
    try {
      await db.collection('settings').doc('images').update(defaultGalleryUrls);
      showToast("Gambar galeri berhasil direset.");
    } catch (error) {
      console.error("Error resetting gallery images: ", error);
      alert("Gagal mereset gambar galeri.");
    }
  }
}

// Fungsi Terapkan Size Guide (Apply)
async function terapkanSizeGuide() {
  const input = document.getElementById('input-size-guide');
  const file = input && input.files[0];
  if (file) {
    if (!file.type.startsWith('image/')) {
      alert('File yang dipilih bukan gambar. Silakan pilih file gambar.');
      return;
    }
    try {
      showToast("Mengunggah panduan...");
      const compressedBlob = await compressImage(file, 1024, 0.8);
      const url = await uploadToImgBB(compressedBlob);

      await db.collection('settings').doc('images').update({
        'imageUrls.sizeGuide': url,
        'imageNames.sizeGuide': file.name
      });
      showToast("Panduan ukuran diperbarui!");
      input.value = '';
    } catch (error) {
      console.error("Error size guide: ", error);
      alert("Gagal: " + error.message);
    }
  } else {
    alert("Silakan pilih file gambar terlebih dahulu.");
  }
}

// Fungsi Reset Size Guide
async function resetSizeGuide() {
  if(confirm("Kembalikan panduan ukuran ke default?")) {
    try {
      await db.collection('settings').doc('images').update({
        'imageUrls.sizeGuide': EMPTY_IMAGE_URL,
        'imageNames.sizeGuide': ""
      });
      showToast("Panduan ukuran berhasil direset.");
    } catch (error) {
      console.error("Error resetting size guide: ", error);
      alert("Gagal mereset panduan ukuran.");
    }
  }
}

// Fungsi Terapkan Gambar Produk (Apply)
async function terapkanGambarProduk() {
  const products = ['standard', 'premium', 'exclusive', 'custom'];
  const uploadPromises = [];
  const urlsToUpdate = {};
  let fileCount = 0;

  products.forEach(type => {
    for (let i = 1; i <= 2; i++) {
      const input = document.getElementById(`input-prod-${type}-${i}`);
      if (input && input.files[0]) {
        const file = input.files[0];
        if (!file.type.startsWith('image/')) {
          alert('Salah satu file yang dipilih bukan gambar. Mohon pilih kembali.');
          return;
        }
        fileCount++;
        
        const task = (async (t, idx, f) => {
            const blob = await compressImage(f, 1000, 0.7);
            const url = await uploadToImgBB(blob);
            urlsToUpdate[`imageUrls.products.${t}_${idx}`] = url;
            urlsToUpdate[`imageNames.products.${t}_${idx}`] = f.name;
        })(type, i, file);
        uploadPromises.push(task);
      }
    }
  });

  if (fileCount === 0) {
    alert("Silakan pilih minimal satu gambar produk untuk diterapkan.");
    return;
  }

  showToast(`Mengunggah ${fileCount} gambar produk...`);

  try {
    await Promise.all(uploadPromises);
    if (Object.keys(urlsToUpdate).length > 0) {
      await db.collection('settings').doc('images').update(urlsToUpdate);
      showToast("Gambar produk diperbarui!");
      products.forEach(type => {
          const i1 = document.getElementById(`input-prod-${type}-1`); if (i1) i1.value = '';
          const i2 = document.getElementById(`input-prod-${type}-2`); if (i2) i2.value = '';
      });
    }
  } catch (error) {
    console.error("Error produk: ", error);
    alert("Gagal unggah produk: " + error.message);
  }
}

// Fungsi Reset Gambar Produk
async function resetGambarProduk() {
  if(confirm("Kembalikan semua gambar produk ke default?")) {
    const defaultProductUrls = {
      'imageUrls.products.standard_1': EMPTY_IMAGE_URL,
      'imageNames.products.standard_1': "",
      'imageUrls.products.standard_2': EMPTY_IMAGE_URL,
      'imageNames.products.standard_2': "",
      'imageUrls.products.premium_1': EMPTY_IMAGE_URL,
      'imageNames.products.premium_1': "",
      'imageUrls.products.premium_2': EMPTY_IMAGE_URL,
      'imageNames.products.premium_2': "",
      'imageUrls.products.exclusive_1': EMPTY_IMAGE_URL,
      'imageNames.products.exclusive_1': "",
      'imageUrls.products.exclusive_2': EMPTY_IMAGE_URL,
      'imageNames.products.exclusive_2': "",
      'imageUrls.products.custom_1': EMPTY_IMAGE_URL,
      'imageNames.products.custom_1': "",
      'imageUrls.products.custom_2': EMPTY_IMAGE_URL,
      'imageNames.products.custom_2': "",
    };
    try {
      await db.collection('settings').doc('main').update(defaultProductUrls);
      showToast("Gambar produk berhasil direset.");
    } catch (error) {
      console.error("Error resetting product images: ", error);
      alert("Gagal mereset gambar produk.");
    }
  }
}

// --- FUNGSI DARURAT: RESET TOTAL DATABASE GAMBAR ---
// Jalankan fungsi ini JIKA database korup/menyimpan path lokal
async function forceResetAllImages() {
    if(!confirm("⚠️ PERINGATAN: Ini akan mereset paksa SEMUA pengaturan gambar di database menjadi link placeholder online. Lanjutkan?")) return;
    
    showToast("Mereset database gambar...");
    
    const cleanData = {
        logo: EMPTY_IMAGE_URL,
        gallery: {
            img_1: EMPTY_IMAGE_URL,
            img_2: EMPTY_IMAGE_URL,
            img_3: EMPTY_IMAGE_URL,
            img_4: EMPTY_IMAGE_URL,
            img_5: EMPTY_IMAGE_URL
        },
        sizeGuide: EMPTY_IMAGE_URL,
        products: {
            standard_1: EMPTY_IMAGE_URL,
            standard_2: EMPTY_IMAGE_URL,
            premium_1: EMPTY_IMAGE_URL,
            premium_2: EMPTY_IMAGE_URL,
            exclusive_1: EMPTY_IMAGE_URL,
            exclusive_2: EMPTY_IMAGE_URL,
            custom_1: EMPTY_IMAGE_URL,
            custom_2: EMPTY_IMAGE_URL
        }
    };

    await db.collection('settings').doc('images').update({ imageUrls: cleanData });
    showToast("✅ Database gambar berhasil dibersihkan!");
    setTimeout(() => location.reload(), 2000); // Refresh otomatis
}

// --- FITUR UBAH HARGA ---

let heightCosts = {}; // { "10": 5000, "11": 10000 }
let extraCostBordir = 20000; // Default biaya tambahan bordir
let biayaGajiPerPcs = 5000; // Default biaya gaji per pcs

async function terapkanHargaDanDeskripsi() {
  const types = ['standard', 'premium', 'exclusive', 'custom'];
  let newPrices = { ...currentPrices };
  let newCorePrices = { ...currentCorePrices };
  let newDescriptions = { ...currentDescriptions };
  let changed = false;

  types.forEach(type => {
    const priceInput = document.getElementById('input-price-' + type);
    if (priceInput && priceInput.value) {
      newPrices[type] = parseInt(priceInput.value);
      changed = true;
    }
    const corePriceInput = document.getElementById('input-price-coret-' + type);
    if (corePriceInput && corePriceInput.value) {
      newCorePrices[type] = parseInt(corePriceInput.value);
      changed = true;
    }
    const descInput = document.getElementById('input-desc-' + type);
    if (descInput && descInput.value) {
      newDescriptions[type] = descInput.value;
      changed = true;
    }
  });

  if (changed) {
    try {
      await db.collection('settings').doc('main').update({
        prices: newPrices,
        corePrices: newCorePrices,
        descriptions: newDescriptions
      });

      // Kosongkan input setelah berhasil simpan agar placeholder terlihat
      types.forEach(type => {
          const pInput = document.getElementById('input-price-' + type);
          const cInput = document.getElementById('input-price-coret-' + type);
          const dInput = document.getElementById('input-desc-' + type);
          if (pInput) pInput.value = '';
          if (cInput) cInput.value = '';
          if (dInput) dInput.value = '';
      });

      showToast("Harga & deskripsi berhasil disimpan ke Firebase!");
    } catch (error) {
      console.error("Error updating prices/descriptions: ", error);
      alert("Gagal menyimpan perubahan harga & deskripsi.");
    }
  } else {
    alert("Tidak ada perubahan untuk disimpan.");
  }
}

async function resetHargaDanDeskripsi() {
  if (confirm("Kembalikan semua harga dan deskripsi ke default?")) {
    try {
      await db.collection('settings').doc('main').update({
        prices: { ...defaultPrices },
        corePrices: { ...defaultCorePrices },
        descriptions: { ...defaultDescriptions }
      });
      showToast("Harga & deskripsi berhasil direset.");
    } catch (error) {
      console.error("Error resetting prices/descriptions: ", error);
      alert("Gagal mereset harga & deskripsi.");
    }
  }
}

async function terapkanBiayaProduksi() {
  const newCosts = {
    gajiPerPcs: parseInt(document.getElementById('input-cost-gaji').value) || biayaGajiPerPcs,
    heightCosts: heightCosts,
    extraBordir: parseInt(document.getElementById('input-extra-cost-bordir').value) || extraCostBordir
  };

  try {
    await db.collection('settings').doc('main').update({
      costs: newCosts
    });

    document.getElementById('input-cost-gaji').value = '';
    document.getElementById('input-extra-cost-bordir').value = '';

    showToast("Biaya produksi berhasil disimpan ke Firebase!");
  } catch (error) {
    console.error("Error updating costs: ", error);
    alert("Gagal menyimpan biaya produksi.");
  }
}

async function resetBiayaProduksi() {
  if (confirm("Kembalikan semua biaya produksi & tambahan ke default?")) {
    const defaultCosts = {
      gajiPerPcs: 5000,
      heightCosts: {},
      extraBordir: 20000
    };
    try {
      await db.collection('settings').doc('main').update({
        costs: defaultCosts
      });
      document.getElementById('input-cost-gaji').value = '';
      document.getElementById('input-extra-cost-bordir').value = '';
      document.getElementById('input-new-height').value = '';
      document.getElementById('input-new-height-cost').value = '';
      heightCosts = {};
      renderHeightCostsUI();
      showToast("Biaya produksi berhasil direset.");
    } catch (error) {
      console.error("Error resetting costs: ", error);
      alert("Gagal mereset biaya produksi.");
    }
  }
}


function updateSummary(type) {
  const summary = document.getElementById('summary-' + type);
  const priceDisplay = document.getElementById('price-display-' + type);
  if (!summary) return;

  let total = 0;
  let rincian = '';
  let basePrice = currentPrices[type];
  const bahanCosts = getBahanReferenceCosts();

  // Fungsi internal untuk menghitung harga satu item berdasarkan pilihan di UI
  const calculateItemPrice = (h, b, t, bordirYa) => {
    let p = basePrice;
    p += (heightCosts[h.toString()] || 0);
    if (type === 'custom') {
      if (b) {
        const key = normalizeIngredientName(b).toLowerCase();
        p += (bahanCosts[key] || 0);
      }
      if (t) {
        if (t === 'Tampuk Full AC') {
          p += (bahanCosts[normalizeIngredientName('Jaring-Jaring AC').toLowerCase()] || 0) * 3;
        } else {
          p += (bahanCosts[normalizeIngredientName(t).toLowerCase()] || 0);
        }
      }
      if (bordirYa) p += extraCostBordir;
    }
    return Math.round(p);
  };

  // Ambil nilai pilihan saat ini dari UI
  const currentHeight = parseFloat(document.getElementById('height-' + type).value);
  const currentQty = parseInt(document.getElementById('qty-' + type).value) || 1;
  const currentBludru = type === 'custom' ? document.getElementById('bludru-custom').value : null;
  const currentTampuk = type === 'custom' ? document.getElementById('tampuk-custom').value : null;
  const bordirSelect = document.getElementById('bordir-custom');
  const isBordirYa = (type === 'custom' && bordirSelect && bordirSelect.value === 'ya');

  // Hitung harga satuan untuk pilihan saat ini
  const currentPricePerItem = calculateItemPrice(currentHeight, currentBludru, currentTampuk, isBordirYa);

  // Update tampilan harga utama pada kartu produk
  if (priceDisplay) {
    priceDisplay.innerText = "Rp " + Math.round(currentPricePerItem).toLocaleString();
  }

  // Jika daftar sementara tidak kosong, hitung total dari daftar tersebut.
  if (tempOrderList[type].length > 0) {
    tempOrderList[type].forEach(item => {
      total += item.qty * calculateItemPrice(item.height, item.bludru, item.tampuk, isBordirYa);
    });
    rincian = `Total dari ${tempOrderList[type].length} varian ukuran.`;
  } else { 
    // Jika daftar sementara kosong, tampilkan estimasi total untuk pilihan saat ini
    total = Math.round(currentQty * currentPricePerItem);
    rincian = 'Estimasi harga untuk pilihan saat ini.';
  }

  summary.innerText = "Total: Rp " + Math.round(total).toLocaleString();
  summary.title = rincian;
  
  // Trigger animasi pop
  summary.classList.remove('animate-pop');
  void summary.offsetWidth; // Trigger reflow
  summary.classList.add('animate-pop');
}

function updateProductUI() {
  const types = ['standard', 'premium', 'exclusive', 'custom'];
  const names = ['Kopyah Standard', 'Kopyah Premium', 'Kopyah Exclusive', 'Kopyah Custom'];
  
  types.forEach(type => {
    const priceEl = document.getElementById('price-display-' + type);
    if (priceEl) priceEl.innerText = 'Rp ' + currentPrices[type].toLocaleString();

    const corePriceEl = document.getElementById('price-coret-' + type);
    if (corePriceEl) {
      if (currentCorePrices[type] > currentPrices[type]) {
        corePriceEl.innerText = 'Rp ' + currentCorePrices[type].toLocaleString();
        corePriceEl.style.display = 'inline';
      } else {
        corePriceEl.style.display = 'none';
      }
    }
    updateSummary(type);
  });
}

/**
 * Memperbarui teks samar status gambar di menu pengaturan.
 */
function updateImageSettingsStatus(settings) {
    if (!settings || !settings.imageUrls) return;
    const imgData = settings.imageUrls;
    const nameData = settings.imageNames || {};

    const checkAndStyle = (spanId, url, name) => {
        const el = document.getElementById(spanId);
        if (!el) return;
        const isSet = (url && url !== EMPTY_IMAGE_URL);
        el.innerText = isSet ? `(Terpasang: ${name || "File" })` : "(Default)";
        
        // Buat label induk menjadi samar (opacity rendah) jika gambar sudah ada
        const label = el.parentElement;
        if (label && label.tagName === 'LABEL') {
            label.style.opacity = isSet ? "0.5" : "1";
            label.style.color = isSet ? "#888" : "var(--color-primary)";
        }
    };

    checkAndStyle('current-logo-status', imgData.logo, nameData.logo);

    for (let i = 1; i <= 5; i++) {
        checkAndStyle(`current-img-${i}-status`, imgData.gallery ? imgData.gallery[`img_${i}`] : null, nameData.gallery ? nameData.gallery[`img_${i}`] : null);
    }

    checkAndStyle('current-size-guide-status', imgData.sizeGuide, nameData.sizeGuide);

    const products = ['standard', 'premium', 'exclusive', 'custom'];
    products.forEach(type => {
        for (let i = 1; i <= 2; i++) {
            checkAndStyle(`current-prod-${type}-${i}-status`, imgData.products ? imgData.products[`${type}_${i}`] : null, nameData.products ? nameData.products[`${type}_${i}`] : null);
        }
    });
}

/**
 * Memberikan feedback visual saat user memilih file (sebelum Apply).
 */
function setupImageInputListeners() {
    const fileInputs = document.querySelectorAll('input[type="file"]');
    fileInputs.forEach(input => {
        input.addEventListener('change', function() {
            const label = this.parentElement.querySelector('label');
            if (label && this.files.length > 0) {
                // Jika file dipilih, buat label jadi terang kembali untuk menandakan "Pending"
                label.style.opacity = "1";
                label.style.color = "var(--color-primary)";
                const statusSpan = label.querySelector('.text-samar');
                if (statusSpan) statusSpan.innerText = `(${this.files[0].name} - Belum di-apply)`;
            }
        });
    });
}

function updateSettingsPlaceholders() {
    const types = ['standard', 'premium', 'exclusive', 'custom'];
    types.forEach(type => {
        const pInput = document.getElementById('input-price-' + type);
        const cInput = document.getElementById('input-price-coret-' + type);
        const dInput = document.getElementById('input-desc-' + type);
        
        const pSpan = document.getElementById('current-price-' + type);
        const cSpan = document.getElementById('current-price-coret-' + type);
        const dSpan = document.getElementById('current-desc-' + type);
        
        if (pInput) pInput.placeholder = `Rp ${currentPrices[type].toLocaleString()}`;
        if (cInput) cInput.placeholder = `Rp ${currentCorePrices[type].toLocaleString()}`;
        if (dInput) dInput.placeholder = currentDescriptions[type];

        if (pSpan) pSpan.innerText = `(Saat ini: Rp ${currentPrices[type].toLocaleString()})`;
        if (cSpan) cSpan.innerText = `(Saat ini: Rp ${currentCorePrices[type].toLocaleString()})`;
        if (dSpan) dSpan.innerText = `(${currentDescriptions[type]})`;
    });

    const gajiInput = document.getElementById('input-cost-gaji');
    const bordirInput = document.getElementById('input-extra-cost-bordir');
    
    if (gajiInput) gajiInput.placeholder = `Rp ${biayaGajiPerPcs.toLocaleString()}`;
    if (bordirInput) bordirInput.placeholder = `Rp ${extraCostBordir.toLocaleString()}`;
}

function updateHeightDropdowns() {
  const types = ['standard', 'premium', 'exclusive', 'custom'];

  types.forEach(type => {
    const select = document.getElementById('height-' + type);
    if (select) {
      for (let i = 0; i < select.options.length; i++) {
        const opt = select.options[i];
        const val = opt.value;
        const addedCost = heightCosts[val] || 0;
        opt.text = addedCost > 0 ? `${val} cm (+${Math.round(addedCost/1000)}rb)` : `${val} cm`;
      }
    }
  });
}

function updateBordirDropdown() {
  const select = document.getElementById('bordir-custom');
  if (select) {
    const labelCost = (extraCostBordir / 1000) + 'rb';
    for (let i = 0; i < select.options.length; i++) {
      if (select.options[i].value === 'ya') {
        select.options[i].text = `Ya (+${labelCost})`;
      }
    }
  }
}

// --- FITUR UBAH DESKRIPSI ---

function updateDescriptionUI() {
  const types = ['standard', 'premium', 'exclusive', 'custom'];
  types.forEach(type => {
    const desc = currentDescriptions[type];
    const el = document.getElementById('desc-display-' + type);
    if (el) el.innerText = desc;
  });
}

// Load Gambar Tersimpan
function loadCustomImages() {
  // This function is now obsolete as all images are loaded via loadAndSyncSettings
  // This function is now obsolete
}

// --- FITUR UBAH TEKS BERANDA ---

async function terapkanTeksBeranda() {
  const newHomeTexts = {};
  let changed = false;

  for (let i = 1; i <= 5; i++) {
    const titleInput = document.getElementById(`input-title-model-${i}`);
    const descInput = document.getElementById(`input-desc-model-${i}`);
    
    newHomeTexts[`model_${i}`] = {
      title: titleInput.value || currentHomeTexts[`model_${i}`].title,
      desc: descInput.value || currentHomeTexts[`model_${i}`].desc
    };
    
    // Cek perubahan sederhana
    if (titleInput.value || descInput.value) changed = true;
  }

  if (confirm("Simpan perubahan teks beranda?")) {
    try {
      await db.collection('settings').doc('main').update({
        homeTexts: newHomeTexts
      });
      showToast("Teks beranda berhasil disimpan!");
    } catch (error) {
      console.error("Error updating home texts: ", error);
      alert("Gagal menyimpan teks beranda.");
    }
  }
}

async function resetTeksBeranda() {
  if (confirm("Kembalikan teks beranda ke default?")) {
    try {
      await db.collection('settings').doc('main').update({
        homeTexts: defaultHomeTexts
      });
      showToast("Teks beranda direset.");
    } catch (error) {
      console.error("Error resetting home texts: ", error);
      alert("Gagal mereset teks beranda.");
    }
  }
}

function renderTeksBerandaSettingUI() {
  for (let i = 1; i <= 5; i++) {
    const data = currentHomeTexts[`model_${i}`];
    if (data) {
      document.getElementById(`input-title-model-${i}`).value = data.title;
      document.getElementById(`input-desc-model-${i}`).value = data.desc;
    }
  }
}

// --- FITUR FOOTER SETTING ---
async function terapkanFooter() {
  const newFooter = {
    location: document.getElementById('input-footer-location').value || currentFooterTexts.location,
    hours: document.getElementById('input-footer-hours').value || currentFooterTexts.hours,
    waNumber: document.getElementById('input-footer-wa').value || currentFooterTexts.waNumber,
    instaUrl: document.getElementById('input-footer-insta').value || currentFooterTexts.instaUrl,
    fbUrl: document.getElementById('input-footer-fb').value || currentFooterTexts.fbUrl,
    tiktokUrl: document.getElementById('input-footer-tt').value || currentFooterTexts.tiktokUrl,
    copyright: document.getElementById('input-footer-copyright').value || currentFooterTexts.copyright
  };

  try {
    await db.collection('settings').doc('main').update({ footer: newFooter });
    showToast("Footer berhasil disimpan!");
  } catch (error) {
    console.error("Error updating footer: ", error);
    alert("Gagal menyimpan footer.");
  }
}

async function resetFooter() {
  if (confirm("Kembalikan info footer ke default?")) {
    try {
      await db.collection('settings').doc('main').update({ footer: { ...defaultFooterTexts } });
      showToast("Footer direset.");
    } catch (error) {
      console.error("Error resetting footer: ", error);
      alert("Gagal mereset footer.");
    }
  }
}

function renderFooterSettingUI() {
  const data = currentFooterTexts;
  const fields = {
    'location': 'input-footer-location',
    'hours': 'input-footer-hours',
    'waNumber': 'input-footer-wa',
    'instaUrl': 'input-footer-insta',
    'fbUrl': 'input-footer-fb',
    'tiktokUrl': 'input-footer-tt',
    'copyright': 'input-footer-copyright'
  };

  Object.keys(fields).forEach(key => {
    const el = document.getElementById(fields[key]);
    if (el) el.value = data[key];
  });
}

// --- NAVIGASI SETTING ---

function bukaSubSetting(id) {
  document.getElementById('menu-setting-utama').style.display = 'none';
  
  // Sembunyikan semua sub-menu
  const subMenus = ['gambar', 'harga', 'biaya', 'resep', 'bagihasil', 'modal', 'teksberanda', 'footer', 'tema', 'font', 'header', 'welcome', 'keamanan'];
  subMenus.forEach(menu => {
    const el = document.getElementById('menu-setting-' + menu);
    if (el) el.style.display = 'none';
  });

  document.getElementById('menu-setting-' + id).style.display = 'block';

  if (id === 'resep') {
    renderResepUI();
  }
  if (id === 'biaya') {
    renderHeightCostsUI();
  }
  if (id === 'bagihasil') {
    renderBagiHasilSettingUI();
  }
  if (id === 'teksberanda') {
    renderTeksBerandaSettingUI();
  }
  if (id === 'footer') {
    renderFooterSettingUI();
  }
}

function kembaliKeSetting() {
  document.getElementById('menu-setting-utama').style.display = 'block';
  
  const subMenus = ['gambar', 'harga', 'biaya', 'resep', 'bagihasil', 'modal', 'teksberanda', 'footer', 'tema', 'font', 'header', 'welcome', 'keamanan'];
  subMenus.forEach(menu => {
    const el = document.getElementById('menu-setting-' + menu);
    if (el) el.style.display = 'none';
  });
}

// --- FITUR TEMA ---
async function terapkanTema() {
  // Menggunakan dot notation untuk update agar tidak menimpa field lain (seperti fontFamily)
  try {
    await db.collection('settings').doc('main').update({
      'theme.bgBody': document.getElementById('input-bg-body').value,
      'theme.bgSidebar': document.getElementById('input-bg-sidebar').value,
      'theme.bgCard': document.getElementById('input-bg-card').value,
      'theme.colorPrimary': document.getElementById('input-color-primary').value,
      'theme.colorText': document.getElementById('input-color-text').value,
      'theme.colorBorder': document.getElementById('input-color-border').value
    });
    showToast("Tema berhasil disimpan!");
  } catch (error) {
    console.error("Error updating theme: ", error);
    alert("Gagal menyimpan tema.");
  }
}

async function resetTema() {
  if (confirm("Kembalikan tema ke pengaturan default?")) {
    try {
      // Update field tema warna satu per satu, biarkan font apa adanya
      await db.collection('settings').doc('main').update({
        'theme.bgBody': '#222222',
        'theme.bgSidebar': '#2C2C2C',
        'theme.bgCard': '#353535',
        'theme.colorPrimary': '#D4AF37',
        'theme.colorText': '#f0f0f0',
        'theme.colorBorder': '#444444'
      });
      showToast("Tema direset.");
    } catch (error) {
      console.error("Error resetting theme: ", error);
      alert("Gagal mereset tema.");
    }
  }
}

// --- FITUR FONT ---
async function terapkanFont() {
  const font = document.getElementById('input-font-family').value;
  try {
    await db.collection('settings').doc('main').update({
      'theme.fontFamily': font
    });
    showToast("Font berhasil disimpan!");
  } catch (error) {
    console.error("Error updating font: ", error);
    alert("Gagal menyimpan font.");
  }
}

async function resetFont() {
  if (confirm("Kembalikan font ke default?")) {
    try {
      await db.collection('settings').doc('main').update({
        'theme.fontFamily': "'Segoe UI', sans-serif"
      });
      showToast("Font direset.");
    } catch (error) {
      console.error("Error resetting font: ", error);
      alert("Gagal mereset font.");
    }
  }
}

// --- FITUR HEADER TEXT ---
async function terapkanHeaderText() {
  const title = document.getElementById('input-header-title').value;
  const subtitle = document.getElementById('input-header-subtitle').value;

  if (!title && !subtitle) {
      alert("Tidak ada perubahan untuk disimpan.");
      return;
  }

  try {
    // Use dot notation to avoid overwriting other theme settings
    await db.collection('settings').doc('main').update({
      'theme.header.title': title || document.getElementById('header-title').innerText,
      'theme.header.subtitle': subtitle || document.getElementById('header-subtitle').innerText
    });
    showToast("Teks header berhasil disimpan!");
  } catch (error) {
    console.error("Error updating header text: ", error);
    alert("Gagal menyimpan teks header.");
  }
}

async function resetHeaderText() {
  if (confirm("Kembalikan teks header ke default?")) {
    try {
      await db.collection('settings').doc('main').update({ 'theme.header': defaultHeaderTexts });
      showToast("Teks header direset.");
    } catch (error) {
      console.error("Error resetting header text: ", error);
      alert("Gagal mereset teks header.");
    }
  }
}

// --- FITUR WELCOME TEXT ---
async function terapkanWelcomeText() {
  const title = document.getElementById('input-welcome-title').value;
  const subtitle = document.getElementById('input-welcome-subtitle').value;

  if (!title && !subtitle) {
      alert("Tidak ada perubahan untuk disimpan.");
      return;
  }

  try {
    await db.collection('settings').doc('main').update({
      'theme.welcome.title': title || document.getElementById('welcome-title').innerHTML,
      'theme.welcome.subtitle': subtitle || document.getElementById('welcome-subtitle').innerText
    });
    showToast("Teks halaman awal berhasil disimpan!");
  } catch (error) {
    console.error("Error updating welcome text: ", error);
    alert("Gagal menyimpan teks halaman awal.");
  }
}

async function resetWelcomeText() {
  if (confirm("Kembalikan teks halaman awal ke default?")) {
    try {
      await db.collection('settings').doc('main').update({ 'theme.welcome': defaultWelcomeTexts });
      showToast("Teks halaman awal direset.");
    } catch (error) {
      console.error("Error resetting welcome text: ", error);
      alert("Gagal mereset teks halaman awal.");
    }
  }
}

// --- FITUR ZOOM GAMBAR ---
function zoomImage(src) {
  const modal = document.getElementById("image-modal");
  const modalImg = document.getElementById("img-zoom");
  if (!modal || !modalImg) return;

  // Gunakan Proxy untuk menghindari pemblokiran ISP terhadap domain ImgBB
  let targetUrl = src;
  if (src && src.includes("ibb.co")) {
      targetUrl = `https://wsrv.nl/?url=${encodeURIComponent(src)}&default=${encodeURIComponent(EMPTY_IMAGE_URL)}`;
  }

  modal.style.display = "block";
  modalImg.src = targetUrl;
  modalImg.onerror = () => {
      console.warn(`Gagal memuat gambar zoom: ${targetUrl}.`);
      modalImg.src = EMPTY_IMAGE_URL;
  };
}

function closeZoom() {
  document.getElementById("image-modal").style.display = "none";
}

// --- FITUR SIZE GUIDE ---
function showSizeGuide() {
  document.getElementById('size-guide-modal').style.display = "block";
}

function closeSizeGuide() {
  document.getElementById('size-guide-modal').style.display = "none";
}

function showDetailBagiHasil(docId) {
    const order = riwayatTransaksi.find(item => item.id === docId);
    if (!order) return;

    const modal = document.getElementById('detail-bagihasil-modal');
    const titleEl = document.getElementById('detail-bagihasil-title');
    const contentEl = document.getElementById('detail-bagihasil-content');

    if (!modal || !titleEl || !contentEl) return;

    // --- START: Perhitungan Ulang (agar konsisten dengan logika tombol) ---
    const omzetKotorOrder = order.hargaJual !== undefined ? order.hargaJual : order.total;
    let modalProduksiOrder = 0;

    // Gunakan data terstruktur `cartItems` jika ada, jika tidak, parse dari string `items` (untuk data lama)
    let itemsToCost = (order.cartItems && Array.isArray(order.cartItems) && order.cartItems.length > 0) 
                      ? order.cartItems 
                      : parseItemsString(order.items);

    const bahanCostsMap = getBahanReferenceCosts();

    itemsToCost.forEach(cartItem => {
        const type = getProductTypeFromName(cartItem.nama);
        if (type) {
            // `calculateProductionCost` sudah termasuk biaya bahan dan gaji per pcs
            const modalPerPcs = calculateProductionCost(type, false, cartItem, bahanCostsMap);
            modalProduksiOrder += modalPerPcs * cartItem.qty;
        }
    });

    const omzetBersihOrder = omzetKotorOrder - modalProduksiOrder;
    // --- END: Perhitungan Ulang ---

    // --- UI Update ---
    titleEl.innerText = `Detail Bagi Hasil Order: ${order.kode}`;
    contentEl.innerHTML = ''; // Clear previous content

    const formatToRupiah = (number) => 'Rp ' + Math.round(number).toLocaleString('id-ID', { maximumFractionDigits: 0 });

    // Ringkasan Keuangan Order
    let ringkasanHTML = `
        <div class="detail-breakdown">
            <div>Omzet Kotor Order</div>
            <div style="color: #D4AF37;">${formatToRupiah(omzetKotorOrder)}</div>
            <div>Modal Produksi (COGS)</div>
            <div style="color: #dc3545;">- ${formatToRupiah(modalProduksiOrder)}</div>
            <div><b>Omzet Bersih Order</b></div>
            <div style="color: ${omzetBersihOrder > 0 ? '#28a745' : '#dc3545'};"><b>${formatToRupiah(omzetBersihOrder)}</b></div>
        </div>
        <hr style="border-color: #444; margin: 15px 0;">
        <h5 style="margin-top: 0; margin-bottom: 10px;">Rincian Pembagian:</h5>
    `;

    // Rincian Bagi Hasil
    let rincianHTML = '<div class="detail-breakdown">';
    if (omzetBersihOrder > 0) {
        profitShare.forEach(penerima => {
            const bagian = omzetBersihOrder * (penerima.persen / 100);
            rincianHTML += `<div>${penerima.nama} (${penerima.persen}%)</div><div>${formatToRupiah(bagian)}</div>`;
        });
    } else {
        rincianHTML += `<div>Omzet bersih tidak positif, tidak ada bagi hasil.</div><div></div>`;
    }
    rincianHTML += '</div>';

    contentEl.innerHTML = ringkasanHTML + rincianHTML;
    modal.style.display = 'block';
}

function closeDetailBagiHasil() {
    const modal = document.getElementById('detail-bagihasil-modal');
    if (modal) modal.style.display = 'none';
}

function showDetailOrder(docId) {
    const order = riwayatTransaksi.find(item => item.id === docId);
    if (!order) return;

    const modal = document.getElementById('detail-order-modal');
    const titleEl = document.getElementById('detail-order-title');
    const contentEl = document.getElementById('detail-order-content');

    if (!modal || !titleEl || !contentEl) return;

    titleEl.innerText = `Detail Pesanan: ${order.kode}`;
    
    // The 'items' field contains the HTML string of the order details.
    contentEl.innerHTML = order.items || '<p>Detail pesanan tidak tersedia.</p>';

    modal.style.display = 'block';
}

function closeDetailOrderModal() {
    const modal = document.getElementById('detail-order-modal');
    if (modal) modal.style.display = 'none';
}

// --- FITUR BORDIR (CUSTOM) ---
function toggleUploadBordir() {
  const select = document.getElementById('bordir-custom');
  const container = document.getElementById('upload-bordir-container');
  if (select && container) {
    container.style.display = (select.value === 'ya') ? 'block' : 'none';
  }
}

function previewBordirImage(input) {
  const preview = document.getElementById('preview-bordir-img');
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function(e) {
      preview.src = e.target.result;
      preview.style.display = 'block';
    }
    reader.readAsDataURL(input.files[0]);
  } else {
    preview.src = '';
    preview.style.display = 'none';
  }
}

function resetInputBordir() {
  const input = document.getElementById('input-bordir-custom');
  if (input) input.value = '';
  const preview = document.getElementById('preview-bordir-img');
  if (preview) {
    preview.src = '';
    preview.style.display = 'none';
  }
}

// --- FITUR TOGGLE SIDEBAR ---
function toggleSidebar() {
  document.body.classList.toggle('sidebar-hidden');
}

// --- FITUR TOAST NOTIFICATION ---
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.innerText = message;
  toast.className = "toast show";
  setTimeout(function(){ toast.className = toast.className.replace("show", ""); }, 3000);
}

// --- FITUR EXPORT CSV ---
function exportToCSV(filename, headers, data, mapRow) {
  let csvContent = headers.join(",") + "\n";
  
  data.forEach((item, index) => {
    let row = mapRow(item, index);
    let rowString = row.map(field => {
      let stringField = String(field);
      if (stringField.includes(",") || stringField.includes('"') || stringField.includes("\n")) {
        return `"${stringField.replace(/"/g, '""')}"`;
      }
      return stringField;
    }).join(",");
    csvContent += rowString + "\n";
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement("a");
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

function exportOrderCSV() {
  if (riwayatTransaksi.length === 0) { alert("Tidak ada data untuk diekspor."); return; }
  exportToCSV(
    "riwayat_order.csv", 
    ["No", "Waktu", "Kode", "Nama", "No HP", "Alamat", "Pesanan", "Qty", "Harga Dasar", "Harga Jual Akhir", "Keterangan", "Status", "Pembayaran"], 
    riwayatTransaksi, 
    (item, i) => {
      const finalPrice = item.hargaJual !== undefined ? item.hargaJual : item.total;
      return [i + 1, item.waktu, item.kode, item.nama, item.noHp, item.alamat, (item.items || "").replace(/<br>/g, " | ").replace(/<[^>]+>/g, ""), item.qty, item.total, finalPrice, item.ket, item.status, item.pembayaran];
    }
  );
}

function exportGajiCSV() {
  if (riwayatGaji.length === 0) { alert("Tidak ada data untuk diekspor."); return; }
  exportToCSV("data_gaji.csv", ["No", "Waktu", "Nama Karyawan", "Kode Pesanan", "Jml Produksi", "Total Nominal"], riwayatGaji, (item, i) => [i + 1, item.waktu, item.nama, item.kode, item.jml, item.total]);
}

function exportBelanjaCSV() {
  if (riwayatBelanja.length === 0) { alert("Tidak ada data untuk diekspor."); return; }
  exportToCSV("data_belanja.csv", ["No", "Waktu", "Nama Bahan/Keperluan", "Jumlah", "Satuan", "Total Nominal"], riwayatBelanja, (item, i) => [i + 1, item.waktu, item.namaBahan || item.ket, item.jumlah || '-', item.satuan || '-', item.nominal]);
}

function exportBahanCSV() {
  if (databaseBahan.length === 0) { alert("Tidak ada data untuk diekspor."); return; }
  exportToCSV("database_bahan.csv", ["No", "Nama Bahan", "Stok", "Satuan Stok", "Harga Beli", "Satuan Beli", "Konversi", "Harga Acuan/pcs"], databaseBahan, (item, i) => [
    i + 1, item.nama, item.stok, item.satuan, 
    item.hargaBeli, item.satuanBeli, item.konversi, item.hargaAcuan
  ]);
}

// Fungsi Load Data Pembukuan
function loadPembukuanData() {
  if (!db) return; // Proteksi jika database gagal dimuat (Offline mode)
  // --- START: Memuat Riwayat Transaksi dari Firebase (Real-time) ---
  db.collection("riwayatTransaksi").orderBy("waktu", "desc").onSnapshot(snapshot => {
    // Bersihkan data lama di localStorage secara agresif agar tidak membingungkan
    if (localStorage.getItem('riwayatTransaksi')) localStorage.removeItem('riwayatTransaksi');
    if (localStorage.getItem('riwayatGaji')) localStorage.removeItem('riwayatGaji');
    if (localStorage.getItem('riwayatBelanja')) localStorage.removeItem('riwayatBelanja');
    // Hapus semua item dari localStorage yang mungkin menyimpan data lama
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('firebase:') || key.startsWith('tempOrderList') || key.startsWith('cart')) localStorage.removeItem(key);
    });

    riwayatTransaksi = []; // Kosongkan array setiap ada update
    snapshot.forEach(doc => {
      const data = doc.data();

      // --- PERBAIKAN TYPO DI RIWAYAT TRANSAKSI (Update, bukan Delete) ---
      // Menghapus kata 'exclusif' dan menggantinya dengan 'Exclusive' di riwayat agar tampilan bersih
      const typoRegex = /bluduru|buluduru|exclusif|exsclusive|exlusif/i;
      if (typoRegex.test(data.nama || "") || typoRegex.test(data.items || "")) {
          const fixedNama = normalizeIngredientName(data.nama || "");
          const fixedItems = (data.items || "").replace(/exclusif/gi, "Exclusive").replace(/bluduru|buluduru/gi, "Bludru");
          const fixedCart = (data.cartItems || []).map(ci => ({
              ...ci,
              nama: normalizeIngredientName(ci.nama || ""),
              tampuk: normalizeIngredientName(ci.tampuk),
              bludru: normalizeIngredientName(ci.bludru)
          }));
          
          db.collection("riwayatTransaksi").doc(doc.id).update({ 
              nama: fixedNama, items: fixedItems, cartItems: fixedCart 
          }).catch(e => console.error("Auto-fix transaksi failed:", e));
      }

      // Format waktu dari Firebase Timestamp menjadi string yang mudah dibaca
      let waktuFormatted = "Memuat...";
      if (data.waktu && data.waktu.toDate) {
        const d = data.waktu.toDate();
        const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        waktuFormatted = `${days[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} | ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
      }

      riwayatTransaksi.push({
        id: doc.id, // Simpan ID dokumen dari Firebase, ini SANGAT PENTING!
        ...data, // Salin semua data dari dokumen
        waktu: waktuFormatted // Timpa field waktu dengan yang sudah diformat
      });
    });

    // Setelah data dimuat/diperbarui, render ulang semua yang bergantung padanya
    renderTabelOrder();
    updateOrderCodeDropdown();
    // Juga update laporan jika halaman laporan sedang aktif
    if (document.getElementById('halaman-laporan').style.display === 'block') {
        renderLaporanKeuangan();
        renderTabelManajemenBagiHasil();
    }
    // Update dashboard jika halaman beranda aktif
    if (document.getElementById('halaman-beranda').style.display === 'block') {
      renderDashboardSummary();
    }

  }, error => {
    console.error("Error memuat riwayat transaksi: ", error);
    alert("Gagal memuat data order dari server. Cek koneksi internet Anda.");
  });
  // --- END: Memuat Riwayat Transaksi dari Firebase ---

  // --- START: Memuat Riwayat Gaji dari Firebase (Real-time) ---
  db.collection("riwayatGaji").orderBy("waktu", "desc").onSnapshot(snapshot => {
    riwayatGaji = []; // Kosongkan array setiap ada update
    snapshot.forEach(doc => {
      const data = doc.data();
      
      let waktuFormatted = "Memuat...";
      if (data.waktu && data.waktu.toDate) {
        const d = data.waktu.toDate();
        const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        waktuFormatted = `${days[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} | ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
      }

      riwayatGaji.push({
        id: doc.id,
        ...data,
        waktu: waktuFormatted
      });
    });
    renderTabelGaji();
  }, error => {
    console.error("Error memuat riwayat gaji: ", error);
    alert("Gagal memuat data gaji dari server. Cek koneksi internet Anda.");
  });
  // --- END: Memuat Riwayat Gaji dari Firebase ---

  // --- START: Memuat Riwayat Belanja dari Firebase (Real-time) ---
  db.collection("riwayatBelanja").orderBy("waktu", "desc").onSnapshot(snapshot => {
    riwayatBelanja = []; // Kosongkan array setiap ada update
    
    const typoRegex = /bluduru|buluduru|exclusif|exsclusive|exlusif|tampuk exclusif|bludru exclusif/i; // Lebih komprehensif
    const batch = db.batch();
    let typoFound = false;

    snapshot.forEach(doc => {
      const data = doc.data();
      
      // HAPUS PERMANEN riwayat belanja yang mengandung typo (Exclusif/Bluduru)
      if (typoRegex.test(data.namaBahan || "") || typoRegex.test(data.ket || "")) {
        batch.delete(doc.ref);
        typoFound = true;
        console.log("Auto-deleting typo in Riwayat Belanja: " + data.namaBahan + " (ID: " + doc.id + ")");
      } else {
        let waktuFormatted = "Memuat...";
        if (data.waktu && data.waktu.toDate) {
          const d = data.waktu.toDate();
          const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
          waktuFormatted = `${days[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} | ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
        }

        riwayatBelanja.push({
          id: doc.id,
          ...data,
          waktu: waktuFormatted
        });
      }
    });

    if (typoFound && typeof batch.commit === 'function') { // Defensive check for batch.commit
        batch.commit().catch(err => console.error("Cleanup Riwayat Belanja gagal:", err));
    }

    if (typeof renderTabelBelanja === 'function') renderTabelBelanja(); // Defensive check for renderTabelBelanja
  }, error => {
    console.error("Error memuat riwayat belanja: ", error);
    alert("Gagal memuat data belanja dari server. Cek koneksi internet Anda.");
  });
  // --- END: Memuat Riwayat Belanja dari Firebase ---

  // --- START: Memuat Database Bahan dari Firebase (Real-time) ---
  db.collection("databaseBahan").orderBy("nama").onSnapshot(snapshot => {
    databaseBahan = []; // Kosongkan array setiap ada update

    snapshot.forEach(doc => {
      const data = doc.data();
      databaseBahan.push({ id: doc.id, ...data });
    });

    // --- START: Skrip Migrasi Satu Kali ---
    // Cek jika database di Firebase kosong dan ada data lama di localStorage
    if (snapshot.empty && localStorage.getItem('databaseBahan')) {
      const oldData = JSON.parse(localStorage.getItem('databaseBahan'));
      if (oldData && oldData.length > 0) {
        console.log("Mendeteksi data lama di localStorage. Memulai migrasi ke Firebase...");
        showToast("Memigrasikan data bahan lama...");

        const batch = db.batch();
        oldData.forEach(item => {
          if (item.nama) {
            item.nama = normalizeIngredientName(item.nama);
            const newDocRef = db.collection('databaseBahan').doc();
            batch.set(newDocRef, item);
          }
        });

        // Jalankan semua operasi tulis sekaligus
        batch.commit().then(() => {
          console.log("Migrasi data bahan berhasil!");
          showToast("Migrasi data bahan lama selesai.");
          localStorage.removeItem('databaseBahan'); // Hapus data lama setelah berhasil migrasi
        }).catch(err => console.error("Gagal migrasi data bahan:", err));
      }
    }
    // --- END: Skrip Migrasi Satu Kali ---

    // Setelah data dimuat/diperbarui, render ulang semua yang bergantung padanya
    isBahanLoaded = true;
    renderTabelBahan();
    console.log("Database Bahan dimuat dan siap.");
    updateBelanjaBahanDropdown(); // Update dropdown belanja bahan
    // Perbarui modal produksi di setting jika sedang dibuka
    if (document.getElementById('menu-setting-resep').style.display === 'block') {
      renderResepUI();
      // Juga update modal display di setting harga
      ['standard', 'premium', 'exclusive', 'custom'].forEach(type => {
        const modalDisplayEl = document.getElementById(`modal-display-${type}`);
        if (modalDisplayEl) {
          const modalCost = calculateProductionCost(type);
          modalDisplayEl.innerText = `Rp ${modalCost.toLocaleString('id-ID', { maximumFractionDigits: 2 })}`;
        }
      });
    }
    // Perbarui halaman BEP jika sedang dibuka
    if (document.getElementById('halaman-bep').style.display === 'block') {
      renderBEPPage();
    }
    renderDashboardSummary(); // Panggil juga di sini agar data siap saat pindah ke beranda
  }, error => {
    // Jika ada error, pastikan isBahanLoaded tetap true agar sinkronisasi resep bisa jalan
    // Ini penting jika error hanya sementara atau karena koneksi
    isBahanLoaded = true; 
    console.log("Database Bahan dimuat dan siap (dengan error).");
    console.error("Error memuat database bahan: ", error);
    alert("Gagal memuat database bahan dari server. Cek koneksi internet Anda.");
  });
  // --- END: Memuat Database Bahan dari Firebase ---

  // Panggil renderTabelBahan() di sini tidak lagi diperlukan karena sudah dipanggil di onSnapshot
  // renderTabelBahan();
}

// Panggil saat script dimuat (untuk jaga-jaga jika refresh di halaman dalam)
// loadCustomImages(); // Sudah ada di masukToko
// loadPrices(); // Sudah ada di masukToko
// loadDescriptions(); // Sudah ada di masukToko
// loadPembukuanData(); // Sudah ada di masukToko
// loadBagiHasil(); // Sudah ada di masukToko
// loadResep(); // Sudah ada di masukToko
// sinkronkanDatabaseBahanDenganResep(); // Sudah ada di masukToko
// loadModalTerhutang(); // Sudah ada di masukToko

// Panggil fungsi inisialisasi saat DOM siap
document.addEventListener('DOMContentLoaded', () => {
  try {
    // Listener untuk tombol Enter di login modal agar lebih cepat
    const loginPassInput = document.getElementById('login-password');
    if (loginPassInput) {
      loginPassInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') handleLogin();
      });
    }

    // Memuat data dengan proteksi agar tidak menghentikan UI utama jika error
    if (typeof loadPembukuanData === 'function') loadPembukuanData();
    if (typeof initTheme === 'function') initTheme(); 
    if (typeof loadAndSyncSettings === 'function') loadAndSyncSettings();

    // Periksa apakah ada sesi login yang tersimpan di browser
    checkSavedSession();
  } catch (e) {
    console.error("Gagal memuat pengaturan awal:", e);
  }
  
  // --- START: COUNTING UP ANIMATION ---
  const statsSection = document.querySelector('.stats-section');
  if (statsSection) {
    const animateCountUp = (element, duration = 2000) => {
        const endVal = parseFloat(element.dataset.target);
        if (isNaN(endVal)) return;

        const decimals = parseInt(element.dataset.decimals) || 0;
        const suffix = element.dataset.suffix || '';
        let startTimestamp = null;

        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            let currentVal = progress * endVal;

            if (progress === 1) {
                // Final display formatting
                if (suffix === 'k+') {
                    element.innerText = (endVal / 1000) + suffix;
                } else {
                    element.innerText = endVal.toLocaleString('id-ID', {
                        minimumFractionDigits: decimals,
                        maximumFractionDigits: decimals
                    }) + suffix;
                }
            } else {
                // Animation in progress
                if (decimals > 0) {
                    element.innerText = currentVal.toFixed(decimals);
                } else {
                    element.innerText = Math.floor(currentVal).toLocaleString('id-ID');
                }
                requestAnimationFrame(step);
            }
        };
        requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const statNumbers = entry.target.querySelectorAll('.stat-number');
                statNumbers.forEach(numberEl => {
                    animateCountUp(numberEl);
                });
                observer.unobserve(entry.target); // Animasi hanya berjalan sekali
            }
        });
    }, { threshold: 0.5 }); // Trigger saat 50% elemen terlihat

    observer.observe(statsSection);
  }
  // --- END: COUNTING UP ANIMATION ---

  // --- START: HERO SLIDER ---
  initHeroSlider();
  // --- END: HERO SLIDER ---

  // --- START: HEADER INTERACTION ---
  const mainHeader = document.getElementById('main-header');
  if (mainHeader) {
      mainHeader.addEventListener('mousemove', (e) => {
          const rect = mainHeader.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          
          // Set custom properties for spotlight position
          mainHeader.style.setProperty('--x', `${x}px`);
          mainHeader.style.setProperty('--y', `${y}px`);

          // Parallax effect for content (move slightly opposite to mouse)
          const content = mainHeader.querySelector('.header-content');
          if (content) {
              const moveX = (x - rect.width / 2) / 30;
              const moveY = (y - rect.height / 2) / 30;
              content.style.transform = `translate(${moveX}px, ${moveY}px)`;
          }
      });
      
      mainHeader.addEventListener('mouseleave', () => {
          const content = mainHeader.querySelector('.header-content');
          if (content) {
              content.style.transform = `translate(0, 0)`;
          }
      });
  }
  // --- END: HEADER INTERACTION ---

  // --- START: POPULAR SLIDER INIT ---
  initPopularSlider();
  // --- END: POPULAR SLIDER INIT ---
});

// Global variable & function for slider accessible from HTML onclick
let slideIndex = 0;
let slideInterval;

function initHeroSlider() {
    // Jalankan slide pertama kali
    showSlides(slideIndex);
    
    // Mulai otomatis ganti setiap 5 detik
    startSlideTimer();
}

function startSlideTimer() {
    clearInterval(slideInterval);
    slideInterval = setInterval(() => {
        let slides = document.getElementsByClassName("hero-slide");
        if(slides.length > 0) {
             let nextIndex = (slideIndex + 1) % slides.length;
             pindahSlide(nextIndex);
        }
    }, 5000);
}

function pindahSlide(n) {
    slideIndex = n;
    showSlides(slideIndex);
    // Reset timer agar tidak langsung ganti setelah user klik manual
    startSlideTimer();
}

function showSlides(n) {
    let slides = document.getElementsByClassName("hero-slide");
    let dots = document.getElementsByClassName("dot");
    if (slides.length === 0) return;

    // Hapus class active dari semua slide & dot
    for (let i = 0; i < slides.length; i++) {
        slides[i].classList.remove("active");
    }
    for (let i = 0; i < dots.length; i++) {
        dots[i].classList.remove("active");
    }
    
    // Tambahkan class active ke slide & dot saat ini
    if (slides[n]) slides[n].classList.add("active");
    if (dots[n]) dots[n].classList.add("active");
}

// --- POPULAR COLLECTION SLIDER LOGIC ---
let popularSlideIndex = 0;
let popularSliderInterval; // Variable to hold the interval timer

// Function to start/reset the auto-play timer
function startPopularSliderTimer() {
    clearInterval(popularSliderInterval); // Hapus timer yang ada
    popularSliderInterval = setInterval(() => {
        movePopularSlider(1); // Pindah ke slide berikutnya setiap 3 detik
    }, 3000);
}

function initPopularSlider() {
    const items = document.querySelectorAll('.gallery-viewport .gallery-item');
    const dotsContainer = document.querySelector('.gallery-dots-container');
    const gallery = document.querySelector('.gallery-viewport .gallery');

    if (!items.length) return;

    // Pastikan container gallery rata tengah agar item aktif pas di tengah
    if (gallery) gallery.style.justifyContent = 'center';

    // Buat indikator titik (dots)
    if (dotsContainer) {
        dotsContainer.innerHTML = '';
        items.forEach((_, idx) => {
            const dot = document.createElement('span');
            dot.className = 'gallery-dot';
            dot.onclick = () => setPopularSlide(idx);
            dotsContainer.appendChild(dot);
        });
    }

    updatePopularSlider();
    startPopularSliderTimer(); // Mulai auto-play saat inisialisasi
    initSwipeGestures(); // Aktifkan fitur swipe
}

function movePopularSlider(n) {
    const items = document.querySelectorAll('.gallery-viewport .gallery-item');
    if (!items.length) return;

    popularSlideIndex += n;
    if (popularSlideIndex >= items.length) popularSlideIndex = 0;
    if (popularSlideIndex < 0) popularSlideIndex = items.length - 1;

    updatePopularSlider();
    startPopularSliderTimer(); // Reset timer setiap kali ada navigasi manual
}

function setPopularSlide(n) {
    popularSlideIndex = n;
    updatePopularSlider();
    startPopularSliderTimer(); // Reset timer setiap kali dot diklik
}

function updatePopularSlider() {
    const items = document.querySelectorAll('.gallery-viewport .gallery-item');
    const dots = document.querySelectorAll('.gallery-dot');
    if (!items.length) return;

    const total = items.length;
    const prevIndex = (popularSlideIndex - 1 + total) % total;
    const nextIndex = (popularSlideIndex + 1) % total;

    items.forEach((item, idx) => {
        // Reset class dan sembunyikan item yang tidak aktif
        item.classList.remove('active', 'left-item', 'right-item');
        // Bersihkan style inline yang mungkin tersisa dari versi sebelumnya
        item.style.display = ''; 
        item.style.order = '';

        if (idx === popularSlideIndex) {
            item.classList.add('active');
        } else if (idx === prevIndex) {
            item.classList.add('left-item');
        } else if (idx === nextIndex) {
            item.classList.add('right-item');
        }
    });

    // Update status active pada dots
    if (dots.length > 0) {
        dots.forEach(dot => dot.classList.remove('active'));
        if(dots[popularSlideIndex]) dots[popularSlideIndex].classList.add('active');
    }
}

// --- FITUR SWIPE (GESER LAYAR) ---
let touchStartX = 0;
let touchEndX = 0;

function initSwipeGestures() {
    const slider = document.querySelector('.gallery-viewport');
    if (!slider) return;

    slider.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].screenX;
        // Pause timer saat menyentuh layar agar tidak ganti slide otomatis saat digeser
        clearInterval(popularSliderInterval); 
    }, {passive: true});

    slider.addEventListener('touchend', e => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
        // Pastikan timer jalan lagi setelah lepas sentuhan
        startPopularSliderTimer(); 
    }, {passive: true});
}

function handleSwipe() {
    const swipeThreshold = 50; // Jarak minimal geser (pixel) agar dianggap swipe
    if (touchEndX < touchStartX - swipeThreshold) {
        movePopularSlider(1); // Geser Kiri -> Next Slide
    }
    if (touchEndX > touchStartX + swipeThreshold) {
        movePopularSlider(-1); // Geser Kanan -> Prev Slide
    }
}

// --- FITUR BAGI HASIL ---

function renderBagiHasilSettingUI() {
    const container = document.getElementById('list-penerima-bagihasil');
    const totalPersenEl = document.getElementById('total-persen-bagihasil');
    if (!container || !totalPersenEl) return;

    container.innerHTML = '';
    let totalPersen = 0;

    profitShare.forEach((penerima, index) => {
        totalPersen += penerima.persen;
        const itemDiv = document.createElement('div');
        itemDiv.className = 'resep-item';
        itemDiv.innerHTML = `
            <span>${penerima.nama} (${penerima.persen}%)</span>
            <button onclick="hapusPenerimaBagiHasil(${index})" class="btn-hapus-item" style="font-size: 10px; padding: 3px 8px;">X</button>
        `;
        container.appendChild(itemDiv);
    });

    totalPersenEl.textContent = `Total: ${totalPersen.toFixed(1)}%`;
    if (totalPersen !== 100) {
        totalPersenEl.style.color = '#dc3545'; // Red if not 100%
    } else {
        totalPersenEl.style.color = '#28a745'; // Green if 100%
    }
}

async function tambahPenerimaBagiHasil() {
    const namaInput = document.getElementById('input-nama-penerima');
    const persenInput = document.getElementById('input-persen-penerima');
    const nama = namaInput.value.trim();
    const persen = parseFloat(persenInput.value);

    if (!nama || isNaN(persen) || persen <= 0) {
        alert("Mohon isi nama penerima dan persentase (lebih dari 0) dengan benar.");
        return;
    }

    profitShare.push({ nama, persen });
    try {
        await db.collection('settings').doc('main').update({ profitShare: profitShare });
        showToast("Penerima bagi hasil ditambahkan.");
        namaInput.value = '';
        persenInput.value = '';
        namaInput.focus();
    } catch (error) {
        console.error("Error adding profit share recipient: ", error);
        alert("Gagal menambahkan penerima.");
        profitShare.pop();
    }
}

async function hapusPenerimaBagiHasil(index) {
    const penerimaDihapus = profitShare[index];
    if (confirm(`Hapus penerima "${profitShare[index].nama}" dari bagi hasil?`)) {
        profitShare.splice(index, 1);
        try {
            await db.collection('settings').doc('main').update({ profitShare: profitShare });
            showToast("Penerima bagi hasil dihapus.");
        }
        catch (error) {
            console.error("Error deleting profit share recipient: ", error);
            alert("Gagal menghapus penerima.");
            profitShare.splice(index, 0, penerimaDihapus);
        }
    }
}

async function resetBagiHasil() {
    if (confirm("Anda yakin ingin mengembalikan daftar penerima bagi hasil ke pengaturan default?")) {
        try {
            await db.collection('settings').doc('main').update({
                profitShare: JSON.parse(JSON.stringify(defaultProfitShare))
            });
            showToast("Daftar penerima bagi hasil telah direset.");
        } catch (error) {
            console.error("Error resetting profit share: ", error);
            alert("Gagal mereset daftar penerima.");
        }
    }
}

// --- FITUR SETTING RESEP ---

function renderResepUI() {
  const types = ['dasar', 'standard', 'premium', 'exclusive', 'custom'];
  types.forEach(type => {
    const listContainer = document.getElementById(`resep-${type}-list`);
    if (listContainer) {
      listContainer.innerHTML = '';
      if (resepBahan[type] && resepBahan[type].length > 0) {
        resepBahan[type].forEach((bahan, index) => {
          const itemDiv = document.createElement('div');
          itemDiv.className = 'resep-item';
          itemDiv.innerHTML = `
            <span>${bahan.nama} (${bahan.qty})</span>
            <button onclick="hapusBahanResep('${type}', ${index})" class="btn-hapus-item" style="font-size: 10px; padding: 3px 8px;">X</button>
          `;
          listContainer.appendChild(itemDiv);
        });
      } else {
        listContainer.innerHTML = `<p style="font-size:12px; color:#888;">Belum ada bahan di resep ini.</p>`;
      }
    }
  });
}

async function tambahBahanResep(type) {
  const namaInput = document.getElementById(`input-resep-${type}-nama`);
  const qtyInput = document.getElementById(`input-resep-${type}-qty`);
  const rawNama = namaInput.value.trim();
  const nama = normalizeIngredientName(rawNama);
  const qty = parseFloat(qtyInput.value);

  if (!nama || isNaN(qty) || qty <= 0) {
    alert("Mohon isi nama bahan dan jumlah (lebih dari 0) dengan benar.");
    return;
  }

  // Cek duplikat di resep
  if (resepBahan[type].some(b => b.nama.toLowerCase() === nama.toLowerCase())) {
    alert(`Bahan "${nama}" sudah ada di resep ini.`);
    return;
  }

  resepBahan[type].push({ nama, qty });
  
  try {
    await db.collection('settings').doc('main').update({ recipes: resepBahan });

    const bahanExistsInDb = databaseBahan.some(b => b.nama.toLowerCase() === nama.toLowerCase());
    if (!bahanExistsInDb) {
      await db.collection('databaseBahan').add({
        nama: nama, stok: 0, satuan: 'pcs', hargaBeli: 0, satuanBeli: 'pcs', konversi: 1, hargaAcuan: 0
      });
      showToast(`"${nama}" ditambahkan ke resep & database online.`);
    } else {
      showToast(`"${nama}" ditambahkan ke resep.`);
    }
  } catch (error) {
    console.error("Error updating recipes or adding new material: ", error);
    alert("Gagal menyimpan perubahan resep.");
    resepBahan[type].pop();
  }

  namaInput.value = '';
  qtyInput.value = '';
  namaInput.focus();
}

async function hapusBahanResep(type, index) {
  const bahanDihapus = resepBahan[type][index];
  if (confirm(`Hapus "${bahanDihapus.nama}" dari resep ini?`)) {
    resepBahan[type].splice(index, 1);
    try {
        await db.collection('settings').doc('main').update({ recipes: resepBahan });
        showToast("Bahan resep berhasil dihapus.");
    } catch (error) {
        console.error("Error deleting recipe item: ", error);
        alert("Gagal menghapus bahan resep.");
        resepBahan[type].splice(index, 0, bahanDihapus);
    }
  }
}

async function resetSemuaResep() {
  if (confirm("Anda yakin ingin mengembalikan SEMUA resep ke pengaturan default? Perubahan yang Anda buat akan hilang.")) {
    try {
        await db.collection('settings').doc('main').update({
            recipes: JSON.parse(JSON.stringify(defaultResepBahan))
        });
        await sinkronkanDatabaseBahanDenganResep();
        showToast("Semua resep telah direset ke default. Database bahan juga telah disinkronkan.");
    } catch (error) {
        console.error("Error resetting recipes: ", error);
        alert("Gagal mereset resep.");
    }
  }
}

async function sinkronkanDatabaseBahanDenganResep() {
  const semuaBahanResep = new Set();
  // Kumpulkan semua nama bahan unik dari semua resep
  Object.values(resepBahan).forEach(resepArray => {
    resepArray.forEach(bahan => { // Pastikan bahan.nama tidak null/undefined
      // Normalisasi nama bahan dari resep sebelum ditambahkan ke Set
      const normalizedBahanNama = normalizeIngredientName(bahan.nama);
      semuaBahanResep.add(normalizedBahanNama);
    });
  });

  let bahanBaruDitambahkan = false;
  const batch = db.batch();

  // Logika ini hanya berjalan jika isBahanLoaded sudah true
  if (!isBahanLoaded) return console.warn("sinkronkanDatabaseBahanDenganResep dipanggil sebelum databaseBahan dimuat.");

  semuaBahanResep.forEach(namaBahan => {
    const bahanExistsInDb = databaseBahan.some(b => b.nama.trim().toLowerCase() === namaBahan.toLowerCase());
    if (!bahanExistsInDb) {
      const newDocRef = db.collection('databaseBahan').doc(); // Buat dokumen baru dengan ID otomatis
      batch.set(newDocRef, {
          nama: namaBahan, 
        stok: 0,
        satuan: 'pcs',
        hargaBeli: 0,
        satuanBeli: 'pcs',
        konversi: 1,
        hargaAcuan: 0,
      });
      bahanBaruDitambahkan = true; // Set flag jika ada penambahan
        console.log("Auto-adding missing recipe ingredient: " + namaBahan); 
    }
  });

  if (bahanBaruDitambahkan) {
    try {
      await batch.commit();
      console.log("Database bahan telah disinkronkan dengan resep.");
      // renderTabelBahan() akan dipanggil otomatis oleh onSnapshot
    } catch (error) {
      console.error("Error saat sinkronisasi database bahan dengan resep: ", error);
      alert("Gagal sinkronisasi database bahan dengan resep. Cek koneksi internet Anda.");
    }
  }
}

/**
 * Fungsi untuk membersihkan data ganda di database bahan.
 * Menggabungkan stok dari nama yang sama ke satu data utama.
 */
async function bersihkanDuplikatBahan() {
  if (!confirm("⚠️ PERINGATAN KERAS:\nSistem akan menggabungkan SEMUA data bahan yang namanya ganda (seperti Bludru, Tampuk, dll).\n\nStok akan dijumlahkan dan ejaan diperbaiki otomatis.\nLanjutkan?")) return;

  showToast("Sedang membersihkan database...");
  
  const grouped = {};
  databaseBahan.forEach(item => {
    // Grouping berdasarkan nama yang sudah dinormalisasi dan huruf kecil
    const normalizedKey = normalizeIngredientName(item.nama).toLowerCase();

    if (!grouped[normalizedKey]) grouped[normalizedKey] = [];
    grouped[normalizedKey].push(item);
  });

  const batch = db.batch();
  let mergedCount = 0;
  let deletedRows = 0;
  let fixedNamesCount = 0;

  for (const key in grouped) {
    const items = grouped[key];
    const fixedName = normalizeIngredientName(items[0].nama); // Ambil versi ejaan yang benar

    if (items.length > 1) {
      // Urutkan: Prioritaskan entri yang punya Harga Beli atau Stok tertinggi sebagai Master (Data Utama)
      items.sort((a, b) => {
        if ((b.hargaBeli || 0) !== (a.hargaBeli || 0)) return (b.hargaBeli || 0) - (a.hargaBeli || 0);
        return (b.stok || 0) - (a.stok || 0);
      });
      
      const master = items[0];
      const otherItems = items.slice(1);
      const totalStok = items.reduce((sum, curr) => sum + (parseFloat(curr.stok) || 0), 0);
      
      batch.update(db.collection('databaseBahan').doc(master.id), { 
        nama: fixedName,
        stok: totalStok 
      });

      otherItems.forEach(item => {
        batch.delete(db.collection('databaseBahan').doc(item.id));
        deletedRows++;
      });
      mergedCount++;
    } else {
      // Perbaiki ejaan meskipun tidak duplikat (misal: "bluduru" saja)
      if (items[0].nama !== fixedName) {
        batch.update(db.collection('databaseBahan').doc(items[0].id), { nama: fixedName });
        fixedNamesCount++;
      }
    }
  }

  try {
    if (deletedRows > 0 || fixedNamesCount > 0) {
      await batch.commit();
      showToast(`✅ Berhasil menggabungkan ${mergedCount} jenis bahan dan memperbaiki ${fixedNamesCount} ejaan.`);
    } else {
      showToast("Database sudah bersih dari duplikat dan typo.");
    }
  } catch (error) {
    console.error("Error cleaning duplicates:", error);
    alert("Gagal membersihkan duplikat: " + error.message);
  }
}

/**
 * Fungsi global untuk normalisasi nama bahan agar konsisten di seluruh aplikasi.
 */
function normalizeIngredientName(name) {
  if (!name) return "";
  let normalized = name
    .replace(/bluduru|buluduru|bludruu/gi, "Bludru") // Perbaikan ejaan Bludru
    .replace(/tampukk|tampok/gi, "Tampuk") // Perbaikan ejaan Tampuk
    .replace(/exclusif|exsclusive|exlusif|exclusivee/gi, "Exclusive") // Perbaikan ejaan Exclusive (termasuk exsclusive & exlusif)
    // Penanganan duplikasi kata yang sering terjadi akibat auto-replace berulang
    .replace(/bludru\s+exclusive\s+exclusive/gi, "Bludru Exclusive")
    .replace(/tampuk\s+exclusive\s+exclusive/gi, "Tampuk Exclusive")
    .replace(/\s+/g, ' ') // Hapus spasi ganda
    .trim();
  
  // Pastikan format Title Case (Huruf depan kapital) untuk kata-kata kunci
  const mainWords = ["Bludru", "Tampuk", "Exclusive", "Standard", "Premium", "Palesan", "Kardilac"];
  mainWords.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    normalized = normalized.replace(regex, word);
  });

  return normalized;
}

// --- FITUR HITUNG MODAL PRODUKSI (BEP) ---

/**
 * Mengambil harga acuan untuk setiap bahan dari database.
 * @returns {Object} Sebuah objek/map berisi data biaya: { 'Nama Bahan': cost }
 */
function getBahanReferenceCosts() {
    const costs = {}; // { 'Nama Bahan': { cost: ... } }
    databaseBahan.forEach(bahan => {
        const key = normalizeIngredientName(bahan.nama).toLowerCase();
        costs[key] = bahan.hargaAcuan || 0;
    });
    return costs;
}

/**
 * Menghitung modal produksi untuk tipe produk tertentu.
 * @param {string} type - Tipe produk ('standard', 'premium', 'exclusive', 'custom')
 * @param {boolean} withBreakdown - Jika true, akan mengembalikan rincian bahan.
 * @param {Object} specificItem - Objek item dari keranjang (untuk custom order yang dinamis)
 * @param {Object} preCalculatedCosts - (Optional) Peta biaya bahan untuk optimasi performa.
 * @returns {number|Object} - Mengembalikan total biaya (number) atau objek dengan rincian (jika withBreakdown true).
 */
function calculateProductionCost(type, withBreakdown = false, specificItem = null, preCalculatedCosts = null) {
    const bahanCosts = preCalculatedCosts || getBahanReferenceCosts();
    let resep = [...resepBahan.dasar];
    
    if (type === 'custom') {
        resep = [...resep, ...resepBahan.custom];
        
        // Gunakan pilihan bahan dari item, atau default ke Standard jika untuk tampilan umum (BEP)
        const bludruPilihan = specificItem ? specificItem.bludru : 'Bludru Standard';
        const tampukPilihan = specificItem ? specificItem.tampuk : 'Tampuk Standard';

        if (bludruPilihan) {
            resep.push({ nama: bludruPilihan, qty: 1 });
        }
        if (tampukPilihan) {
            if (tampukPilihan === 'Tampuk Full AC') {
                resep.push({ nama: 'Jaring-Jaring AC', qty: 3 });
            } else {
                resep.push({ nama: tampukPilihan, qty: 1 });
            }
        }
    } else if (resepBahan[type]) {
        resep = [...resep, ...resepBahan[type]];
    }

    let totalCost = biayaGajiPerPcs;
    const breakdown = [];
    const missingCosts = [];

    resep.forEach(bahan => {
        const key = normalizeIngredientName(bahan.nama).toLowerCase();
        const costData = bahanCosts[key];
        let costPerUnit = 0;
        let itemTotalCost = 0;

        if (costData && costData > 0) {
            costPerUnit = costData;
            itemTotalCost = Math.round(bahan.qty * costPerUnit);
            totalCost += itemTotalCost;
        } else {
            missingCosts.push(bahan.nama);
        }

        if (withBreakdown) {
            breakdown.push({ nama: bahan.nama, qty: bahan.qty, costPerUnit, totalCost: itemTotalCost });
        }
    });

    if (withBreakdown) {
        breakdown.push({ nama: 'Biaya Tenaga Kerja', qty: 1, costPerUnit: biayaGajiPerPcs, totalCost: biayaGajiPerPcs });
        return { totalCost: Math.round(totalCost), breakdown, missingCosts };
    }

    return Math.round(totalCost);
}

/**
 * Menampilkan rincian modal produksi untuk tipe produk tertentu dalam bentuk modal.
 * @param {string} type - Tipe produk ('standard', 'premium', 'exclusive', 'custom')
 */
function showProductionCost(type) {
    const { totalCost, breakdown, missingCosts } = calculateProductionCost(type, true);

    // Tampilkan total biaya di samping tombol
    const displayEl = document.getElementById(`cost-display-${type}`);
    if (displayEl) {
        displayEl.innerText = `Modal: Rp ${totalCost.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    }

    // Siapkan dan tampilkan modal dengan rincian
    const modal = document.getElementById('detail-produksi-modal');
    const titleEl = document.getElementById('detail-produksi-title');
    const contentEl = document.getElementById('detail-produksi-content');
    const productNames = { standard: 'Kopyah Standard', premium: 'Kopyah Premium', exclusive: 'Kopyah Exclusive', custom: 'Kopyah Custom' };
    const productName = productNames[type] || 'Produk';

    titleEl.innerText = `Detail Modal Produksi: ${productName}`;

    let contentHTML = `<p>Berikut adalah rincian modal yang dibutuhkan untuk memproduksi 1 buah ${productName} berdasarkan resep dan harga acuan bahan.</p>`;

    if (missingCosts.length > 0) {
        contentHTML += `<div style="background: #442222; border: 1px solid #dc3545; padding: 10px; border-radius: 5px; margin-bottom: 15px; font-size: 13px;"><b>Perhatian:</b> Modal untuk bahan berikut tidak dapat dihitung karena <b>Harga Acuan</b> belum diatur di Database Bahan: <b>${missingCosts.join(', ')}</b>.</div>`;
    }

    contentHTML += `<div class="detail-breakdown" style="grid-template-columns: 1fr auto auto auto; font-size: 13px;"><div style="font-weight: bold; color: #D4AF37;">Nama Bahan</div><div style="font-weight: bold; color: #D4AF37; text-align: right;">Qty</div><div style="font-weight: bold; color: #D4AF37; text-align: right;">Modal/Unit</div><div style="font-weight: bold; color: #D4AF37; text-align: right;">Subtotal</div>`;
    breakdown.sort((a, b) => b.totalCost - a.totalCost).forEach(item => {
        contentHTML += `<div>${item.nama}</div><div style="text-align: right;">${item.qty}</div><div style="text-align: right;">Rp ${Math.round(item.costPerUnit).toLocaleString('id-ID', { maximumFractionDigits: 0 })}</div><div style="text-align: right;">Rp ${Math.round(item.totalCost).toLocaleString('id-ID', { maximumFractionDigits: 0 })}</div>`;
    });
    contentHTML += `</div><hr style="border-color: #444; margin: 15px 0;"><div style="text-align: right; font-size: 18px; font-weight: bold;">Total Modal per Pcs: <span style="color: #28a745;">Rp ${totalCost.toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span></div>`;

    contentEl.innerHTML = contentHTML;
    modal.style.display = 'block';
}

function closeDetailProduksi() {
    const modal = document.getElementById('detail-produksi-modal');
    if (modal) modal.style.display = 'none';
}

// --- FITUR HALAMAN BEP & PROFIT ---

function renderBEPPage() {
    const container = document.getElementById('bep-summary-container');
    if (!container) return;
    container.innerHTML = '';

    const productTypes = ['standard', 'premium', 'exclusive', 'custom'];
    const productNames = {
        standard: 'Kopyah Standard',
        premium: 'Kopyah Premium',
        exclusive: 'Kopyah Exclusive',
        custom: 'Kopyah Custom'
    };

    productTypes.forEach(type => {
        const hargaJual = currentPrices[type] || 0;
        let modalProduksi = calculateProductionCost(type);
        let infoTambahan = "";

        // Penyesuaian khusus untuk Custom: Tampilkan rentang harga
        if (type === 'custom') {
            const modalMin = calculateProductionCost('custom', false, { bludru: 'Bludru Standard', tampuk: 'Tampuk Standard' });
            const modalMax = calculateProductionCost('custom', false, { bludru: 'Bludru Exclusive', tampuk: 'Tampuk Exclusive' });
            modalProduksi = modalMin; // Gunakan minimum sebagai acuan utama
            infoTambahan = `
                <div style="margin-top: 10px; padding: 10px; background: rgba(212, 175, 55, 0.1); border-radius: 8px; font-size: 11px; border: 1px dashed var(--color-primary);">
                    <strong>Variasi Modal Custom:</strong><br>
                    • Bahan Standard: Rp ${modalMin.toLocaleString()}<br>
                    • Bahan Exclusive: Rp ${modalMax.toLocaleString()}<br>
                    <p style="margin: 5px 0 0 0; color: #aaa;">*Profit di atas dihitung berdasarkan modal bahan Standard.</p>
                </div>
            `;
        }

        const profit = hargaJual - modalProduksi;
        const profitMargin = hargaJual > 0 ? (profit / hargaJual) * 100 : 0;
        const profitColor = profit > 0 ? '#28a745' : '#dc3545';

        const cardHTML = `
        <div class="card">
            <h3>${productNames[type]}</h3>
            <div class="detail-breakdown" style="margin-top: 20px;">
                <div>Harga Jual</div>
                <div style="color: #D4AF37;">Rp ${hargaJual.toLocaleString('id-ID')}</div>

                <div>Modal Produksi ${type === 'custom' ? '(Min)' : ''}</div>
                <div>Rp ${modalProduksi.toLocaleString('id-ID', { maximumFractionDigits: 0 })}</div>

                <div style="font-weight: bold; font-size: 1.1em;">Estimasi Profit</div>
                <div style="font-weight: bold; font-size: 1.1em; color: ${profitColor};">Rp ${profit.toLocaleString('id-ID', { maximumFractionDigits: 0 })}</div>

                <div style="font-weight: bold; font-size: 1.1em;">Profit Margin</div>
                <div style="font-weight: bold; font-size: 1.1em; color: ${profitColor};">${profitMargin.toFixed(1)}%</div>
            </div>
            ${infoTambahan}
            <button onclick="showProductionCost('${type}')" style="margin-top: 20px; width: 100%; border-radius: 8px; font-size: 12px; padding: 8px;">Lihat Rincian Modal</button>
        </div>`;
        container.innerHTML += cardHTML;
    });
}

function loadAndSyncSettings() {
  if (!db) return; // Proteksi: Jangan jalankan jika Firebase gagal inisialisasi

  const settingsRef = db.collection('settings').doc('main');
  const imagesRef = db.collection('settings').doc('images');

    // 1. Listener untuk Pengaturan Teks & Konfigurasi (Dokumen: settings/main)
    settingsRef.onSnapshot(doc => {
        if (doc.exists) {
            const settings = doc.data();
            currentPrices = settings.prices || { ...defaultPrices };
            currentCorePrices = settings.corePrices || { ...defaultCorePrices };
            const costs = settings.costs || {};
            biayaGajiPerPcs = costs.gajiPerPcs || 5000;
            heightCosts = costs.heightCosts || {};
            extraCostBordir = costs.extraBordir || 20000;
            currentDescriptions = settings.descriptions || { ...defaultDescriptions };
            currentHomeTexts = settings.homeTexts || { ...defaultHomeTexts };
            currentFooterTexts = settings.footer || { ...defaultFooterTexts };
            resepBahan = settings.recipes || JSON.parse(JSON.stringify(defaultResepBahan));
            profitShare = settings.profitShare || JSON.parse(JSON.stringify(defaultProfitShare));

            adminPass = settings.adminPassword || 'admin123';
            ownerPass = settings.ownerPassword || 'owner123';

            // --- AUTO CLEANUP RESEP (Perbaikan Nama Bahan di dalam Resep) ---
            let recipesChanged = false;
            const cleanRecipes = JSON.parse(JSON.stringify(resepBahan));
            Object.keys(cleanRecipes).forEach(type => {
                cleanRecipes[type].forEach(bahan => {
                    const originalName = bahan.nama;
                    // Pastikan resep Kopyah Exclusive menggunakan ejaan yang benar
                    // Perbaiki ejaan bluduru/exclusif secara otomatis di dalam resep
                    const newName = normalizeIngredientName(originalName);
                    if (newName !== originalName) {
                        bahan.nama = newName;
                        recipesChanged = true;
                    }
                });
            });
            if (recipesChanged) {
                db.collection('settings').doc('main').update({ recipes: cleanRecipes });
                resepBahan = cleanRecipes; // Update variabel global segera
                console.log("✅ Nama bahan dalam resep telah diperbaiki secara otomatis.");
            }

            modalTerhutang = settings.modalTerhutang || 0;

            // Load Theme (Apply to CSS Variables)
            const theme = settings.theme || {};
            const root = document.documentElement;
            
            root.style.setProperty('--bg-body', theme.bgBody || '#222222');
            root.style.setProperty('--bg-sidebar', theme.bgSidebar || '#2C2C2C');
            root.style.setProperty('--bg-card', theme.bgCard || '#353535');
            root.style.setProperty('--color-primary', theme.colorPrimary || '#D4AF37');
            root.style.setProperty('--color-text', theme.colorText || '#f0f0f0');
            root.style.setProperty('--color-border', theme.colorBorder || '#444444');
            root.style.setProperty('--font-family', theme.fontFamily || "'Segoe UI', sans-serif");

            // Update input values if setting menu is loaded
            if (document.getElementById('input-bg-body')) {
                document.getElementById('input-bg-body').value = theme.bgBody || '#222222';
                document.getElementById('input-bg-sidebar').value = theme.bgSidebar || '#2C2C2C';
                document.getElementById('input-bg-card').value = theme.bgCard || '#353535';
                document.getElementById('input-color-primary').value = theme.colorPrimary || '#D4AF37';
                document.getElementById('input-color-text').value = theme.colorText || '#f0f0f0';
                document.getElementById('input-color-border').value = theme.colorBorder || '#444444';
            }
            if (document.getElementById('input-font-family')) {
                document.getElementById('input-font-family').value = theme.fontFamily || "'Segoe UI', sans-serif";
            }

            // Load Header Texts
            const headerTexts = (settings.theme && settings.theme.header) || { ...defaultHeaderTexts };

            // Apply to UI
            document.getElementById('header-title').innerText = headerTexts.title || defaultHeaderTexts.title;
            document.getElementById('header-subtitle').innerText = headerTexts.subtitle || defaultHeaderTexts.subtitle;

            // Apply to settings input fields
            if (document.getElementById('input-header-title')) {
                document.getElementById('input-header-title').value = headerTexts.title || defaultHeaderTexts.title;
                document.getElementById('input-header-subtitle').value = headerTexts.subtitle || defaultHeaderTexts.subtitle;
            }

            // Load Welcome Texts
            const welcomeTexts = (settings.theme && settings.theme.welcome) || { ...defaultWelcomeTexts };

            // Apply to UI
            document.getElementById('welcome-title').innerHTML = welcomeTexts.title || defaultWelcomeTexts.title;
            document.getElementById('welcome-subtitle').innerText = welcomeTexts.subtitle || defaultWelcomeTexts.subtitle;

            // Apply to settings input fields
            if (document.getElementById('input-welcome-title')) {
                document.getElementById('input-welcome-title').value = welcomeTexts.title || defaultWelcomeTexts.title;
                document.getElementById('input-welcome-subtitle').value = welcomeTexts.subtitle || defaultWelcomeTexts.subtitle;
            }

            // Update Footer UI
            const footerLocEl = document.getElementById('footer-text-location');
            if (footerLocEl) footerLocEl.innerHTML = currentFooterTexts.location;
            const footerHoursEl = document.getElementById('footer-text-hours');
            if (footerHoursEl) footerHoursEl.innerText = currentFooterTexts.hours;
            const footerWaEl = document.getElementById('footer-link-wa');
            if (footerWaEl) footerWaEl.href = `https://wa.me/${currentFooterTexts.waNumber}`;
            const footerInstaEl = document.getElementById('footer-link-insta');
            if (footerInstaEl) footerInstaEl.href = currentFooterTexts.instaUrl;
            const footerFbEl = document.getElementById('footer-link-fb');
            if (footerFbEl) footerFbEl.href = currentFooterTexts.fbUrl;
            const footerTtEl = document.getElementById('footer-link-tt');
            if (footerTtEl) footerTtEl.href = currentFooterTexts.tiktokUrl;
            const footerCopyEl = document.getElementById('footer-text-copyright');
            if (footerCopyEl) footerCopyEl.innerHTML = `&copy; ${currentFooterTexts.copyright}`;

            console.log("Settings loaded from Firebase.");
        } else {
            console.log("Initializing settings/main...");
            const defaultSettings = {
                prices: { ...defaultPrices },
                corePrices: { ...defaultCorePrices },
                costs: {
                    gajiPerPcs: 5000,
                    heightCosts: {},
                    extraBordir: 20000
                },
                descriptions: { ...defaultDescriptions },
                homeTexts: { ...defaultHomeTexts },
                footer: { ...defaultFooterTexts },
                recipes: JSON.parse(JSON.stringify(defaultResepBahan)),
                profitShare: JSON.parse(JSON.stringify(defaultProfitShare)),
                adminPassword: 'admin123',
                ownerPassword: 'owner123',
                modalTerhutang: 0,
                theme: { 
                    bgBody: '#222222',
                    bgSidebar: '#2C2C2C',
                    bgCard: '#353535',
                    colorPrimary: '#D4AF37',
                    colorText: '#f0f0f0',
                    colorBorder: '#444444',
                    fontFamily: "'Segoe UI', sans-serif",
                    header: { ...defaultHeaderTexts },
                    welcome: { ...defaultWelcomeTexts }
                },
            };
            settingsRef.set(defaultSettings).catch(err => console.error("Error init settings:", err));
        }
        updateProductUI();
        updateHeightDropdowns();
        updateBordirDropdown();
        updateDescriptionUI();
        updateSettingsPlaceholders();
        // Panggil sinkronisasi di sini untuk memastikan bahan default dibuat saat setting pertama kali dimuat.
        if (isBahanLoaded) {
            sinkronkanDatabaseBahanDenganResep();
        }

        // Hapus status loading pada kartu produk setelah data berhasil dimuat
        document.querySelectorAll('.card.skeleton-loading').forEach(card => {
            card.classList.remove('skeleton-loading');
        });
    }, error => {
        console.error("Error listening to settings/main:", error);
    });

    // 2. Listener untuk Data Gambar (Dokumen: settings/images)
    imagesRef.onSnapshot(doc => {
        let imgSettings = {};
        if (doc.exists) {
            imgSettings = doc.data();
            console.log("Image data loaded from settings/images.");
        } else {
            console.log("Initializing settings/images...");
            imgSettings = {
                imageUrls: {
                    logo: EMPTY_IMAGE_URL,
                    gallery: { img_1: EMPTY_IMAGE_URL, img_2: EMPTY_IMAGE_URL, img_3: EMPTY_IMAGE_URL, img_4: EMPTY_IMAGE_URL, img_5: EMPTY_IMAGE_URL },
                    sizeGuide: EMPTY_IMAGE_URL,
                    products: { standard_1: EMPTY_IMAGE_URL, standard_2: EMPTY_IMAGE_URL, premium_1: EMPTY_IMAGE_URL, premium_2: EMPTY_IMAGE_URL, exclusive_1: EMPTY_IMAGE_URL, exclusive_2: EMPTY_IMAGE_URL, custom_1: EMPTY_IMAGE_URL, custom_2: EMPTY_IMAGE_URL }
                },
                imageNames: {
                    logo: "",
                    gallery: { img_1: "", img_2: "", img_3: "", img_4: "", img_5: "" },
                    sizeGuide: "",
                    products: { standard_1: "", standard_2: "", premium_1: "", premium_2: "", exclusive_1: "", exclusive_2: "", custom_1: "", custom_2: "" }
                }
            };
            imagesRef.set(imgSettings).catch(err => console.error("Error init images:", err));
        }

        const isValidImageUrl = (string) => string && (string.startsWith('http') || string.startsWith('data:image'));

        updateImageSettingsStatus(imgSettings);
        setupImageInputListeners();

        // Update logo images dari URL di Firestore
        let logoUrl = (imgSettings.imageUrls && imgSettings.imageUrls.logo) ? imgSettings.imageUrls.logo : EMPTY_IMAGE_URL;
        if (!isValidImageUrl(logoUrl) || logoUrl.includes('via.placeholder.com')) {
            logoUrl = EMPTY_IMAGE_URL;
        }

        // Helper function untuk menangani mirror fallback (i.ibb.co -> simgbb.com)
        const applyMirrorFallback = (el, originalUrl) => {
            if (!el) return;
            
            let targetUrl = originalUrl;

            // PROACTIVE PROXY: Langsung gunakan proxy untuk domain yang diketahui bermasalah SSL-nya (ImgBB)
            // Ini mencegah browser mencoba URL asli yang rusak sehingga tidak muncul error merah di konsol.
            if (originalUrl && originalUrl.includes("ibb.co")) {
                targetUrl = `https://wsrv.nl/?url=${encodeURIComponent(originalUrl)}&default=${encodeURIComponent(EMPTY_IMAGE_URL)}`;
            }

            el.src = targetUrl;

            el.onerror = function() {
                // Jika bahkan proxy gagal, sembunyikan gambar agar tampilan tetap rapi
                console.warn(`Final image load failed for: ${this.id}`);
                if (this.parentElement && this.parentElement.classList.contains('loading')) {
                    this.parentElement.classList.remove('loading');
                }
                this.style.opacity = "0";
                this.src = EMPTY_IMAGE_URL;
                this.onerror = null; // Mencegah loop tak terbatas
            };
        };

        applyMirrorFallback(document.getElementById('logo-welcome'), logoUrl);
        applyMirrorFallback(document.getElementById('logo-header'), logoUrl);

        // Update gambar produk dari URL di Firestore
        const productUrls = imgSettings.imageUrls ? imgSettings.imageUrls.products : {};
        const productTypes = ['standard', 'premium', 'exclusive', 'custom'];
        productTypes.forEach(type => {
            for (let i = 1; i <= 2; i++) {
                const imgId = `img-prod-${type}-${i}`;
                const imgEl = document.getElementById(imgId);
                if (imgEl) {
                    const placeholderText = type.charAt(0).toUpperCase() + type.slice(1);
                    const urlKey = `${type}_${i}`;
                    let productUrl = productUrls[urlKey];
                    if (!isValidImageUrl(productUrl) || productUrl.includes('via.placeholder.com')) {
                        productUrl = EMPTY_IMAGE_URL;
                    }
                    applyMirrorFallback(imgEl, productUrl);
                }
            }
        });

        // Update gallery images
        const galleryUrls = imgSettings.imageUrls ? imgSettings.imageUrls.gallery : {};
        for (let i = 1; i <= 5; i++) {
            const imgEl = document.getElementById(`img-model-${i}`);
            if (imgEl) {
                const urlKey = `img_${i}`;
                let galleryUrl = galleryUrls[urlKey];
                if (!isValidImageUrl(galleryUrl) || galleryUrl.includes('via.placeholder.com')) {
                    galleryUrl = EMPTY_IMAGE_URL;
                }

                // Tambahkan logika loading spinner
                const parent = imgEl.parentElement;
                if (parent) parent.classList.add('loading');
                
                imgEl.onload = function() {
                    if (this.parentElement) this.parentElement.classList.remove('loading');
                };
                applyMirrorFallback(imgEl, galleryUrl);
            }
        }

        // Update size guide image
        let sizeGuideUrl = (imgSettings.imageUrls && imgSettings.imageUrls.sizeGuide) ? imgSettings.imageUrls.sizeGuide : EMPTY_IMAGE_URL;
        if (!isValidImageUrl(sizeGuideUrl) || sizeGuideUrl.includes('via.placeholder.com')) {
            // Perbaikan: Gunakan konstanta yang sudah ada
            if (typeof EMPTY_IMAGE_URL !== 'undefined') {
                sizeGuideUrl = EMPTY_IMAGE_URL;
            } else {
                sizeGuideUrl = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
            }
        }
        const sizeGuideEl = document.getElementById('img-size-guide');
        if (sizeGuideEl) {
            applyMirrorFallback(sizeGuideEl, sizeGuideUrl);
        }
    }, error => {
        console.error("Error listening to settings/images:", error);
    });
}

// --- FITUR MODE GELAP/TERANG ---
function toggleTheme() {
  document.body.classList.toggle('light-mode');
  const isLight = document.body.classList.contains('light-mode');
  const icon = document.getElementById('theme-icon');
  if (icon) icon.innerText = isLight ? '🌙' : '☀️';
  
  localStorage.setItem('themePreference', isLight ? 'light' : 'dark');
}

function initTheme() {
  const pref = localStorage.getItem('themePreference');
  if (pref === 'light') {
    document.body.classList.add('light-mode');
    const icon = document.getElementById('theme-icon');
    if (icon) icon.innerText = '🌙';
  }
}

// --- FUNGSI BARU UNTUK MULTI-UKURAN ---

function tambahUkuran(type) {
  const size = document.getElementById('size-' + type).value;
  const height = parseFloat(document.getElementById('height-' + type).value);
  const qty = parseInt(document.getElementById('qty-' + type).value);

  if (isNaN(qty) || qty < 1) {
    alert("Jumlah minimal 1");
    return;
  }

  // Ambil data spesifik untuk produk custom
  let bludru = null;
  let tampuk = null;
  if (type === 'custom') {
    bludru = document.getElementById('bludru-custom').value;
    tampuk = document.getElementById('tampuk-custom').value;
  }

  // Cek apakah variasi ukuran yang sama sudah ada di daftar sementara
  const existingIndex = tempOrderList[type].findIndex(item => 
    item.size === size && 
    item.height === height && 
    item.bludru === bludru && 
    item.tampuk === tampuk
  );

  if (existingIndex > -1) {
    // Jika sudah ada, cukup tambahkan jumlahnya
    tempOrderList[type][existingIndex].qty += qty;
  } else {
    // Jika belum ada, tambahkan sebagai entri baru
    tempOrderList[type].push({ size, height, qty, bludru, tampuk });
  }

  renderTempOrderList(type);
  document.getElementById('qty-' + type).value = 1; // Reset input jumlah
  updateSummary(type); // Perbarui total di kartu
  updateCheckoutButton(type);
}

function renderTempOrderList(type) {
  const container = document.getElementById('list-ukuran-' + type);
  const title = document.getElementById('title-list-ukuran-' + type);
  if (!container || !title) return;

  container.innerHTML = '';

  if (tempOrderList[type].length > 0) {
    title.style.display = 'block';
  } else {
    title.style.display = 'none';
  }

  tempOrderList[type].forEach((item, index) => {
    const itemDiv = document.createElement('div');
    itemDiv.className = 'list-ukuran-item';
    
    let text = `No. ${item.size}, T: ${item.height}cm - <b>${item.qty} pcs</b>`;
    if (type === 'custom') {
        if(item.bludru) text += ` (${item.bludru.split(' ')[1]})`;
        if(item.tampuk) text += ` (${item.tampuk.split(' ')[1]})`;
    }

    itemDiv.innerHTML = `
      <span>${text}</span>
      <button onclick="hapusUkuran('${type}', ${index})" class="btn-hapus-item">Hapus</button>
    `;
    container.appendChild(itemDiv);
  });
}

function hapusUkuran(type, index) {
  tempOrderList[type].splice(index, 1);
  renderTempOrderList(type);
  updateSummary(type);
  updateCheckoutButton(type);
}

// --- FITUR MODAL TERHUTANG ---
async function simpanModalTerhutang() {
    const inputModal = document.getElementById('input-modal-terhutang');
    const nilaiModal = parseInt(inputModal.value);

    if (isNaN(nilaiModal) || nilaiModal < 0) {
        alert("Mohon masukkan nominal modal yang valid (angka positif).");
        return;
    }
    try {
        await db.collection('settings').doc('main').update({ modalTerhutang: nilaiModal });
        showToast("Modal terhutang berhasil disimpan!");
        inputModal.value = '';
    } catch (error) {
        console.error("Error saving modal terhutang: ", error);
        alert("Gagal menyimpan modal terhutang.");
    }
}

async function resetModalTerhutang() {
    if (confirm("Anda yakin ingin mereset modal terhutang menjadi Rp 0?")) {
        try {
            await db.collection('settings').doc('main').update({ modalTerhutang: 0 });
            document.getElementById('input-modal-terhutang').value = '';
            showToast("Modal terhutang berhasil direset.");
        } catch (error) {
            console.error("Error resetting modal terhutang: ", error);
            alert("Gagal mereset modal terhutang.");
        }
    }
}

async function terapkanPassword() {
  const adminInput = document.getElementById('input-admin-password').value;
  const ownerInput = document.getElementById('input-owner-password').value;

  if (!adminInput && !ownerInput) {
    alert("Silakan masukkan password baru.");
    return;
  }

  const updates = {};
  if (adminInput) updates.adminPassword = adminInput;
  if (ownerInput) updates.ownerPassword = ownerInput;

  try {
    await db.collection('settings').doc('main').update(updates);
    showToast("Password berhasil diperbarui!");
    document.getElementById('input-admin-password').value = '';
    document.getElementById('input-owner-password').value = '';
  } catch (error) {
    console.error("Error updating passwords:", error);
    alert("Gagal menyimpan password.");
  }
}

async function resetPassword() {
  if (confirm("Reset password Admin & Owner ke default (admin123 / owner123)?")) {
    try {
      await db.collection('settings').doc('main').update({
        adminPassword: 'admin123',
        ownerPassword: 'owner123'
      });
      showToast("Password telah direset.");
    } catch (error) {
      console.error("Error resetting passwords:", error);
      alert("Gagal mereset password.");
    }
  }
}

function loadModalTerhutang() {
    const inputModal = document.getElementById('input-modal-terhutang');
    if (inputModal) {
        inputModal.placeholder = modalTerhutang.toLocaleString();
    }
}

// --- FITUR MANAJEMEN DATA (FORMAT/RESET) ---

async function formatDataOrder() {
  if (riwayatTransaksi.length === 0) {
    alert("Tidak ada data order untuk di-backup atau diformat.");
    return;
  }
  if (confirm("Anda akan memulai proses format data order.\n\nLangkah 1: Backup data saat ini sebagai file JSON.\nLangkah 2: Konfirmasi penghapusan data.\n\nKlik OK untuk memulai backup.")) {
    await backupCollectionToJSON('riwayatTransaksi', 'backup_riwayat_order.json');
    
    if (confirm("⚠️ BACKUP SELESAI.\n\nSekarang, apakah Anda yakin ingin MENGHAPUS SEMUA RIWAYAT ORDER secara permanen?")) {
      const confirmText = prompt("Untuk konfirmasi terakhir, ketik 'FORMAT' (huruf besar) di bawah ini:");
      if (confirmText === 'FORMAT') {
        showToast("Sedang memformat data order...");
        try {
          await deleteCollectionBatch('riwayatTransaksi');
          showToast("✅ Data Order berhasil diformat (kosong).");
        } catch (e) {
          console.error(e);
          alert("Gagal memformat data: " + e.message);
        }
      } else {
        alert("Konfirmasi salah. Proses format dibatalkan.");
      }
    } else {
      alert("Proses format dibatalkan setelah backup.");
    }
  } else {
    alert("Proses format dibatalkan.");
  }
}

async function formatDataGaji() {
  if (riwayatGaji.length === 0) {
    alert("Tidak ada data gaji untuk di-backup atau diformat.");
    return;
  }
  if (confirm("Anda akan memulai proses format data gaji.\n\nLangkah 1: Backup data saat ini sebagai file JSON.\nLangkah 2: Konfirmasi penghapusan data.\n\nKlik OK untuk memulai backup.")) {
    await backupCollectionToJSON('riwayatGaji', 'backup_riwayat_gaji.json');
    
    if (confirm("⚠️ BACKUP SELESAI.\n\nSekarang, apakah Anda yakin ingin MENGHAPUS SEMUA DATA GAJI secara permanen?")) {
      const confirmText = prompt("Untuk konfirmasi terakhir, ketik 'FORMAT' (huruf besar) di bawah ini:");
      if (confirmText === 'FORMAT') {
        showToast("Sedang memformat data gaji...");
        try {
          await deleteCollectionBatch('riwayatGaji');
          showToast("✅ Data Gaji berhasil diformat (kosong).");
        } catch (e) {
          console.error(e);
          alert("Gagal memformat data: " + e.message);
        }
      } else {
        alert("Konfirmasi salah. Proses format dibatalkan.");
      }
    } else {
      alert("Proses format dibatalkan setelah backup.");
    }
  } else {
    alert("Proses format dibatalkan.");
  }
}

async function formatDataBelanja() {
  if (riwayatBelanja.length === 0) {
    alert("Tidak ada data belanja untuk di-backup atau diformat.");
    return;
  }
  if (confirm("Anda akan memulai proses format data belanja.\n\nLangkah 1: Backup data saat ini sebagai file JSON.\nLangkah 2: Konfirmasi penghapusan data.\n\nKlik OK untuk memulai backup.")) {
    await backupCollectionToJSON('riwayatBelanja', 'backup_riwayat_belanja.json');
    
    if (confirm("⚠️ BACKUP SELESAI.\n\nSekarang, apakah Anda yakin ingin MENGHAPUS SEMUA DATA BELANJA secara permanen?")) {
      const confirmText = prompt("Untuk konfirmasi terakhir, ketik 'FORMAT' (huruf besar) di bawah ini:");
      if (confirmText === 'FORMAT') {
        showToast("Sedang memformat data belanja...");
        try {
          await deleteCollectionBatch('riwayatBelanja');
          showToast("✅ Data Belanja berhasil diformat (kosong).");
        } catch (e) {
          console.error(e);
          alert("Gagal memformat data: " + e.message);
        }
      } else {
        alert("Konfirmasi salah. Proses format dibatalkan.");
      }
    } else {
      alert("Proses format dibatalkan setelah backup.");
    }
  } else {
    alert("Proses format dibatalkan.");
  }
}

// Helper untuk menghapus koleksi Firestore (Batch Delete)
// Helper to backup a collection to a JSON file
async function backupCollectionToJSON(collectionPath, fileName) {
  showToast(`Mempersiapkan backup untuk ${collectionPath}...`);
  const collectionRef = db.collection(collectionPath);
  const snapshot = await collectionRef.get();

  if (snapshot.empty) { return; }

  const data = [];
  snapshot.forEach(doc => {
    const docData = doc.data();
    // Convert timestamp to a readable ISO string if it exists
    if (docData.waktu && docData.waktu.toDate) {
        docData.waktu = docData.waktu.toDate().toISOString();
    }
    data.push({ id: doc.id, ...docData });
  });

  const jsonString = JSON.stringify(data, null, 2); // Pretty print JSON
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", fileName);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast(`Backup ${fileName} telah diunduh.`);
}

// Helper untuk menghapus koleksi Firestore (Batch Delete) - Ditingkatkan
async function deleteCollectionBatch(collectionPath) {
  const collectionRef = db.collection(collectionPath);
  const snapshot = await collectionRef.limit(500).get();

  if (snapshot.size === 0) return;

  const batch = db.batch();
  snapshot.docs.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();

  // Rekursif jika masih ada sisa data (lebih dari 500)
  setTimeout(() => deleteCollectionBatch(collectionPath), 0);
}

function renderHeightCostsUI() {
    const container = document.getElementById('list-tambahan-tinggi');
    if (!container) return;
    container.innerHTML = '';
    Object.keys(heightCosts).sort((a,b) => parseFloat(a) - parseFloat(b)).forEach(h => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'resep-item';
        itemDiv.innerHTML = `
            <span>Tinggi ${h} cm: +Rp ${heightCosts[h].toLocaleString()}</span>
            <button onclick="hapusSettingTinggi('${h}')" class="btn-hapus-item" style="font-size: 10px; padding: 3px 8px;">X</button>
        `;
        container.appendChild(itemDiv);
    });
}

function tambahSettingTinggi() {
    const h = document.getElementById('input-new-height').value;
    const c = parseInt(document.getElementById('input-new-height-cost').value);
    if (!h || isNaN(c)) return alert("Masukkan tinggi dan biaya tambahan.");
    heightCosts[h] = c;
    renderHeightCostsUI();
    document.getElementById('input-new-height').value = '';
    document.getElementById('input-new-height-cost').value = '';
}

function hapusSettingTinggi(h) {
    delete heightCosts[h];
    renderHeightCostsUI();
}