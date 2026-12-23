const families = [
  { id: "ring", name: "حلقة دوارة", category: "دوارات", markup: '<div class="loader loader-ring"></div>' },
  { id: "dual", name: "حلقة مزدوجة", category: "دوارات", markup: '<div class="loader loader-dual"></div>' },
  { id: "dots", name: "نقاط نابضة", category: "نقاط", markup: '<div class="loader loader-dots"><i></i><i></i><i></i></div>' },
  { id: "bars", name: "أعمدة صوتية", category: "أعمدة", markup: '<div class="loader loader-bars"><i></i><i></i><i></i><i></i></div>' },
  { id: "orbit", name: "مدار الكواكب", category: "دوارات", markup: '<div class="loader loader-orbit"><i></i><i></i><i></i><i></i></div>' },
  { id: "square", name: "مربع متقلب", category: "أشكال", markup: '<div class="loader loader-square"></div>' },
  { id: "pulse", name: "نبضة موجية", category: "موجات", markup: '<div class="loader loader-pulse"></div>' },
  { id: "wave", name: "موجة صوتية", category: "موجات", markup: '<div class="loader loader-wave"><i></i><i></i><i></i><i></i><i></i></div>' },
  { id: "grid-spin", name: "شبكة دوارة", category: "شبكات", markup: '<div class="loader loader-grid-spin">' + Array.from({ length: 9 }, () => "<i></i>").join("") + "</div>" },
  { id: "progress", name: "شريط تقدم", category: "أشرطة", markup: '<div class="loader loader-progress"><i></i></div>' },
  { id: "ellipsis", name: "نقاط متدرجة", category: "نقاط", markup: '<div class="loader loader-ellipsis"><i></i><i></i><i></i></div>' },
  { id: "hourglass", name: "ساعة رملية", category: "أشكال", markup: '<div class="loader loader-hourglass"></div>' },
  { id: "bounce", name: "كرات مرتدة", category: "نقاط", markup: '<div class="loader loader-bounce"><i></i><i></i><i></i></div>' },
  { id: "flip", name: "مربع قلب", category: "أشكال", markup: '<div class="loader loader-flip"></div>' },
  { id: "radar", name: "رادار دوار", category: "دوارات", markup: '<div class="loader loader-radar"></div>' },
  { id: "heart", name: "قلب نابض", category: "أشكال", markup: '<div class="loader loader-heart"></div>' },
  { id: "blob", name: "فقاعة متغيرة", category: "أشكال", markup: '<div class="loader loader-blob"></div>' },
  { id: "ripple", name: "تموجات دائرية", category: "موجات", markup: '<div class="loader loader-ripple"><i></i><i></i></div>' },
  { id: "corners", name: "زوايا متتابعة", category: "أشكال", markup: '<div class="loader loader-corners"><i></i><i></i><i></i><i></i></div>' },
  { id: "circle-dots", name: "دائرة نقاط", category: "نقاط", markup: '<div class="loader loader-circle-dots"><i></i><i></i><i></i><i></i></div>' }
];

const palettes = ["#6c63ff", "#ff6b9d", "#28b485", "#ff9f43", "#31a8ff"];
const loaders = [];

families.forEach((family, familyIndex) => {
  for (let variant = 1; variant <= 5; variant += 1) {
    const globalIndex = familyIndex * 5 + variant;
    loaders.push({
      ...family,
      id: `${family.id}-${variant}`,
      name: `${family.name} ${variant.toString().padStart(2, "0")}`,
      color: palettes[(familyIndex + variant - 1) % palettes.length],
      secondary: palettes[(familyIndex + variant) % palettes.length],
      size: 42 + ((variant - 1) * 6),
      speed: (0.65 + ((familyIndex + variant) % 6) * 0.12).toFixed(2),
      number: globalIndex
    });
  }
});

const grid = document.querySelector("#loaderGrid");
const filters = document.querySelector("#filters");
const searchInput = document.querySelector("#searchInput");
const countBadge = document.querySelector("#countBadge");
const dialog = document.querySelector("#codeDialog");
const dialogTitle = document.querySelector("#dialogTitle");
const dialogPreview = document.querySelector("#dialogPreview");
const codeOutput = document.querySelector("#codeOutput");
const copyButton = document.querySelector("#copyButton");
const toast = document.querySelector("#toast");
let activeCategory = "الكل";
let activeLoader = loaders[0];
let activeTab = "html";

function loaderMarkup(loader) {
  return familyMarkup(loader);
}

function familyMarkup(loader) {
  const family = families.find((item) => item.id === loader.id.split("-").slice(0, -1).join("-"));
  return family ? family.markup : '<div class="loader loader-ring"></div>';
}

