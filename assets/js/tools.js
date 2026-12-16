/* ==========================================================================
   右下角浮動「數學小工具」：常用公式卡、平方數與質數表、單位換算器
   ========================================================================== */

(function () {
  const FORMULAS = [
    { group: "g7", label: "國一", title: "去括號正負口訣", eq: "+(-) → −；−(-) → +（同號得正、異號得負）" },
    { group: "g7", label: "國一", title: "負數乘方口訣", eq: "(-a)² = +a²；但 -a² = (-a²) = -a²" },
    { group: "g7", label: "國一", title: "分配律與提公因數", eq: "a(b ± c) = ab ± ac；ac ± bc = (a ± b)c" },
    { group: "g7", label: "國一", title: "不等式乘除負數", eq: "a < b 且 c < 0  ⇒  ac > bc（立刻變向！）" },
    { group: "g7", label: "國一", title: "聯立消去法口訣", eq: "配成同係數 → 同號相減、異號相加" },
    { group: "g8", label: "國二", title: "完全平方公式", eq: "(a ± b)² = a² ± 2ab + b²" },
    { group: "g8", label: "國二", title: "平方差公式", eq: "(a + b)(a - b) = a² - b²" },
    { group: "g8", label: "國二", title: "畢氏定理", eq: "兩股² 和 ＝ 斜邊²（a² + b² = c²）" },
    { group: "g8", label: "國二", title: "一元二次公式解", eq: "x = [ -b ± √(b² - 4ac) ] / 2a" },
    { group: "g9", label: "國三", title: "二次函數頂點式", eq: "y = a(x - h)² + k → 頂點 (h, k)" }
  ];

  const CONVERTERS = {
    length: {
      label: "長度",
      units: [
        { id: "km", name: "公里 (km)", toBase: 1000 },
        { id: "m", name: "公尺 (m)", toBase: 1 },
        { id: "cm", name: "公分 (cm)", toBase: 0.01 },
        { id: "mm", name: "公釐 (mm)", toBase: 0.001 }
      ]
    },
    area: {
      label: "面積",
      units: [
        { id: "km2", name: "平方公里 (km²)", toBase: 1e6 },
        { id: "ha", name: "公頃 (ha)", toBase: 1e4 },
        { id: "a", name: "公畝 (a)", toBase: 100 },
        { id: "m2", name: "平方公尺 (m²)", toBase: 1 },
        { id: "cm2", name: "平方公分 (cm²)", toBase: 0.0001 }
      ]
    },
    volume: {
      label: "體積／容積",
      units: [
        { id: "m3", name: "立方公尺 (m³)", toBase: 1000 },
        { id: "L", name: "公升 (L)", toBase: 1 },
        { id: "mL", name: "毫升 / cm³ (mL)", toBase: 0.001 }
      ]
    },
    time: {
      label: "時間",
      units: [
        { id: "day", name: "日", toBase: 86400 },
        { id: "hr", name: "小時", toBase: 3600 },
        { id: "min", name: "分鐘", toBase: 60 },
        { id: "sec", name: "秒", toBase: 1 }
      ]
    }
  };

  function isPrime(n) {
    if (n < 2) return false;
    for (let i = 2; i * i <= n; i++) {
      if (n % i === 0) return false;
    }
    return true;
  }

  function formatNumber(val) {
    if (!Number.isFinite(val)) return "";
    if (Math.abs(val) >= 1e9 || (Math.abs(val) > 0 && Math.abs(val) < 1e-6)) {
      return val.toExponential(4);
    }
    return Number(val.toPrecision(10)).toString();
  }

  function initFloatingTools() {
    if (document.getElementById("math-tools-fab")) return;

    const fab = document.createElement("button");
    fab.id = "math-tools-fab";
    fab.type = "button";
    fab.className = "fab-tools";
    fab.innerHTML = `<span>📐</span><span>數學小工具</span>`;
    document.body.appendChild(fab);

    const modal = document.createElement("div");
    modal.className = "modal-backdrop";
    modal.id = "math-tools-modal";
    modal.innerHTML = `
      <div class="modal-card" role="dialog" aria-modal="true" aria-label="數學小工具">
        <div class="modal-head">
          <h3>📐 數學小工具箱</h3>
          <button type="button" class="btn btn-sm" id="tools-close-btn">✕ 關閉</button>
        </div>
        <div class="lab-tabs" id="tools-tabs">
          <button type="button" class="btn btn-sm tab-btn active" data-tool-tab="formulas">常用公式卡</button>
          <button type="button" class="btn btn-sm tab-btn" data-tool-tab="tables">平方數＆質數表</button>
          <button type="button" class="btn btn-sm tab-btn" data-tool-tab="converter">單位換算</button>
        </div>
        <div id="tools-body"></div>
      </div>
    `;
    document.body.appendChild(modal);

    const bodyEl = modal.querySelector("#tools-body");
    const closeBtn = modal.querySelector("#tools-close-btn");

    function renderFormulas() {
      bodyEl.innerHTML = `
        <div class="formula-grid">
          ${FORMULAS.map((f) => `
            <div class="formula-card">
              <span class="stage-badge ${f.group}" style="margin-bottom:6px;">${f.label}</span>
              <strong>${f.title}</strong>
              <div class="eq">${f.eq}</div>
            </div>
          `).join("")}
        </div>
      `;
    }

    function renderTables() {
      const squares = [];
      for (let i = 1; i <= 25; i++) {
        squares.push(`<div class="num-cell"><strong>${i}²</strong> = ${i * i}</div>`);
      }
      const primes = [];
      for (let n = 1; n <= 100; n++) {
        primes.push(`<div class="num-cell ${isPrime(n) ? "prime" : ""}">${n}</div>`);
      }
      bodyEl.innerHTML = `
        <div style="margin-bottom:16px;">
          <div style="font-weight:800;margin-bottom:8px;">常用完全平方數（1² ～ 25²，國中必背）</div>
          <div class="num-table">${squares.join("")}</div>
        </div>
        <div>
          <div style="font-weight:800;margin-bottom:8px;">1 ～ 100 質數表（綠色標記為質數，共 25 個）</div>
          <div class="num-table" style="grid-template-columns:repeat(auto-fill, minmax(46px, 1fr));">${primes.join("")}</div>
        </div>
      `;
    }

    function renderConverter() {
      let currentCat = "length";
      bodyEl.innerHTML = `
        <div class="conv-grid">
          <div class="filter-pills" id="conv-cats">
            ${Object.entries(CONVERTERS).map(([k, v]) =>
              `<button type="button" class="btn btn-sm ${k === currentCat ? "active" : ""}" data-cat="${k}">${v.label}</button>`
            ).join("")}
          </div>
          <div class="conv-row">
            <input type="number" id="conv-val" value="1" step="any" style="width:130px;">
            <select id="conv-from"></select>
            <strong>＝</strong>
            <input type="text" id="conv-out" readonly style="width:160px;font-weight:800;color:var(--accent);">
            <select id="conv-to"></select>
          </div>
        </div>
      `;

      const fromSel = bodyEl.querySelector("#conv-from");
      const toSel = bodyEl.querySelector("#conv-to");
      const valInput = bodyEl.querySelector("#conv-val");
      const outInput = bodyEl.querySelector("#conv-out");

      function populateUnits(cat) {
        currentCat = cat;
        const list = CONVERTERS[cat].units;
        const opts = list.map((u) => `<option value="${u.id}">${u.name}</option>`).join("");
        fromSel.innerHTML = opts;
        toSel.innerHTML = opts;
        if (list.length > 1) toSel.selectedIndex = 1;
        compute();
      }

      function compute() {
        const list = CONVERTERS[currentCat].units;
        const fromUnit = list.find((u) => u.id === fromSel.value);
        const toUnit = list.find((u) => u.id === toSel.value);
        const raw = parseFloat(valInput.value);
        if (!fromUnit || !toUnit || Number.isNaN(raw)) {
          outInput.value = "";
          return;
        }
        const res = (raw * fromUnit.toBase) / toUnit.toBase;
        outInput.value = formatNumber(res);
      }

      bodyEl.querySelectorAll("[data-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          bodyEl.querySelectorAll("[data-cat]").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          populateUnits(btn.getAttribute("data-cat"));
        });
      });

      [valInput, fromSel, toSel].forEach((el) => el.addEventListener("input", compute));
      [fromSel, toSel].forEach((el) => el.addEventListener("change", compute));
      populateUnits(currentCat);
    }

    function switchTab(tab) {
      modal.querySelectorAll("[data-tool-tab]").forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-tool-tab") === tab);
      });
      if (tab === "formulas") renderFormulas();
      else if (tab === "tables") renderTables();
      else renderConverter();
    }

    modal.querySelectorAll("[data-tool-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tool-tab")));
    });

    fab.addEventListener("click", () => {
      modal.classList.add("open");
      switchTab("formulas");
    });

    closeBtn.addEventListener("click", () => modal.classList.remove("open"));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("open");
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") modal.classList.remove("open");
    });
  }

  document.addEventListener("DOMContentLoaded", initFloatingTools);
})();
