// ==========================================================================
// app.js — CHINMARKET Mijoz paneli, Qidiruv tizimi va Savat mantiqi
// ==========================================================================

// Foydalanuvchini tekshirish (Null bo'lsa xato bermasligi uchun)
const user = DB.currentUser();
const userBadge = document.getElementById("userBadge");
if (userBadge) {
  userBadge.textContent = user ? "👤 " + user.name : "👤 Mehmon";
}

const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    DB.logout(); 
    location.href = "login.html";
  });
}

let activeCategory = "Hammasi";
let modalProduct = null;
let modalQty = 1;

function fmt(n){ return Number(n).toLocaleString('uz-UZ'); }

// QIDIRUV: Input elementini tinglash
const searchInput = document.getElementById("searchProduct");
if (searchInput) {
  searchInput.addEventListener("input", () => {
    renderProducts(); // Har bir harf yozilganda ro'yxatni filtrlab yangilaydi
  });
}

function renderFilters(){
  const bar = document.getElementById("filterBar");
  if (!bar) return;
  const cats = ["Hammasi", ...new Set(DB.getProducts().map(p=>p.category))];
  bar.innerHTML = cats.map(c =>
    `<button class="filter-chip ${c===activeCategory?'active':''}" data-cat="${c}">${c}</button>`
  ).join("");
  bar.querySelectorAll(".filter-chip").forEach(btn => {
    btn.addEventListener("click", () => { 
      activeCategory = btn.dataset.cat; 
      renderFilters(); 
      renderProducts(); 
    });
  });
}

function renderProducts(){
  const grid = document.getElementById("productsGrid");
  if (!grid) return;

  // 1. Kategoriya bo'yicha saralash
  let list = DB.getProducts().filter(p => activeCategory==="Hammasi" || p.category===activeCategory);
  
  // 2. Qidiruv so'zi bo'yicha saralash (Nomi yoki Tavsifida bo'lsa)
  const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
  if (query) {
    list = list.filter(p => 
      p.name.toLowerCase().includes(query) || 
      p.description.toLowerCase().includes(query)
    );
  }

  if(!list.length){
    grid.innerHTML = `<div class="empty-state">Mahsulot topilmadi yoki hozircha yo'q.</div>`;
    return;
  }
  
  grid.innerHTML = list.map(p => `
    <div class="product-card" data-id="${p.id}">
      <div class="pc-img">
        <span class="pc-cat">${p.category}</span>
        <img src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.src='https://placehold.co/600/171821/d4af37?text=LUXORA'">
      </div>
      <div class="pc-body">
        <h4>${escapeHtml(p.name)}</h4>
        <p class="pc-desc">${escapeHtml(p.description)}</p>
        <div class="pc-foot">
          <span class="pc-price">${fmt(p.price)} so'm</span>
          <button class="pc-btn add-cart" data-id="${p.id}" title="Savatga qo'shish">+</button>
        </div>
      </div>
    </div>
  `).join("");
  
  // Kartochka bosilganda Modal oynani ochish
  grid.querySelectorAll(".product-card").forEach(card => {
    card.addEventListener("click", e => {
      if(e.target.classList.contains("add-cart")) return;
      openProduct(card.dataset.id);
    });
  });

  // Katta + tugmasi bosilganda savatga tezkor qo'shish
  grid.querySelectorAll(".add-cart").forEach(btn => {
    btn.addEventListener("click", e => {
      e.stopPropagation();
      addToCart(btn.dataset.id, 1);
    });
  });
}

/* ===== Product modal ===== */
function openProduct(id){
  const p = DB.getProducts().find(x => x.id===id);
  if(!p) return;
  modalProduct = p; 
  modalQty = 1;
  const pmGrid = document.getElementById("pmGrid");
  if(!pmGrid) return;
  
  pmGrid.innerHTML = `
    <div class="pm-img"><img src="${p.image}" alt="${escapeHtml(p.name)}" onerror="this.src='https://placehold.co/600/171821/d4af37?text=LUXORA'"></div>
    <div class="pm-info">
      <span class="pm-cat">${p.category}</span>
      <h2>${escapeHtml(p.name)}</h2>
      <div class="pm-price">${fmt(p.price)} so'm</div>
      <p class="pm-desc">${escapeHtml(p.description)}</p>
      <div class="pm-actions">
        <div class="qty">
          <button id="qMinus">−</button><span id="qVal">1</span><button id="qPlus">+</button>
        </div>
        <button class="btn-primary" id="pmAdd">Savatga qo'shish</button>
        <button class="btn-ghost" id="pmBuy">Hozir sotib olish</button>
      </div>
    </div>`;
    
  document.getElementById("qMinus").onclick = () => { modalQty = Math.max(1, modalQty-1); document.getElementById("qVal").textContent = modalQty; };
  document.getElementById("qPlus").onclick = () => { modalQty++; document.getElementById("qVal").textContent = modalQty; };
  document.getElementById("pmAdd").onclick = () => { addToCart(p.id, modalQty); closeModal("productModal"); };
  document.getElementById("pmBuy").onclick = () => { addToCart(p.id, modalQty, true); closeModal("productModal"); openCart(); };
  openModal("productModal");
}