function previewMarkup(loader) {
  return `<div class="loader ${familyClass(loader)}" style="--loader-size:${loader.size}px;--loader-color:${loader.color};--loader-2:${loader.secondary};--loader-speed:${loader.speed}s">${familyInner(loader)}</div>`;
}

function familyClass(loader) {
  const familyId = loader.id.replace(/-\d+$/, "");
  return `loader-${familyId}`;
}

function familyInner(loader) {
  const familyId = loader.id.replace(/-\d+$/, "");
  if (familyId === "dots" || familyId === "bars") return Array.from({ length: familyId === "dots" ? 3 : 4 }, () => "<i></i>").join("");
  if (familyId === "orbit" || familyId === "corners" || familyId === "circle-dots") return Array.from({ length: 4 }, () => "<i></i>").join("");
  if (familyId === "wave") return Array.from({ length: 5 }, () => "<i></i>").join("");
  if (familyId === "grid-spin") return Array.from({ length: 9 }, () => "<i></i>").join("");
  if (familyId === "progress" || familyId === "ripple") return "<i></i><i></i>";
  if (familyId === "ellipsis" || familyId === "bounce") return "<i></i><i></i><i></i>";
  return "";
}

function renderFilters() {
  const categories = ["الكل", ...new Set(families.map((family) => family.category))];
  filters.innerHTML = categories.map((category) =>
    `<button class="filter-button ${category === activeCategory ? "active" : ""}" type="button" data-category="${category}">${category}</button>`
  ).join("");
}

function renderLoaders() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = loaders.filter((loader) =>
    (activeCategory === "الكل" || loader.category === activeCategory) &&
    (!query || loader.name.toLowerCase().includes(query) || loader.category.toLowerCase().includes(query))
  );

  countBadge.textContent = `${filtered.length} لودنج`;
  grid.innerHTML = filtered.length ? filtered.map((loader) => `
    <article class="loader-card">
      <button class="loader-preview" type="button" data-loader="${loader.id}" aria-label="عرض ${loader.name}" style="width:100%;border:0;cursor:pointer;">
        ${previewMarkup(loader)}
      </button>
      <div class="loader-info">
        <p class="loader-name">${loader.name}</p>
        <button class="copy-icon-button" type="button" data-copy="${loader.id}" aria-label="نسخ كود ${loader.name}" title="نسخ الكود">⧉</button>
      </div>
    </article>
  `).join("") : '<div class="empty-state">لا توجد نتائج مطابقة للبحث</div>';
}

function getLoader(id) {
  return loaders.find((loader) => loader.id === id);
}

function standaloneCode(loader) {
  const html = `<div class="loader ${familyClass(loader)}">\n${familyInner(loader) ? "  " + familyInner(loader).replaceAll("><", ">\\n  <") : ""}\n</div>`;
  const css = `* { box-sizing: border-box; }\n.loader {\n  --loader-size: ${loader.size}px;\n  --loader-color: ${loader.color};\n  --loader-2: ${loader.secondary};\n  --loader-speed: ${loader.speed}s;\n  direction: ltr;\n}\n${cssForFamily(familyClass(loader))}`;
  return { html: html.trim(), css };
}

