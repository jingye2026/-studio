/* ==========================================================================
   國中八年級｜乘法公式與多項式加減乘除（j8-poly）
   清爽視覺版：SVG 正方形面積分割看懂 (a+b)² ＆ 多項式減法去括號全變號紅字板
   ========================================================================== */

(function () {
  function renderSquareAreaSVG(a, b) {
    const total = a + b;
    const S = 210;
    const wA = (a / total) * S;
    const wB = (b / total) * S;
    const x0 = 42, y0 = 28;

    return `
      <svg viewBox="0 0 296 266" style="width:100%;max-width:290px;height:auto;display:block;margin:0 auto;" role="img" aria-label="(a+b)平方的面積分割圖">
        <!-- 頂部標示 -->
        <text x="${(x0 + wA / 2).toFixed(1)}" y="18" text-anchor="middle" font-size="13" font-weight="900" fill="var(--accent)">a = ${a}</text>
        <text x="${(x0 + wA + wB / 2).toFixed(1)}" y="18" text-anchor="middle" font-size="13" font-weight="900" fill="var(--elem-color)">b = ${b}</text>
        <!-- 左側標示 -->
        <text x="18" y="${(y0 + wA / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="900" fill="var(--accent)">a</text>
        <text x="18" y="${(y0 + wA + wB / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="900" fill="var(--elem-color)">b</text>

        <!-- 四塊面積 -->
        <rect x="${x0}" y="${y0}" width="${wA.toFixed(1)}" height="${wA.toFixed(1)}" fill="var(--accent-soft)" stroke="var(--border)" stroke-width="2"/>
        <text x="${(x0 + wA / 2).toFixed(1)}" y="${(y0 + wA / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="14" font-weight="900" fill="var(--accent)">a² = ${a * a}</text>

        <rect x="${(x0 + wA).toFixed(1)}" y="${y0}" width="${wB.toFixed(1)}" height="${wA.toFixed(1)}" fill="var(--bad-bg)" stroke="var(--bad)" stroke-width="2"/>
        <text x="${(x0 + wA + wB / 2).toFixed(1)}" y="${(y0 + wA / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="900" fill="var(--bad)">ab=${a * b}</text>

        <rect x="${x0}" y="${(y0 + wA).toFixed(1)}" width="${wA.toFixed(1)}" height="${wB.toFixed(1)}" fill="var(--bad-bg)" stroke="var(--bad)" stroke-width="2"/>
        <text x="${(x0 + wA / 2).toFixed(1)}" y="${(y0 + wA + wB / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="900" fill="var(--bad)">ab=${a * b}</text>

        <rect x="${(x0 + wA).toFixed(1)}" y="${(y0 + wA).toFixed(1)}" width="${wB.toFixed(1)}" height="${wB.toFixed(1)}" fill="var(--elem-bg)" stroke="var(--border)" stroke-width="2"/>
        <text x="${(x0 + wA + wB / 2).toFixed(1)}" y="${(y0 + wA + wB / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="900" fill="var(--elem-color)">b²=${b * b}</text>

        <text x="${x0 + S / 2}" y="${y0 + S + 20}" text-anchor="middle" font-size="12" font-weight="800" fill="var(--bad)">
          ⚠️ 紅色兩塊 ab + ab = 2ab，千萬不能漏掉！
        </text>
      </svg>
    `;
  }

  const POLY_SUB_CASES = [
    {
      title: "題型 1｜基本多項式相減",
      lhs: "4x² + 2x − 1",
      rhsTerms: [
        { coef: 2, label: "x²" },
        { coef: -3, label: "x" },
        { coef: 5, label: "" }
      ],
      lhsVals: [4, 2, -1],
      note: "括號外面的減號分配進去，裡面三項正負號全部反轉！"
    },
    {
      title: "題型 2｜缺項補 0 ＋ 負號變號",
      lhs: "3x² − 7",
      rhsTerms: [
        { coef: 1, label: "x²" },
        { coef: -4, label: "x" },
        { coef: -5, label: "" }
      ],
      lhsVals: [3, 0, -7],
      note: "左式缺少 x 項（當成 0x），右式變號後 +4x 留著、−(−5) 變 +5！"
    }
  ];

  function fmtPolyResult(c2, c1, c0) {
    const parts = [];
    if (c2 !== 0) parts.push(`${c2 === 1 ? "" : c2 === -1 ? "−" : c2}x²`);
    if (c1 !== 0) {
      const s = c1 > 0 ? (parts.length ? " + " : "") : (parts.length ? " − " : "−");
      parts.push(`${s}${Math.abs(c1) === 1 ? "" : Math.abs(c1)}x`);
    }
    if (c0 !== 0) {
      const s = c0 > 0 ? (parts.length ? " + " : "") : (parts.length ? " − " : "−");
      parts.push(`${s}${Math.abs(c0)}`);
    }
    return parts.length ? parts.join("") : "0";
  }

  window.MATH_UNITS["j8-poly"] = {
    scenarioHTML: `
      <p style="margin:0;">
        國二第一章最多人送分的兩個計算雷區：<br>
        ① 展開 <span class="math-inline">(a + b)²</span> 時直接寫成 <span style="color:var(--bad);text-decoration:line-through;">a² + b²</span>，把中間最關鍵的 <strong>+ 2ab</strong> 吃掉了！<br>
        ② 多項式相減 <span class="math-inline">(4x² + 2x − 1) − (2x² − 3x + 5)</span> 時，只把第一項變號，後面兩項全部忘記變號！
      </p>
    `,
    labSubtitle: "拉動邊長看 (a+b)² 四塊面積，再動手操作多項式減法「去括號全變號」",

    mountLab(container) {
      let activeTab = "formula";
      // Tab 1
      let a = 6, b = 3;
      let fType = "plus"; // "plus" | "minus" | "diff"
      // Tab 2
      let caseIdx = 0;
      let flipped = false;
      let merged = false;

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "formula" ? "active" : ""}" data-tab="formula">📐 實驗一：乘法公式視覺與速算</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "polysub" ? "active" : ""}" data-tab="polysub">🔴 實驗二：多項式減法「去括號全變號」</button>
          </div>
          <div class="lab-stage" id="poly-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((btn) => {
          btn.addEventListener("click", () => {
            activeTab = btn.getAttribute("data-tab");
            render();
          });
        });

        const stage = container.querySelector("#poly-stage");
        if (activeTab === "formula") renderFormulaTab(stage);
        else renderPolySubTab(stage);
      }

      function renderFormulaTab(stage) {
        let eqBox = "";
        if (fType === "plus") {
          const sum = a + b;
          eqBox = `
            <div style="font-family:var(--font-mono);font-size:1.18rem;font-weight:900;margin-bottom:8px;">
              (${a} + ${b})² ＝ <span style="color:var(--accent);">${a}²</span> + <span style="color:var(--bad);">2×${a}×${b}</span> + <span style="color:var(--elem-color);">${b}²</span>
            </div>
            <div style="font-family:var(--font-mono);font-size:1.05rem;">
              ＝ ${a * a} + <strong style="color:var(--bad);">${2 * a * b}</strong> + ${b * b} ＝ <strong style="color:var(--good);">${sum * sum}</strong>
            </div>
            <div style="margin-top:10px;font-size:0.88rem;color:var(--bad);font-weight:700;">
              ❌ 如果漏掉中間 2ab，只算 ${a}² + ${b}² = ${a * a + b * b}，足足少了紅色兩塊 ${2 * a * b}！
            </div>
          `;
        } else if (fType === "minus") {
          const big = Math.max(a, b) * 10;
          const sm = Math.min(a, b);
          const ans = (big - sm) * (big - sm);
          eqBox = `
            <div style="font-size:0.88rem;color:var(--ink-soft);margin-bottom:6px;">差的平方速算範例：<strong>${big - sm}² = (${big} − ${sm})²</strong></div>
            <div style="font-family:var(--font-mono);font-size:1.12rem;font-weight:900;margin-bottom:8px;">
              (${big} − ${sm})² ＝ ${big}² <span style="color:var(--bad);">− 2×${big}×${sm}</span> <span style="color:var(--good);">+ ${sm}²</span>
            </div>
            <div style="font-family:var(--font-mono);font-size:1.05rem;">
              ＝ ${big * big} − ${2 * big * sm} + ${sm * sm} ＝ <strong style="color:var(--good);">${ans}</strong>
            </div>
            <div style="margin-top:8px;font-size:0.88rem;color:var(--bad);font-weight:700;">
              ⚠️ 盯緊最後一項是「<strong>+ b²</strong>（加號！）」，不是減 b²！
            </div>
          `;
        } else {
          const mid = a * 10;
          const d = b;
          eqBox = `
            <div style="font-size:0.88rem;color:var(--ink-soft);margin-bottom:6px;">平方差速算範例：<strong>${mid + d} × ${mid - d}</strong></div>
            <div style="font-family:var(--font-mono);font-size:1.15rem;font-weight:900;margin-bottom:8px;">
              (${mid} + ${d})(${mid} − ${d}) ＝ ${mid}² <span style="color:var(--bad);">−</span> ${d}²
            </div>
            <div style="font-family:var(--font-mono);font-size:1.05rem;">
              ＝ ${mid * mid} − ${d * d} ＝ <strong style="color:var(--good);">${mid * mid - d * d}</strong>
            </div>
            <div style="margin-top:8px;font-size:0.88rem;color:var(--accent);font-weight:700;">
              💡 看到兩個數對稱夾著一個整十／整百（如 102 × 98），立刻用平方差秒殺！
            </div>
          `;
        }

        stage.innerHTML = `
          <div class="lab-controls">
            <div class="control-group">
              <label>公式</label>
              <button type="button" class="btn btn-sm ${fType === "plus" ? "active" : ""}" data-ft="plus">(a + b)² 和的平方</button>
              <button type="button" class="btn btn-sm ${fType === "minus" ? "active" : ""}" data-ft="minus">(a − b)² 差的平方</button>
              <button type="button" class="btn btn-sm ${fType === "diff" ? "active" : ""}" data-ft="diff">(a + b)(a − b) 平方差</button>
            </div>
            <div class="control-group">
              <label>a：<strong>${a}</strong></label>
              <input id="poly-a" type="range" min="3" max="9" value="${a}">
            </div>
            <div class="control-group">
              <label>b：<strong>${b}</strong></label>
              <input id="poly-b" type="range" min="1" max="5" value="${b}">
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;align-items:center;">
            <div style="background:var(--surface);border:1.6px solid var(--border-soft);border-radius:12px;padding:10px;">
              ${renderSquareAreaSVG(a, b)}
            </div>
            <div style="background:var(--surface);border:1.8px solid var(--border);border-radius:12px;padding:16px;">
              ${eqBox}
            </div>
          </div>
        `;

        stage.querySelectorAll("[data-ft]").forEach((btn) => {
          btn.addEventListener("click", () => { fType = btn.getAttribute("data-ft"); renderFormulaTab(stage); });
        });
        stage.querySelector("#poly-a").addEventListener("input", (e) => { a = Number(e.target.value); renderFormulaTab(stage); });
        stage.querySelector("#poly-b").addEventListener("input", (e) => { b = Number(e.target.value); renderFormulaTab(stage); });
      }

      function renderPolySubTab(stage) {
        const c = POLY_SUB_CASES[caseIdx];
        const rhsRaw = c.rhsTerms.map((t, i) => {
          const abs = Math.abs(t.coef);
          const num = t.label && abs === 1 ? "" : String(abs);
          const sign = t.coef < 0 ? "− " : (i === 0 ? "" : "+ ");
          return `${sign}${num}${t.label}`;
        }).join(" ");

        const flippedVals = c.rhsTerms.map((t) => -t.coef);
        const sumVals = [
          c.lhsVals[0] + flippedVals[0],
          c.lhsVals[1] + flippedVals[1],
          c.lhsVals[2] + flippedVals[2]
        ];

        stage.innerHTML = `
          <div class="lab-controls">
            ${POLY_SUB_CASES.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === caseIdx ? "active" : ""}" data-ci="${i}">${item.title}</button>
            `).join("")}
            <button type="button" class="btn btn-sm btn-soft" id="psub-reset">↺ 重置</button>
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:18px;text-align:center;">
            <div style="font-family:var(--font-mono);font-size:1.25rem;font-weight:900;">
              (${c.lhs}) <span style="color:var(--bad);font-size:1.35em;">−</span> (${rhsRaw})
            </div>

            ${!flipped ? `
              <div style="margin-top:14px;">
                <button type="button" class="btn btn-primary" id="btn-flip-all">🔴 步驟 1：拆掉減號括號（裡面三項全部變號！）</button>
              </div>
            ` : `
              <div style="margin-top:14px;padding-top:12px;border-top:1.5px dashed var(--border-soft);">
                <div style="font-size:0.86rem;color:var(--bad);font-weight:800;margin-bottom:8px;">★ 減號分配進去：每一項正負號全部反轉！</div>
                <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;align-items:center;font-family:var(--font-mono);font-size:1.18rem;font-weight:900;">
                  <span style="padding:6px 10px;border-radius:9px;background:var(--surface-alt);">${c.lhs}</span>
                  ${c.rhsTerms.map((t) => {
                    const nv = -t.coef;
                    const s = nv < 0 ? "−" : "＋";
                    const abs = Math.abs(nv);
                    const num = t.label && abs === 1 ? "" : String(abs);
                    return `<span style="padding:6px 10px;border-radius:9px;border:2px solid var(--bad);background:var(--bad-bg);"><span style="color:var(--bad);text-decoration:underline;font-size:1.2em;">${s}</span> ${num}${t.label}</span>`;
                  }).join("")}
                </div>
                <div style="margin-top:12px;">
                  ${!merged
                    ? `<button type="button" class="btn btn-accent btn-sm" id="btn-merge-poly">步驟 2：同次方合併同類項 →</button>`
                    : `<div class="lab-feedback good" style="margin-top:0;text-align:left;">
                        <strong>🎉 合併結果：</strong>
                        <span class="math-inline" style="font-size:1.1rem;color:var(--good);">${fmtPolyResult(sumVals[0], sumVals[1], sumVals[2])}</span><br>
                        <small>x² 項：${c.lhsVals[0]} + (${flippedVals[0]}) = ${sumVals[0]}；x 項：${c.lhsVals[1]} + (${flippedVals[1]}) = ${sumVals[1]}；常數項：${c.lhsVals[2]} + (${flippedVals[2]}) = ${sumVals[2]}</small>
                      </div>`
                  }
                </div>
              </div>
            `}
          </div>
        `;

        stage.querySelectorAll("[data-ci]").forEach((b) => {
          b.addEventListener("click", () => { caseIdx = Number(b.getAttribute("data-ci")); flipped = false; merged = false; renderPolySubTab(stage); });
        });
        stage.querySelector("#psub-reset").addEventListener("click", () => { flipped = false; merged = false; renderPolySubTab(stage); });
        const flp = stage.querySelector("#btn-flip-all");
        if (flp) flp.addEventListener("click", () => { flipped = true; renderPolySubTab(stage); });
        const mrg = stage.querySelector("#btn-merge-poly");
        if (mrg) mrg.addEventListener("click", () => { merged = true; renderPolySubTab(stage); });
      }

      render();
    },

    principles: [
      `<strong>三大必背乘法公式</strong>：① <span class="math-inline">(a + b)² = a² + 2ab + b²</span>；② <span class="math-inline">(a − b)² = a² − 2ab + b²</span>；③ <span class="math-inline">(a + b)(a − b) = a² − b²</span>。`,
      `<strong>絕對不能忘記中間的 ±2ab</strong>：從正方形面積圖可知，(a + b)² 拆成 4 塊面積，除了 a² 和 b²，還有兩塊一樣大的長方形 ab！`,
      `<strong>多項式減法防雷步驟</strong>：遇到減去整個括號，先將括號內<strong>每一項正負號全部反轉</strong>（＋變−、−變＋），再把同次方（x² 跟 x²、x 跟 x、常數跟常數）合併。`,
      `<strong>直式加減與長除法必記「缺項補 0」</strong>：例如 3x² − 7 少了 x 項，排直式時要補成 3x² + 0x − 7 才不會對錯位！`
    ],

    keyTakeawayHTML: `
      <strong>(a ± b)² 展開有三項（尾項永遠是 + b²，別漏掉 ±2ab）！</strong><br>
      多項式相減 → <strong>括號內每一項通通變號</strong>再合併同類項！
    `,

    quizzes: [
      {
        type: "input",
        question: `利用平方差公式速算：<span class="math-inline">103 × 97</span> ＝ ？`,
        placeholder: "輸入整數",
        answer: ["9991"],
        hint: "看成 (100 + 3)(100 − 3) = 100² − 3² = 10000 − 9！",
        explain: "100² − 3² = 10000 − 9 = 9991！"
      },
      {
        type: "mcq",
        question: `化簡 <span class="math-inline">(3x² − 2x + 4) − (x² − 5x + 6)</span> 的結果為何？`,
        options: [
          "2x² − 7x + 10",
          "2x² + 3x − 2",
          "2x² − 7x − 2",
          "2x² + 3x + 10"
        ],
        answer: 1,
        hint: "先把後面括號去括號全變號：−x² + 5x − 6，再與前面合併！",
        wrongExplain: "檢查後兩項有沒有變號：−(−5x) 變 +5x，−(+6) 變 −6！",
        explain: "(3−1)x² + (−2+5)x + (4−6) = 2x² + 3x − 2！"
      }
    ],

    examFocus: [
      "利用 (a ± b)² 與平方差公式做大數速算（如 99.5²、199² − 99²、202 × 198）",
      "展開 (2x − 3)² 與多項式加減混合化簡（特別常考負號去括號）",
      "多項式長除法求商式與餘式（缺項補 0 是關鍵！）"
    ],

    traps: [
      "把 (2x − 3)² 錯展開成 4x² − 9 或 4x² − 6x + 9（中間是 −2×2x×3 = −12x！）。",
      "多項式相減只把括號內第一項變號，後面幾項沒變號。",
      "把 (a − b)² 的最後一項錯寫成 −b²（其實 (−b)² = +b² 永遠是正的！）。"
    ],

    examDrills: [
      {
        isCap: false,
        source: "國中八上第一次段考・乘法公式必考類題",
        trapTag: "(2x − 3)² 中間項 2ab 與尾項正負號",
        question: `計算 <span class="math-inline">(2x − 3)² − (2x + 3)(2x − 3)</span> 化簡後的結果為何？`,
        options: [
          "−12x + 18",
          "−12x",
          "−6x + 18",
          "18"
        ],
        answer: 0,
        optionTraps: {
          1: "💥 踩到「去括號沒變號」大雷！前面展開是 4x² − 12x + 9，後面平方差是 (4x² − 9)，相減時 −(−9) 要變 +9，9 + 9 = +18，不是抵消成 0！",
          2: "💥 踩到「2ab 漏乘 2」陷阱！(2x − 3)² 中間項是 −2 × (2x) × 3 = −12x，不是 −6x！",
          3: "💥 踩到「(a − b)² 漏掉中間 2ab」的頭號大雷！把 (2x − 3)² 錯寫成 4x² + 9，整個 −12x 都消失了！"
        },
        correctNote: "兩大公式展開＋減號去括號全變號，一次完美避開三顆段考雷！",
        solution: `① <span class="math-inline">(2x − 3)² = 4x² − 12x + 9</span><br>② <span class="math-inline">(2x + 3)(2x − 3) = 4x² − 9</span><br>③ 相減（記得加括號變號！）：<br><span class="math-inline">(4x² − 12x + 9) − (4x² − 9) = 4x² − 12x + 9 − 4x² + 9 = −12x + 18</span>，故選 <strong>(A)</strong>。`
      },
      {
        isCap: false,
        source: "會考高頻速算題型・平方差類題",
        trapTag: "平方差公式反向應用 a² − b² = (a+b)(a−b)",
        question: `計算 <span class="math-inline">199² − 99²</span> 之值為何？`,
        options: [
          "10000",
          "29800",
          "29900",
          "30000"
        ],
        answer: 1,
        optionTraps: {
          0: "💥 頭號誤區！把 199² − 99² 錯算成 (199 − 99)² = 100² = 10000！記住 a² − b² ≠ (a − b)²！",
          2: "計算 199 + 99 時進位粗心囉！199 + 99 = 298，再乘 100 是 29800。",
          3: "199 + 99 是 298，不是 300 喔！298 × 100 = 29800。"
        },
        correctNote: "用平方差 (199+99)(199−99) 3 秒心算秒殺！",
        solution: `套用平方差公式 <span class="math-inline">a² − b² = (a + b)(a − b)</span>：<br><span class="math-inline">199² − 99² = (199 + 99)(199 − 99) = 298 × 100 = 29800</span>，故選 <strong>(B)</strong>。`
      }
    ]
  };
})();
