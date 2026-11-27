const GITHUB_USERNAME = "Valentin-Gauthier";

const LANGUAGE_COLORS = {
  Python: "#3572A5",
  "Jupyter Notebook": "#DA5B0B",
  "C++": "#f34b7d",
  C: "#555555",
  CUDA: "#3A4E3A",
  JavaScript: "#f1e05a",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051"
};

const TRANSLATIONS = {
  en: {
    "nav.about": "About",
    "nav.projects": "Projects",
    "nav.publications": "Publications",
    "nav.cv": "CV",
    "hero.bio":
      "Master's student in Artificial Intelligence (M2). My work focuses on deep learning, model optimization, NLP.",
    "projects.title": "GitHub Projects",
    "projects.subtitle": "My public repositories.",
    "projects.loading": "Loading repositories...",
    "projects.empty": "No public repositories to display yet.",
    "projects.noDesc": "No description provided.",
    "projects.errorPrefix": "Unable to load GitHub repositories",
    "projects.httpError": "HTTP error",
    "publications.title": "Publications",
    "cv.title": "Curriculum Vitae",
    "cv.subtitle": "View online or download as PDF.",
    "cv.download": "Download CV (PDF)",
    "cv.fallbackText": "Unable to display the PDF preview directly in this browser.",
    "cv.fallbackLink": "Click here to open or download the CV",
    "theme.toLight": "Switch to light mode",
    "theme.toDark": "Switch to dark mode"
  },
  fr: {
    "nav.about": "À propos",
    "nav.projects": "Projets",
    "nav.publications": "Publications",
    "nav.cv": "CV",
    "hero.bio":
      "Étudiant en Master 2 Intelligence Artificielle. Mes travaux portent sur l'apprentissage profond, l'optimisation de modèles, le NLP et la mise en production de systèmes d'IA.",
    "projects.title": "Projets GitHub",
    "projects.subtitle": "Mes dépôts publics.",
    "projects.loading": "Chargement des dépôts...",
    "projects.empty": "Aucun dépôt public à afficher pour le moment.",
    "projects.noDesc": "Aucune description renseignée.",
    "projects.errorPrefix": "Impossible de charger les dépôts GitHub",
    "projects.httpError": "Erreur HTTP",
    "publications.title": "Publications",
    "cv.title": "Curriculum Vitae",
    "cv.subtitle": "Consultable en ligne ou téléchargeable au format PDF.",
    "cv.download": "Télécharger le CV (PDF)",
    "cv.fallbackText": "Impossible d'afficher l'aperçu PDF directement dans ce navigateur.",
    "cv.fallbackLink": "Clique ici pour ouvrir ou télécharger le CV",
    "theme.toLight": "Passer en mode clair",
    "theme.toDark": "Passer en mode sombre"
  }
};

let currentLang = localStorage.getItem("lang") === "fr" ? "fr" : "en";
let cachedRepos = null;
let reposErrorStatus = null;
let reposErrorMessage = null;

function t(key) {
  return (TRANSLATIONS[currentLang] && TRANSLATIONS[currentLang][key]) || TRANSLATIONS.en[key] || key;
}

function updateThemeButtonLabel() {
  const toggleBtn = document.getElementById("theme-toggle");
  const icon = toggleBtn ? toggleBtn.querySelector(".theme-icon") : null;
  if (!toggleBtn || !icon) return;

  const isDark = document.documentElement.dataset.theme !== "light";
  icon.textContent = isDark ? "☀" : "☾";
  const label = isDark ? t("theme.toLight") : t("theme.toDark");
  toggleBtn.setAttribute("aria-label", label);
  toggleBtn.setAttribute("title", label);
}

function initTheme() {
  const toggleBtn = document.getElementById("theme-toggle");

  function applyTheme(theme) {
    const resolved = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = resolved;
    localStorage.setItem("theme", resolved);
    updateThemeButtonLabel();
  }

  const savedTheme = localStorage.getItem("theme") || "dark";
  applyTheme(savedTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const current = document.documentElement.dataset.theme === "light" ? "light" : "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }
}

function applyLanguage(lang) {
  currentLang = lang === "fr" ? "fr" : "en";
  localStorage.setItem("lang", currentLang);
  document.documentElement.lang = currentLang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    el.textContent = t(key);
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    const isActive = btn.dataset.lang === currentLang;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });

  updateThemeButtonLabel();
  renderReposState();
}