function cssForFamily(className) {
  const snips = {
    "loader-ring": `.loader-ring { width: var(--loader-size); height: var(--loader-size); border: 5px solid color-mix(in srgb, var(--loader-color) 20%, transparent); border-top-color: var(--loader-color); border-radius: 50%; animation: spin var(--loader-speed) linear infinite; }\n@keyframes spin { to { transform: rotate(360deg); } }`,
    "loader-dual": `.loader-dual { width: var(--loader-size); height: var(--loader-size); border: 5px solid transparent; border-top-color: var(--loader-color); border-bottom-color: var(--loader-2); border-radius: 50%; animation: spin var(--loader-speed) linear infinite; }\n@keyframes spin { to { transform: rotate(360deg); } }`,
    "loader-dots": `.loader-dots { display:flex; gap:7px; }.loader-dots i { width:10px; height:10px; border-radius:50%; background:var(--loader-color); animation:dotPulse .8s ease-in-out infinite alternate; }.loader-dots i:nth-child(2){animation-delay:.16s}.loader-dots i:nth-child(3){animation-delay:.32s}@keyframes dotPulse{to{transform:scale(.35);opacity:.35}}`,
    "loader-bars": `.loader-bars { height:var(--loader-size); display:flex; align-items:center; gap:5px }.loader-bars i{width:6px;height:45%;border-radius:5px;background:var(--loader-color);animation:barPulse .8s ease-in-out infinite alternate}.loader-bars i:nth-child(2){animation-delay:.14s}.loader-bars i:nth-child(3){animation-delay:.28s}.loader-bars i:nth-child(4){animation-delay:.42s}@keyframes barPulse{to{height:100%}}`,
    "loader-orbit": `.loader-orbit{position:relative;width:var(--loader-size);height:var(--loader-size);animation:spin var(--loader-speed) linear infinite}.loader-orbit i{position:absolute;width:24%;aspect-ratio:1;border-radius:50%;background:var(--loader-color)}.loader-orbit i:nth-child(1){top:0;left:38%}.loader-orbit i:nth-child(2){right:0;top:38%;opacity:.7}.loader-orbit i:nth-child(3){bottom:0;left:38%;opacity:.45}.loader-orbit i:nth-child(4){left:0;top:38%;opacity:.25}@keyframes spin{to{transform:rotate(360deg)}}`,
    "loader-square": `.loader-square{width:var(--loader-size);height:var(--loader-size);border:4px solid var(--loader-color);animation:squareTurn 1.2s ease-in-out infinite}@keyframes squareTurn{50%{transform:perspective(80px) rotateX(180deg) rotateY(180deg)}}`,
    "loader-pulse": `.loader-pulse{width:var(--loader-size);height:var(--loader-size);border-radius:50%;background:var(--loader-color);animation:pulse 1s ease-out infinite}@keyframes pulse{0%{transform:scale(.25);opacity:1}100%{transform:scale(1);opacity:0}}`,
    "loader-wave": `.loader-wave{display:flex;align-items:center;gap:4px;height:var(--loader-size)}.loader-wave i{width:5px;height:70%;border-radius:5px;background:linear-gradient(var(--loader-2),var(--loader-color));animation:wave .9s ease-in-out infinite}.loader-wave i:nth-child(2){animation-delay:.1s}.loader-wave i:nth-child(3){animation-delay:.2s}.loader-wave i:nth-child(4){animation-delay:.3s}.loader-wave i:nth-child(5){animation-delay:.4s}@keyframes wave{50%{height:25%}}`,
    "loader-grid-spin": `.loader-grid-spin{width:var(--loader-size);height:var(--loader-size);display:grid;grid-template-columns:repeat(3,1fr);gap:3px;animation:spin var(--loader-speed) linear infinite}.loader-grid-spin i{border-radius:2px;background:var(--loader-color);animation:gridFade .8s ease-in-out infinite alternate}@keyframes spin{to{transform:rotate(360deg)}}@keyframes gridFade{to{opacity:.2}}`,
    "loader-progress": `.loader-progress{width:calc(var(--loader-size)*2.4);height:8px;overflow:hidden;border-radius:999px;background:color-mix(in srgb,var(--loader-color) 16%,transparent)}.loader-progress i{width:40%;height:100%;display:block;border-radius:inherit;background:var(--loader-color);animation:progress var(--loader-speed) ease-in-out infinite}@keyframes progress{0%{transform:translateX(-110%)}100%{transform:translateX(310%)}}`,
    "loader-ellipsis": `.loader-ellipsis{display:flex;gap:8px}.loader-ellipsis i{width:10px;height:10px;border-radius:50%;background:var(--loader-color);animation:ellipsis .9s ease-in-out infinite alternate}.loader-ellipsis i:nth-child(2){animation-delay:.15s}.loader-ellipsis i:nth-child(3){animation-delay:.3s}@keyframes ellipsis{to{transform:translateY(-9px);opacity:.35}}`,
    "loader-hourglass": `.loader-hourglass{width:var(--loader-size);height:var(--loader-size);border:4px solid var(--loader-color);clip-path:polygon(0 0,100% 0,58% 50%,100% 100%,0 100%,42% 50%);animation:spin var(--loader-speed) steps(8) infinite}@keyframes spin{to{transform:rotate(360deg)}}`,
    "loader-bounce": `.loader-bounce{height:var(--loader-size);display:flex;align-items:end;gap:7px}.loader-bounce i{width:10px;height:10px;border-radius:50%;background:var(--loader-color);animation:bounce .65s ease-in-out infinite alternate}.loader-bounce i:nth-child(2){animation-delay:.12s}.loader-bounce i:nth-child(3){animation-delay:.24s}@keyframes bounce{to{transform:translateY(-22px)}}`,
    "loader-flip": `.loader-flip{width:var(--loader-size);height:var(--loader-size);background:var(--loader-color);animation:flip 1.2s ease-in-out infinite}@keyframes flip{50%{transform:perspective(80px) rotateY(180deg)}}`,
    "loader-radar": `.loader-radar{position:relative;width:var(--loader-size);height:var(--loader-size);border-radius:50%;border:2px solid var(--loader-color)}.loader-radar:after{content:"";position:absolute;inset:5%;border-radius:50%;background:conic-gradient(from 0deg,transparent 45%,var(--loader-color));animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`,
    "loader-heart": `.loader-heart{position:relative;width:38px;height:38px;background:var(--loader-color);transform:rotate(45deg);animation:heartbeat .8s ease-in-out infinite}.loader-heart:before,.loader-heart:after{content:"";position:absolute;width:38px;height:38px;border-radius:50%;background:inherit}.loader-heart:before{left:-19px}.loader-heart:after{top:-19px}@keyframes heartbeat{50%{transform:rotate(45deg) scale(1.08)}}`,
    "loader-blob": `.loader-blob{width:var(--loader-size);height:var(--loader-size);border-radius:42% 58% 63% 37%/42% 40% 60% 58%;background:var(--loader-color);animation:blob 1.2s ease-in-out infinite,spin 2.4s linear infinite}@keyframes blob{50%{border-radius:63% 37% 38% 62%/53% 61% 39% 47%;transform:scale(.88)}}@keyframes spin{to{transform:rotate(360deg)}}`,
    "loader-ripple": `.loader-ripple{position:relative;width:var(--loader-size);height:var(--loader-size)}.loader-ripple i{position:absolute;inset:20%;border:3px solid var(--loader-color);border-radius:50%;animation:ripple 1.2s linear infinite}.loader-ripple i:nth-child(2){animation-delay:.6s}@keyframes ripple{0%{transform:scale(.15);opacity:1}100%{transform:scale(2);opacity:0}}`,
    "loader-corners": `.loader-corners{position:relative;width:var(--loader-size);height:var(--loader-size)}.loader-corners i{position:absolute;width:16px;height:16px;border:3px solid var(--loader-color);animation:corners 1.4s ease-in-out infinite}.loader-corners i:nth-child(1){top:0;left:0}.loader-corners i:nth-child(2){right:0;top:0;animation-delay:.35s}.loader-corners i:nth-child(3){right:0;bottom:0;animation-delay:.7s}.loader-corners i:nth-child(4){left:0;bottom:0;animation-delay:1.05s}@keyframes corners{50%{transform:rotate(180deg)}}`,
    "loader-circle-dots": `.loader-circle-dots{width:var(--loader-size);height:var(--loader-size);position:relative;animation:spin 1.2s linear infinite}.loader-circle-dots i{position:absolute;width:8px;height:8px;border-radius:50%;background:var(--loader-color)}.loader-circle-dots i:nth-child(1){top:0;left:20px}.loader-circle-dots i:nth-child(2){top:20px;right:0}.loader-circle-dots i:nth-child(3){bottom:0;left:20px}.loader-circle-dots i:nth-child(4){top:20px;left:0}@keyframes spin{to{transform:rotate(360deg)}}`
  };
  return snips[className] || snips["loader-ring"];
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
  }
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1800);
}

