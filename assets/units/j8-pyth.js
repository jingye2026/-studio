/* ==========================================================================
   國中八年級｜畢氏定理、斜邊上的高與兩點距離（j8-pyth）
   清爽視覺版：求斜邊(+) vs 求股(-) 直角三角形 SVG ＋ 面積法求斜邊上的高
   ========================================================================== */

(function () {
  const { fracHTML } = window.MathCore;

  const TRIPLES = [
    { a: 3, b: 4, c: 5 },
    { a: 6, b: 8, c: 10 },
    { a: 5, b: 12, c: 13 },
    { a: 8, b: 15, c: 17 },
    { a: 7, b: 24, c: 25 }
  ];

  function renderRightTriSVG(a, b, c, findTarget, showAlt) {
    // 固定清晰直角三角形比例，標註實際邊長
    const Ax = 66, Ay = 44;
    const Cx = 66, Cy = 186;
    const Bx = 282, By = 186;
    // 垂足 H（從 C 往 AB 作垂線）
    const vx = Bx - Ax, vy = By - Ay;
    const t = ((Cx - Ax) * vx + (Cy - Ay) * vy) / (vx * vx + vy * vy);
    const Hx = Ax + t * vx, Hy = Ay + t * vy;

    return `
      <svg viewBox="0 0 340 226" style="width:100%;max-width:350px;height:auto;display:block;margin:0 auto;" role="img" aria-label="直角三角形畢氏定理圖">
        <polygon points="${Ax},${Ay} ${Cx},${Cy} ${Bx},${By}" fill="var(--surface-alt)" stroke="var(--border)" stroke-width="2.4"/>
        <!-- 直角記號 -->
        <rect x="${Cx}" y="${Cy - 14}" width="14" height="14" fill="none" stroke="var(--accent)" stroke-width="2"/>

        <!-- 斜邊高亮 -->
        <line x1="${Ax}" y1="${Ay}" x2="${Bx}" y2="${By}" stroke="${findTarget === "c" ? "var(--bad)" : "var(--accent)"}" stroke-width="3.2"/>
        <!-- 股 b 高亮 -->
        <line x1="${Cx}" y1="${Cy}" x2="${Bx}" y2="${By}" stroke="${findTarget === "b" ? "var(--bad)" : "var(--border)"}" stroke-width="${findTarget === "b" ? 3.2 : 2.2}"/>

        ${showAlt ? `
          <line x1="${Cx}" y1="${Cy}" x2="${Hx.toFixed(1)}" y2="${Hy.toFixed(1)}" stroke="var(--good)" stroke-width="2.8" stroke-dasharray="5 3"/>
          <circle cx="${Hx.toFixed(1)}" cy="${Hy.toFixed(1)}" r="4" fill="var(--good)"/>
          <text x="${((Cx + Hx) / 2 + 22).toFixed(1)}" y="${((Cy + Hy) / 2 + 6).toFixed(1)}" font-size="12.5" font-weight="900" fill="var(--good)">高 h = ${a * b}/${c}</text>
        ` : ""}

        <text x="${Cx - 26}" y="${(Ay + Cy) / 2}" text-anchor="middle" font-size="14" font-weight="900" fill="var(--ink)">股 a=${a}</text>
        <text x="${(Cx + Bx) / 2}" y="${Cy + 24}" text-anchor="middle" font-size="14" font-weight="900" fill="${findTarget === "b" ? "var(--bad)" : "var(--ink)"}">
          ${findTarget === "b" ? `求股 b = ${b}` : `股 b = ${b}`}
        </text>
        <text x="${(Ax + Bx) / 2 + 24}" y="${(Ay + By) / 2 - 12}" text-anchor="middle" font-size="14.5" font-weight="900" fill="${findTarget === "c" ? "var(--bad)" : "var(--accent)"}">
          ${findTarget === "c" ? `求斜邊 c = ${c}` : `斜邊 c = ${c}`}
        </text>
      </svg>
    `;
  }

  window.MATH_UNITS["j8-pyth"] = {
    scenarioHTML: `
      <p style="margin:0;">
        畢氏定理 <span class="math-inline">a² + b² = c²</span> 幾乎橫跨國二到國三所有幾何題！<br>
        但做題前一定要先分清楚你要找的是<strong>「最長的斜邊 c（兩股平方相加）」</strong>還是<strong>「較短的一股（斜邊平方減另一股平方）」</strong>，並練熟<strong>面積法秒算斜邊上的高</strong>！
      </p>
    `,
    labSubtitle: "切換「求斜邊（＋）」與「求一股（−）」，再看面積相等法秒求斜邊上的高",

    mountLab(container) {
      let activeTab = "basic";
      let tIdx = 2; // 預設 5-12-13
      let findMode = "c"; // "c" | "b"

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "basic" ? "active" : ""}" data-tab="basic">📐 實驗一：求斜邊（相加）vs 求一股（相減）</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "alt" ? "active" : ""}" data-tab="alt">⚡ 實驗二：面積法求「斜邊上的高」</button>
          </div>
          <div class="lab-stage" id="pyth-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((b) => {
          b.addEventListener("click", () => { activeTab = b.getAttribute("data-tab"); render(); });
        });
        const stage = container.querySelector("#pyth-stage");
        if (activeTab === "basic") renderBasic(stage);
        else renderAlt(stage);
      }

      function renderBasic(stage) {
        const t = TRIPLES[tIdx];
        stage.innerHTML = `
          <div class="lab-controls">
            <div class="control-group">
              <label>畢氏數組</label>
              ${TRIPLES.map((tr, i) => `
                <button type="button" class="btn btn-sm ${i === tIdx ? "active" : ""}" data-ti="${i}">${tr.a}-${tr.b}-${tr.c}</button>
              `).join("")}
            </div>
            <div class="control-group">
              <label>目標</label>
              <button type="button" class="btn btn-sm ${findMode === "c" ? "active" : ""}" data-fm="c">求斜邊 c（用相加＋）</button>
              <button type="button" class="btn btn-sm ${findMode === "b" ? "active" : ""}" data-fm="b">求一股 b（用相減−）</button>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px;align-items:center;">
            <div style="background:var(--surface);border:1.8px solid var(--border);border-radius:12px;padding:10px;">
              ${renderRightTriSVG(t.a, t.b, t.c, findMode, false)}
            </div>
            <div class="lab-feedback good" style="margin-top:0;">
              ${findMode === "c" ? `
                <strong>✅ 求最長的斜邊 c ⇒ 兩股平方「相加」開根號！</strong><br>
                <div style="font-family:var(--font-mono);font-size:1.08rem;margin:8px 0;">
                  c = √(${t.a}² <strong style="color:var(--bad);">+</strong> ${t.b}²) = √(${t.a * t.a} + ${t.b * t.b}) = √${t.c * t.c} = <strong>${t.c}</strong>
                </div>
                <small>斜邊永遠對著 90° 直角，是三邊裡最長的那一條！</small>
              ` : `
                <strong>✅ 求較短的一股 b ⇒ 斜邊平方「減去」另一股平方！</strong><br>
                <div style="font-family:var(--font-mono);font-size:1.08rem;margin:8px 0;">
                  b = √(${t.c}² <strong style="color:var(--bad);">−</strong> ${t.a}²) = √(${t.c * t.c} − ${t.a * t.a}) = √${t.b * t.b} = <strong>${t.b}</strong>
                </div>
                <small>⚠️ 千萬別拿斜邊和股相加，不然算出來的股會比斜邊還長！</small>
              `}
            </div>
          </div>
        `;

        stage.querySelectorAll("[data-ti]").forEach((b) => {
          b.addEventListener("click", () => { tIdx = Number(b.getAttribute("data-ti")); renderBasic(stage); });
        });
        stage.querySelectorAll("[data-fm]").forEach((b) => {
          b.addEventListener("click", () => { findMode = b.getAttribute("data-fm"); renderBasic(stage); });
        });
      }

      function renderAlt(stage) {
        const t = TRIPLES[tIdx];
        const prod = t.a * t.b;
        const dec = (prod / t.c).toFixed(2);
        stage.innerHTML = `
          <div class="lab-controls">
            ${TRIPLES.map((tr, i) => `
              <button type="button" class="btn btn-sm ${i === tIdx ? "active" : ""}" data-ti="${i}">${tr.a}-${tr.b}-${tr.c}</button>
            `).join("")}
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px;align-items:center;">
            <div style="background:var(--surface);border:1.8px solid var(--border);border-radius:12px;padding:10px;">
              ${renderRightTriSVG(t.a, t.b, t.c, "", true)}
            </div>
            <div class="lab-feedback good" style="margin-top:0;">
              <strong>⚡ 同一個三角形，兩種算法面積一定相等！</strong><br>
              <div style="font-family:var(--font-mono);line-height:2;margin:6px 0;">
                ① 用兩股算面積：½ × ${t.a} × ${t.b}<br>
                ② 用斜邊算面積：½ × ${t.c} × h<br>
                兩邊消掉 ½ ⇒ <strong>${t.a} × ${t.b} ＝ ${t.c} × h</strong>
              </div>
              <div style="font-size:1.1rem;font-weight:900;color:var(--good);">
                ⇒ h ＝ ${fracHTML(`${t.a} × ${t.b}`, t.c)} ＝ ${fracHTML(prod, t.c)}（≈ ${dec}）
              </div>
            </div>
          </div>
        `;

        stage.querySelectorAll("[data-ti]").forEach((b) => {
          b.addEventListener("click", () => { tIdx = Number(b.getAttribute("data-ti")); renderAlt(stage); });
        });
      }

      render();
    },

    principles: [
      `<strong>畢氏定理核心</strong>：直角三角形中，兩股平方和 ＝ 斜邊平方（<span class="math-inline">a² + b² = c²</span>）。求斜邊用<strong>加</strong>、求股用<strong>減</strong>。`,
      `<strong>國中最常用 4 組必背畢氏數</strong>：<strong>(3, 4, 5)</strong>、<strong>(5, 12, 13)</strong>、<strong>(8, 15, 17)</strong>、<strong>(7, 24, 25)</strong>，以及它們的整數倍（如 6-8-10、9-12-15）！`,
      `<strong>斜邊上的高速算公式</strong>：<span class="math-inline">h = (兩股相乘) ÷ 斜邊 = (a × b) / c</span>（由兩種面積相等推得，兩邊的 ½ 直接消掉！）。`,
      `<strong>坐標平面兩點距離公式</strong>：點 (x₁, y₁) 與 (x₂, y₂) 距離 ＝ <span class="math-inline">√[ (x₁ − x₂)² + (y₁ − y₂)² ]</span>（本質上就是畫出直角三角形套畢氏定理！）。`
    ],

    keyTakeawayHTML: `
      <strong>背熟 3-4-5、5-12-13、8-15-17、7-24-25！</strong><br>
      求斜邊用「＋」、求股用「−」；斜邊上的高永遠是<strong>「兩股積 ÷ 斜邊」</strong>！
    `,

    quizzes: [
      {
        type: "input",
        question: `坐標平面上兩點 <span class="math-inline">A(1, 2)</span> 與 <span class="math-inline">B(4, 6)</span> 之間的距離 AB 等於多少？`,
        placeholder: "輸入整數",
        answer: ["5"],
        hint: "水平差 |4 − 1| = 3，鉛直差 |6 − 2| = 4，套 3-4-5 畢氏數！",
        explain: "AB = √[(4−1)² + (6−2)²] = √(9 + 16) = √25 = 5！"
      },
      {
        type: "input",
        question: `直角三角形的斜邊長為 17，其中一股長為 8，請問另一股長是多少？`,
        placeholder: "輸入整數",
        answer: ["15"],
        hint: "求「股」要用斜邊平方減去另一股平方：√(17² − 8²)（或直接背 8-15-17）！",
        explain: "√(289 − 64) = √225 = 15！"
      }
    ],

    examFocus: [
      "未指明哪一邊是斜邊的「雙解陷阱題」（如已知兩邊 6、8 求第三邊）",
      "斜邊上的高 h = ab / c 與長方體空間對角線 √(a² + b² + c²)",
      "摺紙問題與梯子滑動問題（設 x 列畢氏定理方程式）"
    ],

    traps: [
      "題目只說「直角三角形兩邊是 6 和 8」，沒說都是股，就只答 10 漏掉 2√7！",
      "求斜邊上的高時，多除以一次 2（錯寫成 ab / 2c，其實兩個 ½ 已經互相消掉了！）。",
      "求「股」時誤把斜邊和另一股平方相加。"
    ],

    examDrills: [
      {
        isCap: false,
        source: "國中八上段考・未指明斜邊雙解大魔王",
        trapTag: "沒講哪條是斜邊 ⇒ 兩種可能都要算！",
        question: `若一個直角三角形的其中<strong>兩邊長分別為 6 和 8</strong>，則第三邊長可能為何？`,
        options: [
          "只有 10",
          "10 或 2√7",
          "10 或 √14",
          "只有 2√7"
        ],
        answer: 1,
        optionTraps: {
          0: "💥 踩到全班 70% 都會中的文字陷阱！題目沒說 6 和 8 都是「股」喔！如果 8 是最長的斜邊，第三邊就會是 √(8² − 6²) = √28 = 2√7！",
          2: "第二種情況是 √(8² − 6²) = √(64 − 36) = √28 = 2√7，不是 √(8 + 6) = √14！",
          3: "別漏了最常見的情況：當 6 和 8 都是股時，斜邊是 √(6² + 8²) = 10！"
        },
        correctNote: "雙解全部抓出來，段考陷阱直接免疫！",
        solution: `分兩種情況討論：<br>① 若 6 和 8 都是股 ⇒ 第三邊（斜邊）= <span class="math-inline">√(6² + 8²) = 10</span><br>② 若 8 是斜邊 ⇒ 第三邊（股）= <span class="math-inline">√(8² − 6²) = √28 = 2√7</span><br>故選 <strong>(B)</strong>。`
      },
      {
        isCap: false,
        source: "會考常見計算類題・斜邊上的高",
        trapTag: "h = (a × b) ÷ c 別多除以 2！",
        question: `直角三角形的兩股長分別為 <span class="math-inline">5</span> 與 <span class="math-inline">12</span>，請問<strong>斜邊上的高</strong>為多少？`,
        options: [
          "30/13",
          "60/13",
          "13/2",
          "12/5"
        ],
        answer: 1,
        optionTraps: {
          0: "💥 踩到「多除以 2」的陷阱！兩邊面積 ½ × 5 × 12 = ½ × 13 × h 的 ½ 會直接約掉，所以 h = (5 × 12) / 13 = 60/13，不是 30/13！",
          2: "13/2 是斜邊上的「中線長」（外接圓半徑），不是斜邊上的「高」喔！",
          3: "公式是兩股積 ÷ 斜邊 = (5 × 12) ÷ 13 = 60/13！"
        },
        correctNote: "面積法公式兩股積 ÷ 斜邊，3 秒秒殺！",
        solution: `① 由 5-12-13 知斜邊 c = 13<br>② 斜邊上的高 <span class="math-inline">h = (a × b) ÷ c = (5 × 12) ÷ 13 = 60/13</span>，故選 <strong>(B)</strong>。`
      }
    ]
  };
})();
