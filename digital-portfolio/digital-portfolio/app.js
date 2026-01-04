/* ---------------- NAVIGATION ---------------- */
let currentSection = "home";

function showSection(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  if (id === "home" || id === "contact") {
    document.getElementById(id).classList.add("active");
    currentSection = id;
  } else {
    document.getElementById("blogTemplate").classList.add("active");
    document.getElementById("sectionTitle").innerText = id.replace(/^\w/, c => c.toUpperCase());
    currentSection = id;
    loadPosts();
  }
}

/* ---------------- QUILL ---------------- */
const quill = new Quill('#editor', {
  theme: 'snow'
});

/* ---------------- POSTS ---------------- */
function getKey() {
  return "posts_" + currentSection;
}

function loadPosts() {
  const posts = JSON.parse(localStorage.getItem(getKey())) || [];
  const container = document.getElementById("posts");
  container.innerHTML = "";

  if (posts.length === 0) {
    container.innerHTML = "<p>No posts yet…</p>";
  }

  posts.reverse().forEach((p, i) => {
    const div = document.createElement("div");
    div.className = "post";
    div.innerHTML = `<h3>${p.title}</h3>${p.content}
      <button onclick="deletePost(${i})">Delete</button>`;
    container.appendChild(div);
  });
}

function publishPost() {
  const title = document.getElementById("postTitle").value;
  const content = quill.root.innerHTML;
  if (!title || !content) return;

  const posts = JSON.parse(localStorage.getItem(getKey())) || [];
  posts.push({ title, content });
  localStorage.setItem(getKey(), JSON.stringify(posts));
  quill.setText("");
  document.getElementById("postTitle").value = "";
  loadPosts();
}

function deletePost(index) {
  const posts = JSON.parse(localStorage.getItem(getKey())) || [];
  posts.splice(posts.length - 1 - index, 1);
  localStorage.setItem(getKey(), JSON.stringify(posts));
  loadPosts();
}

/* ---------------- CAROUSEL ---------------- */
let carousel = JSON.parse(localStorage.getItem("carousel")) || [];
let carouselIndex = 0;

function updateCarousel() {
  const img = document.getElementById("carouselImage");
  if (carousel.length === 0) {
    img.style.opacity = 0;
    return;
  }
  img.src = carousel[carouselIndex];
  img.style.opacity = 1;
}

setInterval(() => {
  if (carousel.length > 0) {
    carouselIndex = (carouselIndex + 1) % carousel.length;
    updateCarousel();
  }
}, 5000);

document.getElementById("carouselUpload").addEventListener("change", e => {
  const reader = new FileReader();
  reader.onload = () => {
    carousel.push(reader.result);
    localStorage.setItem("carousel", JSON.stringify(carousel));
    updateCarousel();
    renderCarouselList();
  };
  reader.readAsDataURL(e.target.files[0]);
});

function renderCarouselList() {
  const list = document.getElementById("carouselList");
  list.innerHTML = "";
  carousel.forEach((_, i) => {
    const b = document.createElement("button");
    b.textContent = "Delete image " + (i + 1);
    b.onclick = () => {
      carousel.splice(i, 1);
      localStorage.setItem("carousel", JSON.stringify(carousel));
      renderCarouselList();
    };
    list.appendChild(b);
  });
}

function clearCarousel() {
  if (!confirm("Clear all carousel images?")) return;
  carousel = [];
  localStorage.removeItem("carousel");
  updateCarousel();
  renderCarouselList();
}

updateCarousel();
renderCarouselList();

/* ---------------- BACKUP ---------------- */
function exportAll() {
  const data = {};
  for (let k in localStorage) data[k] = localStorage[k];
  const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "portfolio-backup.json";
  a.click();
}

document.getElementById("importAll").addEventListener("change", e => {
  const reader = new FileReader();
  reader.onload = () => {
    const data = JSON.parse(reader.result);
    for (let k in data) localStorage.setItem(k, data[k]);
    location.reload();
  };
  reader.readAsText(e.target.files[0]);
});
