const initialPlaces = [
  { id: 1, name: "Исторический ансамбль Кремля", category: "Архитектура", district: "Центр", price: 0, duration: 90, rating: 4.9, kids: true, accessible: true, audio: true, x: 370, y: 120, address: "Соборная пл., 1", desc: "Главный архитектурный комплекс XVI–XIX веков с соборами и башнями." },
  { id: 2, name: "Краеведческий музей", category: "Музеи", district: "Центр", price: 350, duration: 75, rating: 4.7, kids: true, accessible: true, audio: true, x: 430, y: 165, address: "ул. Советская, 15", desc: "Экспозиция об истории края, археологии и быте горожан." },
  { id: 3, name: "Центральная набережная", category: "Парки", district: "Набережная", price: 0, duration: 60, rating: 4.8, kids: true, accessible: true, audio: false, x: 380, y: 315, address: "Набережная, 10", desc: "Благоустроенная пешеходная зона вдоль реки со скульптурами и причалами." },
  { id: 4, name: "Смотровая башня «Маяк»", category: "Смотровые", district: "Набережная", price: 250, duration: 40, rating: 4.8, kids: false, accessible: false, audio: true, x: 600, y: 300, address: "Приморский б-р, 4", desc: "Панорамная площадка на высоте 38 метров с видом на весь город." },
  { id: 5, name: "Городской ботанический сад", category: "Парки", district: "Парковый", price: 150, duration: 80, rating: 4.6, kids: true, accessible: true, audio: false, x: 130, y: 115, address: "ул. Парковая, 22", desc: "Коллекция редких растений, оранжерея и тенистые аллеи." },
  { id: 6, name: "Памятник основателям города", category: "Памятники", district: "Исторический", price: 0, duration: 25, rating: 4.5, kids: true, accessible: true, audio: true, x: 640, y: 130, address: "пл. Основателей, 3", desc: "Бронзовый монумент и небольшая площадь с информационными стендами." },
  { id: 7, name: "Картинная галерея им. Кустодиева", category: "Музеи", district: "Исторический", price: 300, duration: 70, rating: 4.9, kids: true, accessible: true, audio: true, x: 590, y: 175, address: "ул. Свердлова, 81", desc: "Собрание русской живописи и графики XVIII–XX веков." },
  { id: 8, name: "Особняк купца Губина", category: "Архитектура", district: "Центр", price: 200, duration: 50, rating: 4.6, kids: false, accessible: false, audio: true, x: 305, y: 165, address: "ул. Красная, 9", desc: "Памятник деревянного и каменного модерна начала XX века." }
];

const state = {
  places: JSON.parse(localStorage.getItem("gid_places") || "null") || initialPlaces,
  favorites: JSON.parse(localStorage.getItem("gid_favs") || "[]"),
  route: JSON.parse(localStorage.getItem("gid_route") || "[]"),
  view: "map"
};

const $ = (id) => document.getElementById(id);

function saveState() {
  localStorage.setItem("gid_places", JSON.stringify(state.places));
  localStorage.setItem("gid_favs", JSON.stringify(state.favorites));
  localStorage.setItem("gid_route", JSON.stringify(state.route));
}

function getFilteredPlaces() {
  const q = $("filterSearch").value.trim().toLowerCase();
  const cat = $("filterCategory").value;
  const dist = $("filterDistrict").value;
  const price = $("filterPrice").value;
  const sort = $("sortSelect").value;

  return state.places
    .filter((p) => {
      if (q && !(`${p.name} ${p.desc} ${p.address}`.toLowerCase().includes(q))) return false;
      if (cat !== "all" && p.category !== cat) return false;
      if (dist !== "all" && p.district !== dist) return false;
      if (price === "free" && p.price > 0) return false;
      if (price === "paid" && p.price === 0) return false;
      if ($("chkKids").checked && !p.kids) return false;
      if ($("chkAccessible").checked && !p.accessible) return false;
      if ($("chkAudio").checked && !p.audio) return false;
      if ($("chkOnlyFav").checked && !state.favorites.includes(p.id)) return false;
      return true;
    })
    .sort((a, b) => {
      if (sort === "rating") return b.rating - a.rating;
      if (sort === "duration") return a.duration - b.duration;
      return a.name.localeCompare(b.name, "ru");
    });
}

