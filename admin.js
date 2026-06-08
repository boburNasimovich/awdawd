// ==========================================================================
// admin.js — CHINMARKET Admin panel boshqaruv mantiqi
// ==========================================================================

const loginScreen = document.getElementById("adminLogin");
const panel = document.getElementById("adminPanel");

function showPanel(){
  if(loginScreen && panel) {
    loginScreen.style.display = "none";
    panel.style.display = "block";
    renderAll();
  }
}

// Xavfsiz tekshiruv va avtomatik kirish
if(typeof DB !== 'undefined' && DB.isAdmin && DB.isAdmin()) {
  showPanel();
}

// Tizimga kirish formasi
const adminLoginForm = document.getElementById("adminLoginForm");
if (adminLoginForm) {
  adminLoginForm.addEventListener("submit", e => {
    e.preventDefault();
    const pw = new FormData(e.target).get("password");
    if(DB.loginAdmin(pw)){
      showToast("Xush kelibsiz, Admin!", "success");
      showPanel();
    } else {
      showToast("Parol noto'g'ri", "error");
    }
  });
}

// Chiqish tugmasi
const adminLogoutBtn = document.getElementById("adminLogoutBtn");
if (adminLogoutBtn) {
  adminLogoutBtn.addEventListener("click", () => {
    DB.logoutAdmin(); 
    location.reload();
  });
}

const form = document.getElementById("productForm");
const formTitle = document.getElementById("formTitle");
const resetBtn = document.getElementById("resetBtn");
const search = document.getElementById("searchAdmin");
const fileInp = document.getElementById("productFileInp");
const urlInp = document.getElementById("productUrlInp");
const imgPreview = document.getElementById("imagePreview");
const imgPreviewCont = document.getElementById("imagePreviewContainer");

let uploadedBase64 = ""; // Tanlangan rasm faylining base64 kodi saqlanadi

// Galereyadan rasm tanlanganda uni render qilish va Base64 ga o'girish
if (fileInp) {
  fileInp.addEventListener("change", function(e) {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function(event) {
        uploadedBase64 = event.target.result;
        if(urlInp) urlInp.value = ""; // Agar fayl tanlansa, URL maydoni tozalanadi
        if(imgPreview) imgPreview.src = uploadedBase64;
        if(imgPreviewCont) imgPreviewCont.style.display = "block";
      };
      reader.readAsDataURL(file);
    }
  });
}

// Agar URL kiritilsa preview ko'rsatish
if (urlInp) {
  urlInp.addEventListener("input", function(e) {
    if(e.target.value.trim()) {
      uploadedBase64 = ""; // Fayl tozalab yuboriladi
      if(fileInp) fileInp.value = "";
      if(imgPreview) imgPreview.src = e.target.value.trim();
      if(imgPreviewCont) imgPreviewCont.style.display = "block";
    }
  });
}

function fmt(n){ return Number(n).toLocaleString('uz-UZ'); }

// Barcha bo'limlarni yangilash
function renderAll(){
  renderStats();
  renderList();
  renderOrders();
  renderUsers();
}

// 1. Statistika raqamlari
function renderStats(){
  const p = document.getElementById("statProducts");
  const u = document.getElementById("statUsers");
  const o = document.getElementById("statOrders");
  
  if(p) p.textContent = DB.getProducts().length;
  if(u) u.textContent = DB.getUsers().length;
  if(o) o.textContent = DB.getOrders ? DB.getOrders().length : 0;
}

