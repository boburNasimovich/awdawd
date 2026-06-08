const tabs = document.querySelectorAll(".auth-tab");
const forms = {
  register: document.getElementById("registerForm"),
  login: document.getElementById("loginForm"),
};

function switchTab(name){
  tabs.forEach(t => t.classList.toggle("active", t.dataset.tab===name));
  Object.entries(forms).forEach(([k,f]) => f.classList.toggle("active", k===name));
}
tabs.forEach(t => t.addEventListener("click", () => switchTab(t.dataset.tab)));
document.querySelectorAll("[data-switch]").forEach(a => {
  a.addEventListener("click", e => { e.preventDefault(); switchTab(a.dataset.switch); });
});

forms.register.addEventListener("submit", e => {
  e.preventDefault();
  const fd = new FormData(forms.register);
  const name = fd.get("name").trim();
  const phone = fd.get("phone").trim();
  if(name.length < 2) return showToast("Ismni to'g'ri kiriting", "error");
  if(!/^\+?\d{9,15}$/.test(phone)) return showToast("Telefon raqam noto'g'ri", "error");
  try{
    const user = DB.registerUser(name, phone);
    DB.setCurrentUser(user);
    showToast("Muvaffaqiyatli ro'yxatdan o'tdingiz!", "success");
    setTimeout(()=> location.href = "index.html", 800);
  }catch(err){ showToast(err.message, "error"); }
});

forms.login.addEventListener("submit", e => {
  e.preventDefault();
  const phone = new FormData(forms.login).get("phone").trim();
  try{
    const user = DB.loginUser(phone);
    DB.setCurrentUser(user);
    showToast("Xush kelibsiz, " + user.name + "!", "success");
    setTimeout(()=> location.href = "index.html", 700);
  }catch(err){ showToast(err.message, "error"); }
});

if(DB.currentUser()) location.href = "index.html";