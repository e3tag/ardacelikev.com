const canvas = document.getElementById('canvas-bg');
const ctx = canvas.getContext('2d');
let particles = [];

function init() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    particles = [];
    for(let i = 0; i < 60; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            size: Math.random() * 2
        });
    }
}

function animate() {
    ctx.clearRect(0,0,canvas.width, canvas.height);
    const color = document.body.classList.contains('dark-mode') ? '255, 255, 255' : '0, 0, 0';
    
    particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if(p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if(p.y < 0 || p.y > canvas.height) p.vy *= -1;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
        ctx.fillStyle = `rgba(${color}, 0.2)`;
        ctx.fill();
    });
    requestAnimationFrame(animate);
}

// UI Mantığı
const toggleSidebar = () => document.getElementById('sidebar').classList.toggle('open');

const switchTheme = () => {
    const isDark = document.body.classList.toggle('dark-mode');
    document.body.classList.toggle('light-mode');
    // Tema değişiminde ikon güncelleme
    document.querySelector('.theme-switch-btn').innerHTML = isDark ? 
        '<i class="fa-solid fa-moon"></i> Görünümü Değiştir' : 
        '<i class="fa-solid fa-sun"></i> Görünümü Değiştir';
};

function changeView(type) {
    const wrapper = document.getElementById('app-wrapper');
    if(type === 'mobile') {
        wrapper.style.maxWidth = '420px';
        wrapper.style.margin = '100px auto';
        wrapper.style.border = '12px solid #334155';
        wrapper.style.borderRadius = '30px';
        wrapper.style.boxShadow = '0 50px 100px rgba(0,0,0,0.5)';
    } else {
        wrapper.style.maxWidth = '100%';
        wrapper.style.margin = '0';
        wrapper.style.border = 'none';
    }
}

function filterWorks(category) {
    // Burada admin panelinden gelecek filtreleme mantığı çalışacak
    console.log("Filtrelenen kategori:", category);
    const btns = document.querySelectorAll('.mega-btn');
    btns.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

window.onload = () => { init(); animate(); };
window.onresize = init;

/* ===============================
   ADMIN VERİLERİNİ AL
================================ */

let projects = JSON.parse(localStorage.getItem("projects")) || [];
let categories = JSON.parse(localStorage.getItem("categories")) || [];

/* ===============================
   KATEGORİ BUTONLARI
================================ */

const categoryBox = document.getElementById("category-filters");
const gallery = document.getElementById("project-gallery");

function renderCategories() {
  categoryBox.innerHTML = `
    <button class="mega-btn active" onclick="filterWorks('all', this)">Tümü</button>
  `;

  categories.forEach(cat => {
    categoryBox.innerHTML += `
      <button class="mega-btn" onclick="filterWorks('${cat}', this)">${cat}</button>
    `;
  });
}

renderCategories();

/* ===============================
   PROJELERİ GÖSTER
================================ */

function renderProjects(filter = "all") {
  gallery.innerHTML = "";

  projects
    .filter(p => p.publish)
    .filter(p => filter === "all" || p.category === filter)
    .sort((a, b) => a.order - b.order)
    .forEach((p, i) => {
      gallery.innerHTML += `
        <div class="project-card" onclick="openPopup(${i})">
          <div class="card-img" style="background-image:url('${p.images[0]}')"></div>
          <h3>${p.title}</h3>
          <p>${p.desc}</p>
          <small>${p.category} • ${p.date}</small>
        </div>
      `;
    });
}

renderProjects();

/* ===============================
   FİLTRELEME
================================ */

function filterWorks(cat, btn) {
  document.querySelectorAll(".mega-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderProjects(cat);
}

/* ===============================
   POPUP + SLIDER
================================ */

const popup = document.createElement("div");
popup.id = "projectPopup";
popup.style.cssText = `
  position:fixed; inset:0; background:rgba(0,0,0,.8);
  display:none; align-items:center; justify-content:center;
  z-index:9999;
`;
document.body.appendChild(popup);

let slideIndex = 0;
let currentImages = [];

function openPopup(i) {
  const p = projects.filter(x => x.publish)[i];
  currentImages = p.images;
  slideIndex = 0;

  popup.innerHTML = `
    <div style="background:#0f172a;padding:30px;max-width:700px;width:90%;border-radius:14px;position:relative">
      <span onclick="closePopup()" style="position:absolute;top:10px;right:15px;font-size:24px;cursor:pointer">×</span>
      <h2>${p.title}</h2>
      <img id="slideImg" src="${currentImages[0]}" style="width:100%;border-radius:10px;margin:15px 0">
      <div style="text-align:center">
        <button onclick="prevSlide()">‹</button>
        <button onclick="nextSlide()">›</button>
      </div>
      <p>${p.desc}</p>
      <small>${p.category} • ${p.date}</small>
    </div>
  `;

  popup.style.display = "flex";
}

function closePopup() {
  popup.style.display = "none";
}

function nextSlide() {
  slideIndex = (slideIndex + 1) % currentImages.length;
  document.getElementById("slideImg").src = currentImages[slideIndex];
}

function prevSlide() {
  slideIndex = (slideIndex - 1 + currentImages.length) % currentImages.length;
  document.getElementById("slideImg").src = currentImages[slideIndex];
}