// 2. Mahsulotlar ro'yxatini chiqarish
function renderList(){
  const listWrap = document.getElementById("adminProducts");
  if(!listWrap) return;

  const productsList = DB.getProducts();
  const q = search && search.value ? search.value.toLowerCase().trim() : "";
  const filtered = productsList.filter(p =>
    !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
  );

  if(!filtered.length){
    listWrap.innerHTML = `<div style="padding:15px; color:var(--muted); font-size:14px; text-align:center;">Mahsulotlar topilmadi.</div>`;
    return;
  }

  listWrap.innerHTML = filtered.map(p => `
    <div style="display:flex; justify-content:space-between; align-items:center; padding:12px; background:var(--bg-2); border:1px solid var(--border); border-radius:8px; gap:15px;">
      <div style="display:flex; align-items:center; gap:12px;">
        <img src="${p.image}" alt="${p.name}" style="width:45px; height:45px; object-fit:cover; border-radius:6px;" onerror="this.src='https://placehold.co/100/171821/d4af37?text=•'">
        <div>
          <h4 style="margin:0; font-size:14px; color:var(--text);">${escapeHtml(p.name)}</h4>
          <span style="font-size:12px; color:var(--muted);">${p.category} | <strong style="color:var(--primary);">${fmt(p.price)} so'm</strong></span>
        </div>
      </div>
      <div style="display:flex; gap:6px;">
        <button type="button" onclick="window.editProduct('${p.id}')" style="background:var(--surface); border:1px solid var(--border); color:var(--primary); padding:5px 10px; border-radius:6px; cursor:pointer; font-size:12px;">✏️</button>
        <button type="button" onclick="window.deleteProduct('${p.id}')" style="background:var(--surface); border:1px solid var(--border); color:var(--danger); padding:5px 10px; border-radius:6px; cursor:pointer; font-size:12px;">🗑️</button>
      </div>
    </div>
  `).join("");
}

// 3. Foydalanuvchilar ro'yxati (YANGI/TUZATILDI)
function renderUsers(){
  const usersWrap = document.getElementById("adminUsers");
  if(!usersWrap) return;

  const users = DB.getUsers ? DB.getUsers() : [];
  if(!users.length){
    usersWrap.innerHTML = `<div style="padding:15px; color:var(--muted); font-size:14px; text-align:center;">Ro'yxatdan o'tgan mijozlar yo'q.</div>`;
    return;
  }

  usersWrap.innerHTML = users.map(u => `
    <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 15px; background:var(--bg-2); border:1px solid var(--border); border-radius:8px;">
      <div>
        <strong style="font-size:14px; color:var(--text);">${escapeHtml(u.name)}</strong>
        <div style="font-size:12px; color:var(--muted); margin-top:2px;">📞 ${escapeHtml(u.phone)}</div>
      </div>
      <span style="font-size:11px; background:var(--primary-soft); color:var(--primary); padding:3px 8px; border-radius:20px; border:1px solid var(--primary);">Mijoz</span>
    </div>
  `).join("");
}

// 4. Buyurtmalar ro'yxati
function renderOrders(){
  const ordersWrap = document.getElementById("adminOrders");
  if(!ordersWrap) return;

  const orders = DB.getOrders ? DB.getOrders() : [];
  if(!orders.length){
    ordersWrap.innerHTML = `<div style="padding:15px; color:var(--muted); font-size:14px; text-align:center;">Hozircha buyurtmalar yo'q.</div>`;
    return;
  }

  ordersWrap.innerHTML = orders.map(o => {
    const itemsHtml = o.items ? o.items.map(i => `• ${escapeHtml(i.name)} (${i.qty} ta)`).join("<br>") : "Mahsulotlar yo'q";
    return `
      <div style="padding:15px; background:var(--bg-2); border:1px solid var(--border); border-radius:10px; display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border); padding-bottom:8px; align-items:center;">
          <strong style="color:var(--success); font-size:14px;">ID: ${o.id}</strong>
          <span style="font-size:12px; color:var(--muted);">${o.date || 'Yangi'}</span>
        </div>
        <div style="font-size:13px; line-height:1.6;">
          <p>👤 <strong>Mijoz:</strong> ${escapeHtml(o.name)}</p>
          <p>📞 <strong>Tel:</strong> ${escapeHtml(o.phone)}</p>
          <p>📍 <strong>Manzil:</strong> ${escapeHtml(o.address)}</p>
          ${o.comment ? `<p>💬 <strong>Izoh:</strong> <i>${escapeHtml(o.comment)}</i></p>` : ''}
          <div style="margin-top:8px; padding:8px; background:var(--bg); border-radius:6px; font-size:12px;">
            <strong>Savat:</strong><br>${itemsHtml}
          </div>
          <p style="margin-top:8px; font-size:14px;">💵 <strong>Jami:</strong> <span style="color:var(--primary); font-weight:700;">${fmt(o.total || 0)} so'm</span></p>
        </div>
      </div>
    `;
  }).join("");
}

