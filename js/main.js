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

function initTheme() {
  const toggleBtn = document.getElementById("theme-toggle");
  const icon = toggleBtn ? toggleBtn.querySelector(".theme-icon") : null;

  function applyTheme(theme) {
    const resolved = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = resolved;
    localStorage.setItem("theme", resolved);

    if (toggleBtn && icon) {
      const isDark = resolved === "dark";
      icon.textContent = isDark ? "☀" : "☾";
      const label = isDark ? "Switch to light mode" : "Switch to dark mode";
      toggleBtn.setAttribute("aria-label", label);
      toggleBtn.setAttribute("title", label);
    }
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
  desc.textContent = repo.description || "No description provided.";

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

async function loadGitHubRepos() {
  const grid = document.getElementById("projects-grid");

  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`
    );

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const repos = await response.json();
    const filteredRepos = repos.filter(
      (repo) => repo.name.toLowerCase() !== `${GITHUB_USERNAME.toLowerCase()}.github.io`
    );

    grid.innerHTML = "";

    if (filteredRepos.length === 0) {
      grid.innerHTML = '<p class="status-msg">No public repositories to display yet.</p>';
      return;
    }

    filteredRepos.forEach((repo) => {
      grid.appendChild(createRepoCard(repo));
    });
  } catch (error) {
    grid.innerHTML = `<p class="error-msg">Unable to load GitHub repositories (${error.message}).</p>`;
  }
}

initTheme();
initTabs();
loadGitHubRepos();