/* ===== Cart ===== */
function getCart(){ return DB.getCart(); }
function saveCart(c){ DB.saveCart(c); updateCartCount(); }

function updateCartCount(){
  const countEl = document.getElementById("cartCount");
  if (!countEl) return;
  const c = getCart().reduce((s,i)=>s+i.qty, 0);
  countEl.textContent = c;
}

function addToCart(id, qty, silent){
  const p = DB.getProducts().find(x => x.id===id);
  if(!p) return;
  const cart = getCart();
  const existing = cart.find(c => c.id===id);
  if(existing) {
    existing.qty += qty;
  } else {
    cart.push({ id:p.id, name:p.name, price:p.price, image:p.image, qty });
  }
  saveCart(cart);
  if(!silent) showToast(`${p.name} savatga qo'shildi`, "success");
}

function removeFromCart(id){
  saveCart(getCart().filter(c => c.id !== id));
  renderCart();
}

function renderCart(){
  const items = getCart();
  const wrap = document.getElementById("cartItems");
  if(!wrap) return;
  if(!items.length){
    wrap.innerHTML = `<div class="empty-state">Savatingiz bo'sh</div>`;
    const totalEl = document.getElementById("cartTotal");
    if(totalEl) totalEl.textContent = "0";
    return;
  }
  wrap.innerHTML = items.map(i => `
    <div class="cart-item">
      <img src="${i.image}" alt="${escapeHtml(i.name)}" onerror="this.src='https://placehold.co/120/171821/d4af37?text=•'">
      <div class="ci-info">
        <h5>${escapeHtml(i.name)}</h5>
        <span>${i.qty} × ${fmt(i.price)} so'm</span>
      </div>
      <button class="ci-remove" data-id="${i.id}" title="O'chirish">✕</button>
    </div>
  `).join("");
  wrap.querySelectorAll(".ci-remove").forEach(b => b.addEventListener("click", () => removeFromCart(b.dataset.id)));
  
  const totalEl = document.getElementById("cartTotal");
  if(totalEl) {
    totalEl.textContent = fmt(items.reduce((s,i)=>s+i.price*i.qty, 0));
  }
}

function openCart(){ renderCart(); openModal("cartModal"); }
const cartBtn = document.getElementById("cartBtn");
if (cartBtn) cartBtn.addEventListener("click", openCart);

/* ===== Checkout ===== */
const checkoutBtn = document.getElementById("checkoutBtn");
if (checkoutBtn) {
  checkoutBtn.addEventListener("click", () => {
    if(!getCart().length) return showToast("Avval mahsulot tanlang", "error");
    closeModal("cartModal");
    const f = document.getElementById("checkoutForm");
    if (f && user) {
      f.elements.name.value = user.name || "";
      f.elements.phone.value = user.phone || "";
    }
    openModal("checkoutModal");
  });
}

const checkoutForm = document.getElementById("checkoutForm");
if (checkoutForm) {
  checkoutForm.addEventListener("submit", async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const order = {
      userId: user ? user.id : "guest",
      name: fd.get("name").trim(),
      phone: fd.get("phone").trim(),
      address: fd.get("address").trim(),
      comment: fd.get("comment") ? fd.get("comment").trim() : "",
      items: getCart(),
    };
    if(!order.items.length) return showToast("Savat bo'sh", "error");
    if(!order.name || !order.phone || !order.address) return showToast("Majburiy maydonlarni to'ldiring", "error");

    const btn = e.target.querySelector("button[type=submit]");
    if(btn) { btn.disabled = true; btn.textContent = "Yuborilmoqda..."; }
    
    try{
      const saved = DB.saveOrder(order);
      await sendTelegramOrder(saved);
      saveCart([]);
      closeModal("checkoutModal");
      showToast("✓ Buyurtmangiz qabul qilindi!", "success");
      e.target.reset();
    }catch(err){
      showToast("Xato: " + err.message, "error");
    }finally{
      if(btn) { btn.disabled = false; btn.textContent = "Buyurtmani yuborish"; }
    }
  });
}

/* ===== Modal helpers ===== */
function openModal(id){ 
  const el = document.getElementById(id);
  if(el) { el.classList.add("open"); document.body.style.overflow="hidden"; }
}
function closeModal(id){ 
  const el = document.getElementById(id);
  if(el) { el.classList.remove("open"); document.body.style.overflow=""; }
}
document.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", () => {
  el.closest(".modal").classList.remove("open"); document.body.style.overflow="";
}));
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal.open").forEach(m => m.classList.remove("open"));
    document.body.style.overflow = "";
  }
});

/* Smooth scroll */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener("click", e => {
    const id = a.getAttribute("href").slice(1);
    const el = document.getElementById(id);
    if(el){ e.preventDefault(); el.scrollIntoView({behavior:"smooth", block:"start"}); }
  });
});

// HTML yuklanganda ishlash tartibi (Dastlabki ishga tushirish)
renderFilters();
renderProducts();
updateCartCount();