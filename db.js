// LUXORA — shared client-side "database" (localStorage)

// DIQQAT: Front-end kodda tokenlarni saqlash faqat o'quv yoki kichik loyihalar uchun!
const TELEGRAM_BOT_TOKEN = "8213253823:AAESS8i7BT3nyRRed96wZtQRxeIZz2hyV28";
const TELEGRAM_CHAT_ID = "6411305064";
const ADMIN_PASSWORD = "admin123";

const DB = {
  // Products
  getProducts(){
    const raw = localStorage.getItem("lux_products");
    if(raw) return JSON.parse(raw);
    const seed = SEED_PRODUCTS;
    localStorage.setItem("lux_products", JSON.stringify(seed));
    return seed;
  },
  saveProducts(list){ localStorage.setItem("lux_products", JSON.stringify(list)); },
  addProduct(p){
    const list = DB.getProducts();
    p.id = "p_" + Date.now();
    list.unshift(p);
    DB.saveProducts(list);
    return p;
  },
  updateProduct(id, patch){
    const list = DB.getProducts().map(p => p.id===id ? {...p, ...patch} : p);
    DB.saveProducts(list);
  },
  deleteProduct(id){
    DB.saveProducts(DB.getProducts().filter(p => p.id !== id));
  },

  // Users
  getUsers(){ return JSON.parse(localStorage.getItem("lux_users") || "[]"); },
  saveUsers(list){ localStorage.setItem("lux_users", JSON.stringify(list)); },
  registerUser(name, phone){
    const users = DB.getUsers();
    if(users.find(u => u.phone === phone)) throw new Error("Bu raqam allaqachon ro'yxatdan o'tgan");
    const user = { id:"u_"+Date.now(), name, phone, createdAt: Date.now() };
    users.push(user);
    DB.saveUsers(users);
    return user;
  },
  loginUser(phone){
    const u = DB.getUsers().find(u => u.phone === phone);
    if(!u) throw new Error("Foydalanuvchi topilmadi. Avval ro'yxatdan o'ting");
    return u;
  },
  currentUser(){ return JSON.parse(localStorage.getItem("lux_current_user") || "null"); },
  setCurrentUser(u){ localStorage.setItem("lux_current_user", JSON.stringify(u)); },
  logout(){ localStorage.removeItem("lux_current_user"); },

  // Orders
  getOrders(){ return JSON.parse(localStorage.getItem("lux_orders") || "[]"); },
  saveOrder(order){
    const list = DB.getOrders();
    order.id = "o_" + Date.now();
    order.createdAt = Date.now();
    list.unshift(order);
    localStorage.setItem("lux_orders", JSON.stringify(list));
    return order;
  },

  // Cart
  getCart(){ return JSON.parse(localStorage.getItem("lux_cart") || "[]"); },
  saveCart(c){ localStorage.setItem("lux_cart", JSON.stringify(c)); },

  // Admin session
  isAdmin(){ return sessionStorage.getItem("lux_admin") === "1"; },
  loginAdmin(pw){ if(pw === ADMIN_PASSWORD){ sessionStorage.setItem("lux_admin","1"); return true; } return false; },
  logoutAdmin(){ sessionStorage.removeItem("lux_admin"); },
};

// Global yordamchi funksiyalar (boshqa fayllar ham muammosiz ishlashi uchun)
function escapeHtml(s){
  return String(s||"").replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}

function showToast(msg, type=""){
  const t = document.getElementById("toast");
  if(!t) return alert(msg);
  t.className = "toast " + type;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(()=>t.classList.remove("show"), 3200);
}

async function sendTelegramOrder(order){
  const items = order.items.map(i =>
    `• ${i.name} × ${i.qty} = ${(i.price*i.qty).toLocaleString('uz-UZ')} so'm`
  ).join("\n");

  const total = order.items.reduce((s,i)=>s+i.price*i.qty,0);

  const text =
`🛍 <b>YANGI BUYURTMA — LUXORA</b>

👤 <b>Mijoz:</b> ${escapeHtml(order.name)}
📞 <b>Telefon:</b> ${escapeHtml(order.phone)}
📍 <b>Manzil:</b> ${escapeHtml(order.address)}
${order.comment ? `📝 <b>Izoh:</b> ${escapeHtml(order.comment)}\n` : ''}
🛒 <b>Mahsulotlar:</b>
${items}

💰 <b>Jami:</b> ${total.toLocaleString('uz-UZ')} so'm
🆔 Buyurtma: <code>${order.id}</code>
🕒 ${new Date().toLocaleString('uz-UZ')}`;

  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
  const res = await fetch(url, {
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text,
      parse_mode:"HTML"
    })
  });
  const data = await res.json();
  if(!data.ok) throw new Error(data.description || "Telegramga yuborishda xato");
  return data;
}

const SEED_PRODUCTS = [
  {id:"p_1", name:"Premium Smart Soat", price:1850000, category:"Elektronika", image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800", description:"Zamonaviy dizayn, AMOLED ekran, suvga chidamli, salomatlik sensorlari va 14 kungacha batareya quvvati bilan."},
  {id:"p_2", name:"Bezsimli quloqchin Pro", price:780000, category:"Elektronika", image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800", description:"Aktiv shovqinni bostirish, kristal toza ovoz va 30 soatlik avtonom ish vaqti."},
  {id:"p_3", name:"Premium teri sumka", price:1290000, category:"Aksessuar", image:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800", description:"Italiyalik teridan tikilgan, qo'lda ishlangan. Har kungi va rasmiy uslublarga mos."},
  {id:"p_4", name:"Klassik quyosh ko'zoynak", price:520000, category:"Aksessuar", image:"https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800", description:"UV400 himoya, yengil titanium ramka, polarizatsiyalangan linzalar."},
  {id:"p_5", name:"Mini portativ kolonka", price:640000, category:"Elektronika", image:"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800", description:"360° atrofli ovoz, IPX7 suv himoyasi, 24 soat musiqa, Bluetooth 5.3."},
  {id:"p_6", name:"Minimalist devor soati", price:380000, category:"Uy-ro'zg'or", image:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800", description:"Skandinaviya uslubi, ovozsiz mexanizm, har qanday interyerga mos keladi."},
  {id:"p_7", name:"Sport oyoq kiyim", price:980000, category:"Sport", image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800", description:"Engil, nafas oluvchi, professional yugurish uchun ideal poyabzal."},
  {id:"p_8", name:"Aromaterapiya diffuzori", price:340000, category:"Uy-ro'zg'or", image:"https://images.unsplash.com/photo-1602928298849-325cec8771c0?w=800", description:"Ultratovushli, LED rangli yoritgich bilan. Uyingizga osoyishtalik bag'ishlaydi."},
];