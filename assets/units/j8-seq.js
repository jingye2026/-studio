/* ==========================================================================
   國中八年級｜等差數列與等差級數（j8-seq）
   清爽視覺版：階梯間隔 SVG 看懂 (n−1)d ＋ 倒扣拼矩形秒懂求和公式
   ========================================================================== */

(function () {
  function renderStepSVG(a1, d, n) {
    const W = 500, H = 122, pad = 34;
    const stepX = (W - pad * 2) / (n - 1);
    const y = 76;
    const nodes = [];
    const arcs = [];

    for (let i = 0; i < n; i++) {
      const x = pad + i * stepX;
      const val = a1 + i * d;
      if (i < n - 1) {
        const nx = pad + (i + 1) * stepX;
        const mx = (x + nx) / 2;
        arcs.push(`
          <path d="M ${(x + 8).toFixed(1)} ${y - 12} Q ${mx.toFixed(1)} 18 ${(nx - 8).toFixed(1)} ${y - 12}"
                fill="none" stroke="var(--bad)" stroke-width="2.2"/>
          <text x="${mx.toFixed(1)}" y="24" text-anchor="middle" font-size="11.5" font-weight="900" fill="var(--bad)">${d >= 0 ? `+${d}` : d}</text>
        `);
      }
      const isEnds = i === 0 || i === n - 1;
      nodes.push(`
        <circle cx="${x.toFixed(1)}" cy="${y}" r="${isEnds ? 17 : 14}" fill="${isEnds ? "var(--accent-soft)" : "var(--surface)"}" stroke="${isEnds ? "var(--accent)" : "var(--border)"}" stroke-width="2.2"/>
        <text x="${x.toFixed(1)}" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="900" fill="var(--ink)">${val}</text>
        <text x="${x.toFixed(1)}" y="${y + 34}" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ink-soft)">a${i + 1}</text>
      `);
    }

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:520px;height:auto;display:block;margin:0 auto;" role="img" aria-label="等差數列間隔圖">
        ${arcs.join("")}
        ${nodes.join("")}
      </svg>
    `;
  }

  const SERIES_PRESETS = [
    {
      title: "經典高斯｜1 + 2 + ⋯ + 100",
      a1: 1, an: 100, n: 100, d: 1,
      previewTop: ["1", "2", "3", "⋯", "99", "100"],
      previewBot: ["100", "99", "98", "⋯", "2", "1"]
    },
    {
      title: "正公差｜3 + 7 + 11 + ⋯ + 39（共 10 項）",
      a1: 3, an: 39, n: 10, d: 4,
      previewTop: ["3", "7", "11", "⋯", "35", "39"],
      previewBot: ["39", "35", "31", "⋯", "7", "3"]
    },
    {
      title: "負公差｜20 + 17 + ⋯ + (−7)（共 10 項）",
      a1: 20, an: -7, n: 10, d: -3,
      previewTop: ["20", "17", "14", "⋯", "−4", "−7"],
      previewBot: ["−7", "−4", "−1", "⋯", "17", "20"]
    }
  ];

  window.MATH_UNITS["j8-seq"] = {
    scenarioHTML: `
      <p style="margin:0;">
        等差數列就像每次都跨出「一樣步距（公差 d）」的階梯！<br>
        但學生最常犯的兩個計算錯：① 算第 10 項時直接乘以 10 個公差（錯！從第 1 格走到第 10 格只有 <strong>9 個間隔</strong>！）；② 算級數總和時忘記「倒扣兩條要<strong>除以 2</strong>」！
      </p>
    `,
    labSubtitle: "看階梯弧線數出 (n − 1) 個公差間隔，再用「倒扣對齊法」秒懂級數總和公式",

    mountLab(container) {
      let activeTab = "nth";
      let a1 = 3, d = 4, n = 5;
      let sIdx = 0;

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "nth" ? "active" : ""}" data-tab="nth">🪜 實驗一：第 n 項公式（數出 n − 1 個間隔）</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "sum" ? "active" : ""}" data-tab="sum">🧱 實驗二：等差級數求和「倒扣對齊法」</button>
          </div>
          <div class="lab-stage" id="seq-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((b) => {
          b.addEventListener("click", () => { activeTab = b.getAttribute("data-tab"); render(); });
        });
        const stage = container.querySelector("#seq-stage");
        if (activeTab === "nth") renderNth(stage);
        else renderSum(stage);
      }

      function renderNth(stage) {
        const an = a1 + (n - 1) * d;
        stage.innerHTML = `
          <div class="lab-controls">
            <div class="control-group"><label>首項 a₁：<strong>${a1}</strong></label><input id="seq-a1" type="range" min="-5" max="15" value="${a1}"></div>
            <div class="control-group"><label>公差 d：<strong>${d}</strong></label><input id="seq-d" type="range" min="-5" max="6" value="${d}"></div>
            <div class="control-group"><label>求第 n 項：<strong>n = ${n}</strong></label><input id="seq-n" type="range" min="3" max="8" value="${n}"></div>
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:12px;">
            ${renderStepSVG(a1, d, n)}
          </div>

          <div class="lab-feedback good">
            <strong>👀 數數看上面的紅色弧線：</strong>從 a₁ 走到 a${n}，一共只有 <strong style="color:var(--bad);">${n} − 1 = ${n - 1} 個公差</strong>！<br>
            <span class="math-inline" style="font-size:1.1rem;">a${n} = ${a1} + (${n} − 1) × (${d}) = ${a1} + ${(n - 1) * d} = <strong>${an}</strong></span>
          </div>
        `;

        stage.querySelector("#seq-a1").addEventListener("input", (e) => { a1 = Number(e.target.value); renderNth(stage); });
        stage.querySelector("#seq-d").addEventListener("input", (e) => { d = Number(e.target.value); renderNth(stage); });
        stage.querySelector("#seq-n").addEventListener("input", (e) => { n = Number(e.target.value); renderNth(stage); });
      }

      function renderSum(stage) {
        const p = SERIES_PRESETS[sIdx];
        const pairSum = p.a1 + p.an;
        const total = (p.n * pairSum) / 2;

        stage.innerHTML = `
          <div class="lab-controls">
            ${SERIES_PRESETS.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === sIdx ? "active" : ""}" data-si="${i}">${item.title}</button>
            `).join("")}
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:16px;font-family:var(--font-mono);">
            <div style="display:grid;grid-template-columns:68px repeat(6, 1fr);gap:6px;text-align:center;align-items:center;">
              <div style="font-weight:900;color:var(--accent);">正寫 S</div>
              ${p.previewTop.map((v) => `<div style="padding:6px 2px;border-radius:8px;background:var(--accent-soft);font-weight:800;">${v}</div>`).join("")}

              <div style="font-weight:900;color:var(--elem-color);">倒寫 S</div>
              ${p.previewBot.map((v) => `<div style="padding:6px 2px;border-radius:8px;background:var(--elem-bg);font-weight:800;">${v}</div>`).join("")}

              <div style="font-weight:900;color:var(--good);">直加 2S</div>
              ${p.previewTop.map((v) => `<div style="padding:6px 2px;border-radius:8px;border:1.8px solid var(--good);background:var(--good-bg);font-weight:900;color:var(--good);">${v === "⋯" ? "⋯" : pairSum}</div>`).join("")}
            </div>
          </div>

          <div class="lab-feedback good">
            <strong>🎯 每一組上下相加都剛好等於 (${p.a1} + ${p.an}) = ${pairSum}，共有 ${p.n} 組！</strong><br>
            <span class="math-inline" style="font-size:1.1rem;">2S = ${p.n} × ${pairSum} = ${p.n * pairSum}</span> ⇒
            <strong style="color:var(--bad);">別忘記除以 2！</strong> ⇒
            <span class="math-inline" style="font-size:1.15rem;color:var(--good);">S = ${p.n * pairSum} ÷ 2 = <strong>${total}</strong></span>
          </div>
        `;

        stage.querySelectorAll("[data-si]").forEach((b) => {
          b.addEventListener("click", () => { sIdx = Number(b.getAttribute("data-si")); renderSum(stage); });
        });
      }

      render();
    },

    principles: [
      `<strong>一般項公式</strong>：<span class="math-inline">aₙ = a₁ + (n − 1)d</span>；更通用的「兩項差公式」：<span class="math-inline">aₘ − aₖ = (m − k)d</span>（不用先求首項就能直接算公差 d！）。`,
      `<strong>等差中項</strong>：若 a、b、c 成等差數列，則中間項 <span class="math-inline">b = (a + c) ÷ 2</span>（也就是前後兩項的平均數！）。`,
      `<strong>等差級數求和公式（像梯形面積！）</strong>：<br>① 已知首項、末項：<span class="math-inline">Sₙ = n(a₁ + aₙ) ÷ 2</span><br>② 已知首項、公差：<span class="math-inline">Sₙ = n [ 2a₁ + (n − 1)d ] ÷ 2</span>`,
      `<strong>求項數 n 的防漏公式</strong>：<span class="math-inline">n = (末項 − 首項) ÷ 公差 + 1</span>（頭尾都算要記得 + 1！）。`
    ],

    keyTakeawayHTML: `
      <strong>第 n 項記得 (n − 1) 個公差</strong>；<strong>求總和記得「梯形公式 ÷ 2」</strong>；<strong>反推項數 n 記得「頭尾都算 ＋ 1」</strong>！
    `,

    quizzes: [
      {
        type: "input",
        question: `若 <span class="math-inline">7, x, 23</span> 成等差數列，請問等差中項 <strong>x</strong> 等於多少？`,
        placeholder: "輸入整數",
        answer: ["15"],
        hint: "等差中項就是前後兩數的平均數：(7 + 23) ÷ 2！",
        explain: "x = (7 + 23) ÷ 2 = 30 ÷ 2 = 15！"
      },
      {
        type: "input",
        question: `等差數列中已知 <span class="math-inline">a₃ = 11</span>、<span class="math-inline">a₇ = 27</span>，請問公差 <strong>d</strong> 是多少？`,
        placeholder: "輸入整數",
        answer: ["4"],
        hint: "第 3 項走到第 7 項一共跨了 (7 − 3) = 4 個公差：4d = 27 − 11！",
        explain: "(7 − 3)d = 27 − 11 ⇒ 4d = 16 ⇒ d = 4！"
      }
    ],

    examFocus: [
      "負公差等差數列（求第幾項開始變負數、前 n 項和何時出現最大值！）",
      "已知兩項 aₘ、aₖ 求公差 d 與其他項，或利用對稱性 a₁ + a₁₀ = a₂ + a₉ 秒殺",
      "生活中的等差級數（戲院座位每排多 2 個、堆疊積木、分期存錢）"
    ],

    traps: [
      "求第 10 項直接算 a₁ + 10d（忘記減 1，正確是 a₁ + 9d！）。",
      "求總和 Sₙ 時套完 n(a₁ + aₙ) 忘記除以 2。",
      "求總共有幾項（例如 3, 5, 7, ..., 21）時，只算 (21 − 3) ÷ 2 = 9 卻忘記「加 1」變 10 項！"
    ],

    examDrills: [
      {
        isCap: false,
        source: "國中八下段考・負公差與 (n−1) 陷阱類題",
        trapTag: "忘記 (n − 1) ＆ 負公差符號",
        question: `一等差數列的首項為 <span class="math-inline">25</span>，公差為 <span class="math-inline">−3</span>，請問這個數列的<strong>第 10 項</strong>為何？`,
        options: [
          "−5",
          "−2",
          "52",
          "55"
        ],
        answer: 1,
        optionTraps: {
          0: "💥 踩到「忘記減 1」大雷！你算成 25 + 10 × (−3) = −5，但從第 1 項到第 10 項只有 9 個公差，應該是 25 + 9 × (−3) = −2！",
          2: "公差是負的（−3），每一項會越來越小，不是越加越大喔！",
          3: "同時忘了負號又忘了減 1！應該是 25 + 9 × (−3) = −2。"
        },
        correctNote: "穩穩乘上 (10 − 1) = 9 個 (−3)，算出 −2！",
        solution: `<span class="math-inline">a₁₀ = a₁ + (10 − 1)d = 25 + 9 × (−3) = 25 − 27 = −2</span>，故選 <strong>(B)</strong>。`
      },
      {
        isCap: false,
        source: "會考高頻計算類題・等差級數總和",
        trapTag: "梯形求和公式忘記除以 2",
        question: `一等差數列共有 <span class="math-inline">12</span> 項，已知首項為 <span class="math-inline">4</span>、末項為 <span class="math-inline">37</span>，請問此等差級數的<strong>總和</strong>為何？`,
        options: [
          "205",
          "246",
          "492",
          "222"
        ],
        answer: 1,
        optionTraps: {
          0: "項數是 12 項，不是 10 項喔！12 × (4 + 37) ÷ 2 = 6 × 41 = 246！",
          2: "💥 頭號粗心雷！你算了 12 × (4 + 37) = 492，忘記那是「兩條級數倒扣相加 (2S)」，一定要再除以 2 ⇒ 246！",
          3: "首項＋末項是 4 + 37 = 41，再乘 12 ÷ 2 = 6 ⇒ 246。"
        },
        correctNote: "套公式 n(a₁ + aₙ) ÷ 2 乾淨得分！",
        solution: `<span class="math-inline">S₁₂ = 12 × (4 + 37) ÷ 2 = 6 × 41 = 246</span>，故選 <strong>(B)</strong>。`
      }
    ]
  };
})();