function openLoader(loader) {
  activeLoader = loader;
  dialogTitle.textContent = loader.name;
  dialogPreview.innerHTML = previewMarkup(loader);
  activeTab = "html";
  updateCode();
  dialog.showModal();
}

function updateCode() {
  document.querySelectorAll(".tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.tab === activeTab));
  const code = standaloneCode(activeLoader);
  codeOutput.textContent = code[activeTab];
}

filters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  renderFilters();
  renderLoaders();
});

searchInput.addEventListener("input", renderLoaders);

grid.addEventListener("click", (event) => {
  const copyButton = event.target.closest("[data-copy]");
  const previewButton = event.target.closest("[data-loader]");
  if (copyButton) {
    const loader = getLoader(copyButton.dataset.copy);
    const code = standaloneCode(loader);
    copyText(code.html + "\n\n<style>\n" + code.css + "\n</style>");
  } else if (previewButton) {
    openLoader(getLoader(previewButton.dataset.loader));
  }
});

document.querySelector("#closeDialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

document.querySelectorAll(".tab").forEach((tab) => tab.addEventListener("click", () => {
  activeTab = tab.dataset.tab;
  updateCode();
}));

copyButton.addEventListener("click", () => {
  const code = standaloneCode(activeLoader);
  copyText(activeTab === "html" ? code.html : code.css);
});

document.querySelector("#themeButton").addEventListener("click", () => {
  const isDark = document.documentElement.dataset.theme === "dark";
  document.documentElement.dataset.theme = isDark ? "light" : "dark";
  localStorage.setItem("loading-theme", isDark ? "light" : "dark");
});

const savedTheme = localStorage.getItem("loading-theme");
if (savedTheme === "dark") document.documentElement.dataset.theme = "dark";

renderFilters();
renderLoaders();
