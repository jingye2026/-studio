/* ==========================================================================
   核心共用功能：主題切換（永晝/永夜/系統）、本機學習進度、常用數學排版工具
   ========================================================================== */

(function () {
  const THEME_KEY = "math_note_theme";
  const PROGRESS_KEY = "math_note_progress_v1";

  /* ---------- 1. 主題管理 ---------- */
  function getSystemTheme() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(mode) {
    const chosen = mode === "light" || mode === "dark" || mode === "system" ? mode : "system";
    localStorage.setItem(THEME_KEY, chosen);
    const resolved = chosen === "system" ? getSystemTheme() : chosen;
    document.documentElement.setAttribute("data-theme", resolved);
    document.querySelectorAll("[data-theme-btn]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-theme-btn") === chosen);
    });
  }

  function initThemeSwitcher() {
    const saved = localStorage.getItem(THEME_KEY) || "system";
    applyTheme(saved);
    document.querySelectorAll("[data-theme-btn]").forEach((btn) => {
      btn.addEventListener("click", () => applyTheme(btn.getAttribute("data-theme-btn")));
    });
    if (window.matchMedia) {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
        if ((localStorage.getItem(THEME_KEY) || "system") === "system") {
          applyTheme("system");
        }
      });
    }
  }

  /* ---------- 2. 學習進度（免登入，純前端 localStorage） ---------- */
  function loadProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      return raw ? JSON.parse(raw) : { visited: {}, quizSolved: {}, lastUnit: null };
    } catch {
      return { visited: {}, quizSolved: {}, lastUnit: null };
    }
  }

  function saveProgress(data) {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(data));
    } catch {
      // 忽略隱私模式儲存限制
    }
  }

  function markVisited(unitId) {
    const p = loadProgress();
    p.visited[unitId] = Date.now();
    p.lastUnit = unitId;
    saveProgress(p);
  }

  function markQuizSolved(unitId, qIndex) {
    const p = loadProgress();
    p.quizSolved[unitId] = p.quizSolved[unitId] || {};
    p.quizSolved[unitId][qIndex] = true;
    saveProgress(p);
  }

  function getUnitSolvedCount(unitId) {
    const p = loadProgress();
    return Object.keys((p.quizSolved && p.quizSolved[unitId]) || {}).length;
  }

  /* ---------- 3. 數學小幫手 ---------- */
  function fracHTML(num, den, extraClass) {
    return `<span class="m-frac ${extraClass || ""}"><span class="num">${num}</span><span class="den">${den}</span></span>`;
  }

  function getUnitById(id) {
    return (window.MATH_CATALOG && window.MATH_CATALOG.units || []).find((u) => u.id === id) || null;
  }

  function renderTopbar(targetId, options) {
    const el = document.getElementById(targetId);
    if (!el) return;
    const opt = options || {};
    const backHref = opt.backHref || "index.html";
    const backLabel = opt.backLabel || "← 回到單元目錄";

    const session = window.MathAuth ? window.MathAuth.getSession() : null;
    let authHTML = "";
    if (window.MathAuth) {
      if (!session) {
        authHTML = `<button type="button" class="nav-pill" id="topbar-login-btn" style="border-color:var(--purple);color:var(--purple);">🔐 學員登入</button>`;
      } else if (session.role === "admin") {
        authHTML = `
          <a class="nav-pill ${opt.active === "admin" ? "active" : ""}" href="admin.html" style="border-color:var(--elem-color);color:var(--elem-color);">👑 老師管理後台</a>
          <button type="button" class="nav-pill" id="topbar-logout-btn">登出</button>
        `;
      } else {
        authHTML = `
          <span class="nav-pill" style="cursor:default;border-color:var(--good);color:var(--good);background:var(--good-bg);">🟢 ${session.name}（學員）</span>
          <button type="button" class="nav-pill" id="topbar-logout-btn">登出</button>
        `;
      }
    }

    el.innerHTML = `
      <div class="topbar">
        <div class="topbar-left">
          ${opt.isHome
            ? `<a class="brand-link" href="index.html"><span class="brand-dot" style="background:var(--jy-navy);color:#f8e2a0;">競</span><span><strong class="jy-gold">競業</strong><strong class="jy-navy">私塾</strong>｜專屬您的教育探險家</span></a>`
            : `<a class="nav-pill" href="${backHref}">${backLabel}</a>`
          }
          <a class="nav-pill ${opt.active === "home" ? "active" : ""}" href="index.html">首頁目錄</a>
          <a class="nav-pill ${opt.active === "map" ? "active" : ""}" href="map.html">學習地圖</a>
          <a class="nav-pill ${opt.active === "english-cap" ? "active" : ""}" href="english.html?track=cap">📘 會考英文</a>
          <a class="nav-pill ${opt.active === "english-gsat" ? "active" : ""}" href="english.html?track=gsat">🎓 學測英文</a>
          <a class="nav-pill ${opt.active === "writing" ? "active" : ""}" href="writing.html">✍️ 作文批改</a>
          <a class="nav-pill ${opt.active === "earth" ? "active" : ""}" href="earth.html">🌍 互動地球</a>
        </div>
        <div class="topbar-right">
          ${authHTML}
          <div class="theme-switch" role="group" aria-label="切換深淺色主題">
            <button type="button" data-theme-btn="light">永晝</button>
            <button type="button" data-theme-btn="dark">永夜</button>
            <button type="button" data-theme-btn="system">系統</button>
          </div>
        </div>
      </div>
    `;
    initThemeSwitcher();

    const loginBtn = el.querySelector("#topbar-login-btn");
    if (loginBtn) {
      loginBtn.addEventListener("click", () => window.MathAuth.openLoginModal());
    }
    const logoutBtn = el.querySelector("#topbar-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        await window.MathAuth.logout();
        window.location.reload();
      });
    }
  }

  function renderFooter(targetId) {
    const el = document.getElementById(targetId);
    if (!el) return;
    const fb = (window.MATH_CATALOG && window.MATH_CATALOG.facebookUrl) || "https://www.facebook.com/profile.php?id=61586266143871&locale=zh_TW";
    el.innerHTML = `
      <footer class="site-footer">
        <div><strong class="jy-gold">競業</strong><strong class="jy-navy">私塾</strong>・<strong>專屬您的教育探險家</strong>｜高雄瑞祥高中後門・五人以下小班制・國小／國中全科・高中數學與國文</div>
        <div style="margin-top:6px;display:flex;justify-content:center;align-items:center;gap:12px;flex-wrap:wrap;">
          <span>數學計算區・會考／學測英文題庫・AI 作文批改免費公開；數學解題專區由老師開通資格</span>
          <a href="${fb}" target="_blank" rel="noopener noreferrer" style="font-weight:800;color:var(--jy-navy);">📘 聯絡競業私塾 Facebook（預約評量／詢問課程）↗</a>
        </div>
      </footer>
    `;
  }

  function initContactFab() {
    if (document.getElementById("jy-contact-fab")) return;
    const fb = (window.MATH_CATALOG && window.MATH_CATALOG.facebookUrl) || "https://www.facebook.com/profile.php?id=61586266143871&locale=zh_TW";
    const a = document.createElement("a");
    a.id = "jy-contact-fab";
    a.className = "fab-contact";
    a.href = fb;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.title = "前往競業私塾 Facebook 專頁聯絡與預約試聽評量";
    a.innerHTML = `<span>💬</span><span>聯絡競業私塾</span>`;
    document.body.appendChild(a);
  }

  document.addEventListener("DOMContentLoaded", initContactFab);

  window.MathCore = {
    applyTheme,
    initThemeSwitcher,
    loadProgress,
    markVisited,
    markQuizSolved,
    getUnitSolvedCount,
    fracHTML,
    getUnitById,
    renderTopbar,
    renderFooter
  };
})();
