/* =====================
   AUTH
===================== */

const USERNAME = "admin";
let password = localStorage.getItem("adminPass") || "1234";

const loginBox = document.getElementById("loginBox");
const panel = document.getElementById("panel");

function goHome() {
  window.location.href = "../index.html";
}

function login() {
  const u = loginUser.value;
  const p = loginPass.value;

  if (u === USERNAME && p === password) {
    loginBox.style.display = "none";
    panel.classList.remove("hidden");
    init();
  } else {
    loginError.innerText = "Hatalı giriş";
  }
}

function logout() {
  location.reload();
}

/* =====================
   DATA
===================== */

let projects = JSON.parse(localStorage.getItem("projects")) || [];
let categories = JSON.parse(localStorage.getItem("categories")) || [
  "Prefabrik",
  "Celik",
  "Demir"
];

let editIndex = null;

/* =====================
   INIT
===================== */

function init() {
  renderCategories();
  renderProjects();
  updateStats();
  showSection("dashboard");
}

function showSection(id) {
  document.querySelectorAll("section").forEach(s => s.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}

/* =====================
   STATS
===================== */

function updateStats() {
  statProject.innerText = projects.length;
  statLive.innerText = projects.filter(p => p.publish).length;
  statDraft.innerText = projects.filter(p => !p.publish).length;
}

/* =====================
   CATEGORIES
===================== */

function renderCategories() {
  categoryList.innerHTML = "";
  pCategory.innerHTML = "";

  categories.forEach((cat, i) => {
    categoryList.innerHTML += `
      <li>
        ${cat}
        <button onclick="deleteCategory(${i})">Sil</button>
      </li>
    `;
    pCategory.innerHTML += `<option>${cat}</option>`;
  });

  save();
}

function addCategory() {
  if (!newCategory.value.trim()) return;
  categories.push(newCategory.value.trim());
  newCategory.value = "";
  renderCategories();
}

function deleteCategory(i) {
  categories.splice(i, 1);
  renderCategories();
}

/* =====================
   PROJECTS
===================== */

function saveProject() {
  const images = pImages.value
    .split("\n")
    .map(x => x.trim())
    .filter(x => x);

  const data = {
    title: pTitle.value,
    desc: pDesc.value,
    category: pCategory.value,
    images,
    publish: pPublish.checked,
    date: new Date().toLocaleString(),
    order: Date.now()
  };

  if (!data.title || images.length === 0) {
    alert("Başlık ve en az 1 görsel gerekli");
    return;
  }

  if (editIndex !== null) {
    projects[editIndex] = { ...projects[editIndex], ...data };
    editIndex = null;
  } else {
    projects.push(data);
  }

  resetForm();
  save();
  renderProjects();
  updateStats();
}

function renderProjects() {
  projectList.innerHTML = "";

  projects
    .sort((a, b) => a.order - b.order)
    .forEach((p, i) => {
      projectList.innerHTML += `
        <div class="item">
          <div>
            <b>${p.title}</b><br>
            <small>${p.category} • ${p.date}</small><br>
            <small>${p.publish ? "YAYINDA" : "TASLAK"}</small>
          </div>
          <div class="actions">
            <button onclick="moveUp(${i})">↑</button>
            <button onclick="moveDown(${i})">↓</button>
            <button onclick="editProject(${i})">Düzenle</button>
            <button onclick="deleteProject(${i})">Sil</button>
          </div>
        </div>
      `;
    });
}

function editProject(i) {
  const p = projects[i];
  editIndex = i;

  pTitle.value = p.title;
  pDesc.value = p.desc;
  pCategory.value = p.category;
  pImages.value = p.images.join("\n");
  pPublish.checked = p.publish;

  showSection("projects");
}

function deleteProject(i) {
  if (!confirm("Silinsin mi?")) return;
  projects.splice(i, 1);
  save();
  renderProjects();
  updateStats();
}

function moveUp(i) {
  if (i === 0) return;
  [projects[i - 1], projects[i]] = [projects[i], projects[i - 1]];
  save();
  renderProjects();
}

function moveDown(i) {
  if (i === projects.length - 1) return;
  [projects[i + 1], projects[i]] = [projects[i], projects[i + 1]];
  save();
  renderProjects();
}

function resetForm() {
  pTitle.value = "";
  pDesc.value = "";
  pImages.value = "";
  pPublish.checked = false;
  editIndex = null;
}

/* =====================
   PASSWORD
===================== */

function changePassword() {
  if (oldPass.value !== password) {
    passMsg.innerText = "Eski şifre yanlış";
    return;
  }
  password = newPass.value;
  localStorage.setItem("adminPass", password);
  passMsg.innerText = "Şifre değiştirildi";
}

/* =====================
   SAVE
===================== */

function save() {
  localStorage.setItem("projects", JSON.stringify(projects));
  localStorage.setItem("categories", JSON.stringify(categories));
}