// Qidiruv ishlashi
if (search) {
  search.addEventListener("input", renderList);
}

// Formani tozalash
function resetForm(){
  if(!form) return;
  form.reset();
  uploadedBase64 = "";
  if(document.getElementById("productIdField")) document.getElementById("productIdField").value = "";
  if(imgPreviewCont) imgPreviewCont.style.display = "none";
  if(imgPreview) imgPreview.src = "";
  if(formTitle) formTitle.textContent = "Yangi mahsulot qo'shish";
  if(document.getElementById("saveBtn")) document.getElementById("saveBtn").textContent = "Saqlash";
}
if(resetBtn) resetBtn.addEventListener("click", resetForm);

// Tahrirlash mantiqi (Global window obyektiga ulanadi)
window.editProduct = function(id){
  const p = DB.getProducts().find(x => x.id===id);
  if(!p || !form) return;
  
  document.getElementById("productIdField").value = p.id;
  form.elements.name.value = p.name;
  form.elements.price.value = p.price;
  form.elements.category.value = p.category;
  form.elements.description.value = p.description;
  
  if (urlInp) urlInp.value = p.image.startsWith("data:") ? "" : p.image;
  uploadedBase64 = p.image.startsWith("data:") ? p.image : "";
  
  if(imgPreview) imgPreview.src = p.image;
  if(imgPreviewCont) imgPreviewCont.style.display = "block";
  
  if(formTitle) formTitle.textContent = "Mahsulotni tahrirlash";
  if(document.getElementById("saveBtn")) document.getElementById("saveBtn").textContent = "Yangilash";
  window.scrollTo({top:0, behavior:"smooth"});
}

// O'chirish mantiqi
window.deleteProduct = function(id){
  if(!confirm("Mahsulotni o'chirishni tasdiqlaysizmi?")) return;
  DB.deleteProduct(id);
  showToast("Mahsulot o'chirildi", "success");
  renderAll();
}

// Forma topshirilganda qo'shish/yangilash
if (form) {
  form.addEventListener("submit", e => {
    e.preventDefault();
    const fd = new FormData(form);
    
    // Rasm fayldan olingan bo'lsa Base64 qo'yiladi, aks holda URL kiritilgan maydon olinadi
    let finalImage = uploadedBase64 || (urlInp ? urlInp.value.trim() : "");
    
    if(!finalImage) {
      return showToast("Iltimos, mahsulot rasmini yuklang yoki URL kiriting!", "error");
    }

    const data = {
      name: fd.get("name").trim(),
      price: Number(fd.get("price")),
      category: fd.get("category"),
      image: finalImage,
      description: fd.get("description").trim(),
    };

    const productId = document.getElementById("productIdField").value;

    if(productId){
      DB.updateProduct(productId, data);
      showToast("Mahsulot yangilandi!", "success");
    } else {
      DB.addProduct(data);
      showToast("Mahsulot muvaffaqiyatli qo'shildi!", "success");
    }
    
    resetForm();
    renderAll();
  });
}

function escapeHtml(str) {
  if(!str) return '';
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function showToast(msg, type="success") {
  const t = document.getElementById("toast");
  if(!t) { alert(msg); return; }
  t.textContent = msg;
  t.className = "toast show " + type;
  setTimeout(() => t.classList.remove("show"), 3000);
}