function renderMap(list) {
  const markers = $("mapMarkers");
  const routeLayer = $("mapRouteLine");
  markers.innerHTML = "";
  routeLayer.innerHTML = "";

  const routePoints = state.route.map((id) => list.find((p) => p.id === id)).filter(Boolean);
  if (routePoints.length > 1) {
    const pts = routePoints.map((p) => `${p.x},${p.y}`).join(" ");
    routeLayer.innerHTML = `<polyline points="${pts}" fill="none" stroke="#10B981" stroke-width="3" stroke-dasharray="6 4" />`;
  }

  list.forEach((p) => {
    const inRoute = state.route.includes(p.id);
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "marker");
    g.innerHTML = `
      <circle cx="${p.x}" cy="${p.y}" r="11" fill="${inRoute ? "#10B981" : "#1D4ED8"}" stroke="#FFFFFF" stroke-width="3"></circle>
      <text x="${p.x + 14}" y="${p.y + 4}" font-size="11" font-weight="600" fill="#0F172A">${p.name.slice(0, 20)}${p.name.length > 20 ? "…" : ""}</text>
    `;
    g.addEventListener("click", () => openDrawer(p.id));
    markers.appendChild(g);
  });
}

function renderCards(list) {
  const box = $("cardsView");
  box.className = `cards-grid ${state.view === "list" ? "list-mode" : ""}`;
  if (!list.length) {
    box.innerHTML = `<div class="card">Ничего не найдено. Попробуйте изменить фильтры.</div>`;
    return;
  }
  box.innerHTML = list.map((p) => {
    const isFav = state.favorites.includes(p.id);
    const inRoute = state.route.includes(p.id);
    return `
      <article class="card place-card">
        <div>
          <span class="tag">${p.category}</span>
          <h3>${p.name}</h3>
          <p class="muted">${p.desc}</p>
          <div class="meta-row">
            <span>${p.district}</span>
            <span>${p.price === 0 ? "Бесплатно" : p.price + " ₽"}</span>
            <span>${p.duration} мин</span>
          </div>
        </div>
        <div class="place-card__actions">
          <button class="btn btn--primary" onclick="openDrawer(${p.id})">Подробнее</button>
          <button class="btn btn--outline" onclick="toggleFav(${p.id})">${isFav ? "★ В избранном" : "☆ Избранное"}</button>
          <button class="btn btn--ghost" onclick="toggleRoute(${p.id})">${inRoute ? "✓ В маршруте" : "+ Маршрут"}</button>
        </div>
      </article>
    `;
  }).join("");
}

function renderAnalytics() {
  const cats = ["Архитектура", "Музеи", "Парки", "Памятники", "Смотровые"];
  const total = state.places.length || 1;
  $("analyticsGrid").innerHTML = cats.map((c) => {
    const count = state.places.filter((p) => p.category === c).length;
    const pct = Math.round((count / total) * 100);
    return `
      <div class="card">
        <strong>${c}</strong>
        <div class="muted">${count} объектов (${pct}%)</div>
        <div class="bar-bg"><div class="bar-fill" style="width:${pct}%"></div></div>
      </div>
    `;
  }).join("");
}

function renderAll() {
  const filtered = getFilteredPlaces();
  $("foundCount").textContent = filtered.length;
  $("statTotal").textContent = state.places.length;
  $("statFree").textContent = state.places.filter((p) => p.price === 0).length;
  $("favCount").textContent = state.favorites.length;
  $("routeCount").textContent = state.route.length;
  $("mapView").style.display = state.view === "map" ? "block" : "none";
  renderMap(filtered);
  renderCards(filtered);
  renderAnalytics();
}

window.openDrawer = (id) => {
  const p = state.places.find((item) => item.id === id);
  if (!p) return;
  $("drawerTitle").textContent = p.name;
  $("drawerBody").innerHTML = `
    <p><span class="tag">${p.category}</span> • <strong>★ ${p.rating}</strong></p>
    <p>${p.desc}</p>
    <p><strong>Адрес:</strong> ${p.address} (${p.district})</p>
    <p><strong>Вход:</strong> ${p.price === 0 ? "Бесплатно" : p.price + " ₽"}</p>
    <p><strong>Время осмотра:</strong> ~${p.duration} мин</p>
    <p><strong>Особенности:</strong> ${p.kids ? "можно с детьми" : "12+"}, ${p.accessible ? "доступная среда" : "обычный вход"}, ${p.audio ? "есть аудиогид" : "без аудиогида"}</p>
    <div class="place-card__actions" style="margin-top:16px">
      <button class="btn btn--primary" onclick="toggleRoute(${p.id}); openDrawer(${p.id})">${state.route.includes(p.id) ? "Убрать из маршрута" : "Добавить в маршрут"}</button>
      <button class="btn btn--outline" onclick="toggleFav(${p.id}); openDrawer(${p.id})">${state.favorites.includes(p.id) ? "Убрать из избранного" : "В избранное"}</button>
    </div>
  `;
  $("detailDrawer").classList.add("open");
};