function initLanguage() {
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyLanguage(btn.dataset.lang);
    });
  });

  applyLanguage(currentLang);
}

function initTabs() {
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabSections = document.querySelectorAll(".tab-section");
  const tabLinks = document.querySelectorAll("[data-tab-link]");
  const validTabIds = new Set(Array.from(tabSections, (section) => section.id));

  function activateTab(targetId, updateHash = true) {
    const resolvedId = validTabIds.has(targetId) ? targetId : "home";

    tabButtons.forEach((btn) => {
      const isActive = btn.dataset.target === resolvedId;
      btn.classList.toggle("active", isActive);
      if (isActive) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    tabSections.forEach((section) => {
      section.classList.toggle("active", section.id === resolvedId);
    });

    if (updateHash && window.location.hash !== `#${resolvedId}`) {
      history.pushState(null, "", `#${resolvedId}`);
    }

    window.scrollTo(0, 0);
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => activateTab(btn.dataset.target));
  });

  tabLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      activateTab(link.dataset.tabLink);
    });
  });

  window.addEventListener("hashchange", () => {
    const hashId = window.location.hash.replace("#", "");
    activateTab(hashId, false);
  });

  const initialHash = window.location.hash.replace("#", "");
  if (initialHash && validTabIds.has(initialHash)) {
    activateTab(initialHash, false);
  }
}

function createRepoCard(repo) {
  const card = document.createElement("a");
  card.className = "repo-card";
  card.href = repo.html_url;
  card.target = "_blank";
  card.rel = "noopener noreferrer";

  const topDiv = document.createElement("div");

  const title = document.createElement("div");
  title.className = "repo-title";
  title.textContent = repo.name;

  const desc = document.createElement("p");
  desc.className = "repo-desc";
  desc.textContent = repo.description || t("projects.noDesc");

  topDiv.appendChild(title);
  topDiv.appendChild(desc);

  const meta = document.createElement("div");
  meta.className = "repo-meta";

  if (repo.language) {
    const langItem = document.createElement("span");
    langItem.className = "meta-item";

    const dot = document.createElement("span");
    dot.className = "lang-dot";
    dot.style.backgroundColor = LANGUAGE_COLORS[repo.language] || "#8b949e";

    const langText = document.createElement("span");
    langText.textContent = repo.language;

    langItem.appendChild(dot);
    langItem.appendChild(langText);
    meta.appendChild(langItem);
  }

  const starsItem = document.createElement("span");
  starsItem.className = "meta-item";
  starsItem.textContent = `★ ${repo.stargazers_count}`;
  meta.appendChild(starsItem);

  const forksItem = document.createElement("span");
  forksItem.className = "meta-item";
  forksItem.textContent = `⑂ ${repo.forks_count}`;
  meta.appendChild(forksItem);

  card.appendChild(topDiv);
  card.appendChild(meta);

  return card;
}

function renderReposState() {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;

  if (reposErrorStatus !== null || reposErrorMessage !== null) {
    const detail =
      reposErrorStatus !== null
        ? `${t("projects.httpError")}: ${reposErrorStatus}`
        : reposErrorMessage;
    grid.innerHTML = `<p class="error-msg">${t("projects.errorPrefix")} (${detail}).</p>`;
    return;
  }

  if (cachedRepos === null) {
    grid.innerHTML = `<p class="status-msg">${t("projects.loading")}</p>`;
    return;
  }

  grid.innerHTML = "";

  if (cachedRepos.length === 0) {
    grid.innerHTML = `<p class="status-msg">${t("projects.empty")}</p>`;
    return;
  }

  cachedRepos.forEach((repo) => {
    grid.appendChild(createRepoCard(repo));
  });
}

async function loadGitHubRepos() {
  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`
    );

    if (!response.ok) {
      reposErrorStatus = response.status;
      renderReposState();
      return;
    }

    const repos = await response.json();
    cachedRepos = repos.filter(
      (repo) => repo.name.toLowerCase() !== `${GITHUB_USERNAME.toLowerCase()}.github.io`
    );
    renderReposState();
  } catch (error) {
    reposErrorMessage = error.message;
    renderReposState();
  }
}

initTheme();
initLanguage();
initTabs();
loadGitHubRepos();