window.toggleFav = (id) => {
  state.favorites = state.favorites.includes(id)
    ? state.favorites.filter((x) => x !== id)
    : [...state.favorites, id];
  saveState();
  renderAll();
};

window.toggleRoute = (id) => {
  state.route = state.route.includes(id)
    ? state.route.filter((x) => x !== id)
    : [...state.route, id];
  saveState();
  renderAll();
};

function renderRouteModal() {
  const items = state.route.map((id) => state.places.find((p) => p.id === id)).filter(Boolean);
  if (!items.length) {
    $("routeList").innerHTML = `<p class="muted">Маршрут пока пуст. Добавьте достопримечательности из каталога или карты.</p>`;
    return;
  }
  const totalMin = items.reduce((s, p) => s + p.duration, 0);
  const totalPrice = items.reduce((s, p) => s + p.price, 0);
  $("routeList").innerHTML = `
    <ol>${items.map((p) => `<li><strong>${p.name}</strong> — ${p.duration} мин (${p.price === 0 ? "бесплатно" : p.price + " ₽"})</li>`).join("")}</ol>
    <p><strong>Итого время:</strong> ~${totalMin} мин • <strong>Бюджет билетов:</strong> ${totalPrice} ₽</p>
    <button class="btn btn--outline" onclick="state.route=[]; saveState(); renderAll(); renderRouteModal();">Очистить маршрут</button>
  `;
}

["filterSearch", "filterCategory", "filterDistrict", "filterPrice", "chkKids", "chkAccessible", "chkAudio", "chkOnlyFav", "sortSelect"]
  .forEach((id) => $(id).addEventListener("input", renderAll));

$("btnResetFilters").addEventListener("click", () => {
  $("filterSearch").value = "";
  $("filterCategory").value = "all";
  $("filterDistrict").value = "all";
  $("filterPrice").value = "all";
  ["chkKids", "chkAccessible", "chkAudio", "chkOnlyFav"].forEach((id) => $(id).checked = false);
  renderAll();
});

$("heroSearchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  $("filterSearch").value = $("heroQuery").value;
  $("filterDistrict").value = $("heroDistrict").value;
  renderAll();
  document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
});

document.querySelectorAll(".preset").forEach((btn) => {
  btn.addEventListener("click", () => {
    $("btnResetFilters").click();
    const p = btn.dataset.preset;
    if (p === "free") $("filterPrice").value = "free";
    if (p === "kids") $("chkKids").checked = true;
    if (p === "center") $("filterDistrict").value = "Центр";
    renderAll();
    document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelectorAll(".view-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".view-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.view = btn.dataset.view;
    renderAll();
  });
});

$("btnToggleFav").addEventListener("click", () => {
  $("chkOnlyFav").checked = !$("chkOnlyFav").checked;
  renderAll();
  document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
});

$("btnOpenFeatured").addEventListener("click", () => openDrawer(1));
$("btnCloseDrawer").addEventListener("click", () => $("detailDrawer").classList.remove("open"));

$("btnOpenRoute").addEventListener("click", () => { renderRouteModal(); $("routeModal").classList.add("open"); });
$("btnOpenAdd").addEventListener("click", () => $("addModal").classList.add("open"));
document.querySelectorAll("[data-close]").forEach((btn) => {
  btn.addEventListener("click", () => $(btn.dataset.close).classList.remove("open"));
});

$("addForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const coords = { "Центр": [360, 140], "Набережная": [480, 310], "Исторический": [620, 145], "Парковый": [135, 130] };
  const [bx, by] = coords[fd.get("district")] || [380, 180];
  state.places.push({
    id: Date.now(),
    name: fd.get("name"),
    category: fd.get("category"),
    district: fd.get("district"),
    price: Number(fd.get("price")),
    duration: Number(fd.get("duration")),
    rating: 5.0,
    kids: true, accessible: true, audio: false,
    x: bx + Math.floor(Math.random() * 60 - 30),
    y: by + Math.floor(Math.random() * 40 - 20),
    address: fd.get("address"),
    desc: fd.get("desc")
  });
  saveState();
  renderAll();
  e.target.reset();
  $("addModal").classList.remove("open");
});

$("btnExportCsv").addEventListener("click", () => {
  const rows = [["Название", "Категория", "Район", "Цена", "Минуты", "Адрес"]];
  getFilteredPlaces().forEach((p) => rows.push([p.name, p.category, p.district, p.price, p.duration, p.address]));
  const csv = "\uFEFF" + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  a.download = "dostoprimechatelnosti_2025.csv";
  a.click();
});

renderAll();