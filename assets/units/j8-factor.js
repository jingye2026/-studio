/* ==========================================================================
   國中八年級｜因式分解：提公因式與十字交乘法實戰（j8-factor）
   清爽視覺版：互動 SVG 大叉叉 ✕ 十字交乘配對板 ＋ 提公因式視覺拆解
   ========================================================================== */

(function () {
  function fmtLinearFactor(a, b) {
    const xPart = a === 1 ? "x" : `${a}x`;
    const cPart = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
    return `(${xPart} ${cPart})`;
  }

  function fmtSignedX(n) {
    if (n === 0) return "0";
    if (n === 1) return "+x";
    if (n === -1) return "−x";
    return n > 0 ? `+${n}x` : `−${Math.abs(n)}x`;
  }

  const CROSS_PRESETS = [
    {
      title: "入門｜x² + 5x + 6",
      expr: "x² + 5x + 6",
      a: 1, b: 5, c: 6,
      leftOpts: [[1, 1]],
      rightOpts: [[1, 6], [2, 3], [-2, -3]],
      initL: 0, initR: 0
    },
    {
      title: "負常數｜x² − x − 12",
      expr: "x² − x − 12",
      a: 1, b: -1, c: -12,
      leftOpts: [[1, 1]],
      rightOpts: [[2, -6], [1, -12], [-3, 4], [3, -4]],
      initL: 0, initR: 0
    },
    {
      title: "首項非 1｜2x² + 7x + 3",
      expr: "2x² + 7x + 3",
      a: 2, b: 7, c: 3,
      leftOpts: [[2, 1]],
      rightOpts: [[3, 1], [1, 3], [-1, -3]],
      initL: 0, initR: 0
    },
    {
      title: "段考大魔王｜6x² − 11x − 10",
      expr: "6x² − 11x − 10",
      a: 6, b: -11, c: -10,
      leftOpts: [[6, 1], [3, 2]],
      rightOpts: [[1, -10], [2, -5], [-2, 5], [-5, 2]],
      initL: 0, initR: 0
    }
  ];

  const COMMON_CASES = [
    {
      title: "型 1｜先提公因式，再套平方差",
      raw: "2x² − 18",
      step1: `先提出共同因數 <strong style="color:var(--accent);">2</strong>：<span class="math-inline">2(x² − 9)</span>`,
      step2: `括號內 <span class="math-inline">x² − 3²</span> 再用平方差拆開：<strong style="color:var(--good);">2(x + 3)(x − 3)</strong>`,
      tip: "因式分解鐵律：永遠先檢查有沒有公因數可以提，而且要「分解到不能再拆」才算完成！"
    },
    {
      title: "型 2｜提共同括號（113 會考原題拆解！）",
      raw: "5x(5x − 2) − 4(5x − 2)²",
      step1: `前後都有共同括號 <strong style="color:var(--accent);">(5x − 2)</strong>！提出來變成：<span class="math-inline">(5x − 2) [ 5x − 4(5x − 2) ]</span>`,
      step2: `展開中括號（<span style="color:var(--bad);font-weight:900;">小心 −4 × (−2) = +8！</span>）：<span class="math-inline">5x − 20x + 8 = −15x + 8</span> ⇒ <strong style="color:var(--good);">(5x − 2)(−15x + 8)</strong>`,
      tip: "千萬別把整個原式硬展開再重配，直接提出共同括號 10 秒完工！"
    }
  ];

  function renderCrossSVG(p, r, q, s, targetB) {
    const d1 = p * s; // 左上 × 右下
    const d2 = r * q; // 左下 × 右上
    const sum = d1 + d2;
    const hit = sum === targetB;
    const lineCol = hit ? "var(--good)" : "var(--accent)";

    const pLbl = p === 1 ? "x" : `${p}x`;
    const rLbl = r === 1 ? "x" : `${r}x`;
    const qLbl = q >= 0 ? `+${q}` : `−${Math.abs(q)}`;
    const sLbl = s >= 0 ? `+${s}` : `−${Math.abs(s)}`;

    return `
      <svg viewBox="0 0 420 176" style="width:100%;max-width:460px;height:auto;display:block;margin:0 auto;" role="img" aria-label="十字交乘法互動圖">
        <!-- 左行 (頭拆解) -->
        <rect x="26" y="18" width="76" height="44" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.2"/>
        <text x="64" y="45" text-anchor="middle" font-size="20" font-weight="900" fill="var(--ink)">${pLbl}</text>

        <rect x="26" y="102" width="76" height="44" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.2"/>
        <text x="64" y="129" text-anchor="middle" font-size="20" font-weight="900" fill="var(--ink)">${rLbl}</text>

        <!-- 右行 (尾拆解) -->
        <rect x="196" y="18" width="76" height="44" rx="10" fill="var(--elem-bg)" stroke="var(--elem-color)" stroke-width="2.2"/>
        <text x="234" y="45" text-anchor="middle" font-size="20" font-weight="900" fill="var(--ink)">${qLbl}</text>

        <rect x="196" y="102" width="76" height="44" rx="10" fill="var(--elem-bg)" stroke="var(--elem-color)" stroke-width="2.2"/>
        <text x="234" y="129" text-anchor="middle" font-size="20" font-weight="900" fill="var(--ink)">${sLbl}</text>

        <!-- 中間大叉叉 ✕ -->
        <line x1="106" y1="42" x2="192" y2="122" stroke="${lineCol}" stroke-width="3" stroke-linecap="round"/>
        <line x1="106" y1="122" x2="192" y2="42" stroke="${lineCol}" stroke-width="3" stroke-linecap="round"/>

        <!-- 右側交叉相乘結果 -->
        <text x="292" y="45" font-size="16" font-weight="800" fill="var(--ink-soft)">→ ${fmtSignedX(d2)}</text>
        <text x="292" y="129" font-size="16" font-weight="800" fill="var(--ink-soft)">→ ${fmtSignedX(d1)}</text>

        <line x1="286" y1="142" x2="404" y2="142" stroke="var(--border)" stroke-width="2"/>
        <text x="345" y="165" text-anchor="middle" font-size="17" font-weight="900" fill="${hit ? "var(--good)" : "var(--bad)"}">
          合計 ${fmtSignedX(sum)} ${hit ? "✓ 命中！" : `(目標 ${fmtSignedX(targetB)})`}
        </text>
      </svg>
    `;
  }

  window.MATH_UNITS["j8-factor"] = {
    scenarioHTML: `
      <p style="margin:0;">
        因式分解就是把「展開好的多項式」還原回「兩個括號相乘」，也是解一元二次方程式最快的方法。<br>
        其中最常卡關的就是<strong>十字交乘法</strong>：<strong>「頭拆左邊、尾拆右邊，交叉相乘再相加，剛好湊出中間項就成功！」</strong>
      </p>
    `,
    labSubtitle: "親手切換左行頭拆解、右行尾拆解與上下對調，看大叉叉即時湊出中間項",

    mountLab(container) {
      let activeTab = "cross";
      // Tab 1
      let pIdx = 0;
      let lIdx = 0;
      let rPair = [1, 6];
      // Tab 2
      let cIdx = 0;
      let cStep = 0;

      function loadCross(idx) {
        pIdx = idx;
        const pr = CROSS_PRESETS[idx];
        lIdx = pr.initL;
        rPair = [...pr.rightOpts[pr.initR]];
      }
      loadCross(0);

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "cross" ? "active" : ""}" data-tab="cross">✖️ 實驗一：十字交乘法互動配對板</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "common" ? "active" : ""}" data-tab="common">🧩 實驗二：提公因式＆平方差反推</button>
          </div>
          <div class="lab-stage" id="fac-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((b) => {
          b.addEventListener("click", () => { activeTab = b.getAttribute("data-tab"); render(); });
        });
        const stage = container.querySelector("#fac-stage");
        if (activeTab === "cross") renderCross(stage);
        else renderCommon(stage);
      }

      function renderCross(stage) {
        const pr = CROSS_PRESETS[pIdx];
        const [p, r] = pr.leftOpts[lIdx];
        const [q, s] = rPair;
        const sum = p * s + r * q;
        const hit = sum === pr.b;

        stage.innerHTML = `
          <div class="lab-controls">
            ${CROSS_PRESETS.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === pIdx ? "active" : ""}" data-pi="${i}">${item.title}</button>
            `).join("")}
          </div>

          <div style="text-align:center;font-family:var(--font-mono);font-size:1.35rem;font-weight:900;margin-bottom:10px;">
            目標分解：${pr.expr}（要湊出中間項 <span style="color:var(--bad);">${fmtSignedX(pr.b)}</span>）
          </div>

          <div class="lab-controls" style="justify-content:center;">
            ${pr.leftOpts.length > 1 ? `
              <div class="control-group">
                <label>左行（拆 ${pr.a}x²）</label>
                ${pr.leftOpts.map(([a1, a2], i) => `
                  <button type="button" class="btn btn-sm ${i === lIdx ? "active" : ""}" data-li="${i}">${a1}x, ${a2}x</button>
                `).join("")}
              </div>
            ` : ""}
            <div class="control-group" style="flex-wrap:wrap;">
              <label>右行（拆 ${pr.c}）</label>
              ${pr.rightOpts.map(([b1, b2], i) => {
                const same = b1 === q && b2 === s;
                return `<button type="button" class="btn btn-sm ${same ? "active" : ""}" data-ri="${i}">(${b1}, ${b2})</button>`;
              }).join("")}
            </div>
            <button type="button" class="btn btn-sm btn-soft" id="btn-swap-r">↕ 上下對調右邊</button>
            <button type="button" class="btn btn-sm btn-soft" id="btn-flip-r">± 右邊同時變號</button>
          </div>

          <div style="background:var(--surface);border:2px solid ${hit ? "var(--good)" : "var(--border)"};border-radius:14px;padding:14px;">
            ${renderCrossSVG(p, r, q, s, pr.b)}
          </div>

          ${hit ? `
            <div class="lab-feedback good">
              🎉 <strong>十字交乘配對成功！橫著寫出兩個括號：</strong><br>
              <span class="math-inline" style="font-size:1.2rem;color:var(--good);">${pr.expr} ＝ ${fmtLinearFactor(p, q)}${fmtLinearFactor(r, s)}</span><br>
              <small>⚠️ 記住口訣：「<strong>交叉相乘檢查、橫著寫出答案</strong>」（上排一組括號、下排一組括號）！</small>
            </div>
          ` : `
            <div class="lab-feedback warn">
              還沒湊出中間項 <strong>${fmtSignedX(pr.b)}</strong>（目前是 ${fmtSignedX(sum)}）。試著點選別組右邊拆法、或按「↕ 上下對調右邊」「± 同時變號」看看！
            </div>
          `}
        `;

        stage.querySelectorAll("[data-pi]").forEach((b) => {
          b.addEventListener("click", () => { loadCross(Number(b.getAttribute("data-pi"))); renderCross(stage); });
        });
        stage.querySelectorAll("[data-li]").forEach((b) => {
          b.addEventListener("click", () => { lIdx = Number(b.getAttribute("data-li")); renderCross(stage); });
        });
        stage.querySelectorAll("[data-ri]").forEach((b) => {
          b.addEventListener("click", () => { rPair = [...pr.rightOpts[Number(b.getAttribute("data-ri"))]]; renderCross(stage); });
        });
        stage.querySelector("#btn-swap-r").addEventListener("click", () => {
          rPair = [rPair[1], rPair[0]];
          renderCross(stage);
        });
        stage.querySelector("#btn-flip-r").addEventListener("click", () => {
          rPair = [-rPair[0], -rPair[1]];
          renderCross(stage);
        });
      }

      function renderCommon(stage) {
        const c = COMMON_CASES[cIdx];
        stage.innerHTML = `
          <div class="lab-controls">
            ${COMMON_CASES.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === cIdx ? "active" : ""}" data-ci="${i}">${item.title}</button>
            `).join("")}
          </div>
          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:18px;">
            <div style="font-family:var(--font-mono);font-size:1.3rem;font-weight:900;margin-bottom:12px;">原多項式：${c.raw}</div>
            ${cStep >= 1 ? `<div style="padding:10px 12px;border-radius:10px;background:var(--surface-alt);margin-bottom:8px;"><strong>步驟 1：</strong>${c.step1}</div>` : ""}
            ${cStep >= 2 ? `<div class="lab-feedback good" style="margin-top:0;"><strong>步驟 2：</strong>${c.step2}<div style="margin-top:6px;font-size:0.88rem;">💡 ${c.tip}</div></div>` : `
              <button type="button" class="btn btn-primary btn-sm" id="btn-com-next">顯示下一步（${cStep + 1} / 2）→</button>
            `}
          </div>
        `;
        stage.querySelectorAll("[data-ci]").forEach((b) => {
          b.addEventListener("click", () => { cIdx = Number(b.getAttribute("data-ci")); cStep = 0; renderCommon(stage); });
        });
        const nxt = stage.querySelector("#btn-com-next");
        if (nxt) nxt.addEventListener("click", () => { cStep++; renderCommon(stage); });
      }

      render();
    },

    principles: [
      `<strong>因式分解標準檢查順序</strong>：① <strong>先提公因式</strong>（數字、x 或共同括號）→ ② <strong>看乘法公式</strong>（平方差、完全平方）→ ③ <strong>十字交乘法</strong>。`,
      `<strong>十字交乘正負號速判</strong>：常數項 c 是「＋」→ 右邊兩數<strong>同號</strong>（跟中間項 b 同號）；常數項 c 是「−」→ 右邊兩數<strong>一正一負</strong>（大的跟 b 同號）。`,
      `<strong>最關鍵口訣：「交叉乘檢查，橫著寫答案！」</strong>不要把斜對角的兩個數錯寫在同一個括號裡！`
    ],

    keyTakeawayHTML: `
      <strong>一提公因式 → 二看公式 → 三十字交乘（交叉相乘湊中間項，橫著寫出兩個括號！）</strong>
    `,

    quizzes: [
      {
        type: "mcq",
        question: `因式分解 <span class="math-inline">x² − 2x − 15</span> 的結果為何？`,
        options: [
          "(x + 5)(x − 3)",
          "(x − 5)(x + 3)",
          "(x − 5)(x − 3)",
          "(x + 15)(x − 1)"
        ],
        answer: 1,
        hint: "常數項是 −15（一正一負），要相加等於中間項 −2，所以選 −5 和 +3！",
        explain: "−5 × 3 = −15 且 −5 + 3 = −2，所以是 (x − 5)(x + 3)！"
      },
      {
        type: "mcq",
        question: `因式分解 <span class="math-inline">3x² − 27</span>（需分解到最簡）為何？`,
        options: [
          "3(x² − 9)",
          "3(x − 3)²",
          "3(x + 3)(x − 3)",
          "(3x + 9)(x − 3)"
        ],
        answer: 2,
        hint: "先提公因數 3 得 3(x² − 9)，裡面 x² − 9 還能用平方差繼續拆！",
        wrongExplain: "注意 3(x² − 9) 還沒分解完喔！x² − 9 = (x + 3)(x − 3)！",
        explain: "先提 3 再套平方差：3(x² − 9) = 3(x + 3)(x − 3)！"
      }
    ],

    examFocus: [
      "提共同括號公因式（如 113 會考考題，結合減號分配律）",
      "首項係數不為 1 的十字交乘法（如 39x² + 5x − 14）",
      "由兩多項式求公因式（先各自因式分解再找共同括號）"
    ],

    traps: [
      "十字交乘算對了，寫答案時卻「斜著寫」進括號（正確要「橫著寫」！）。",
      "提出共同括號後，中括號裡忘記把前面負號分配變號（如 −4(5x−2) 漏掉 +8）。",
      "只提完公因數就停手（如 3(x² − 9) 忘記繼續拆成平方差）。"
    ],

    examDrills: [
      {
        isCap: true,
        source: "113 年國中教育會考（正式原題）",
        trapTag: "提共同括號＋負號分配律變號",
        question: `下列何者為多項式 <span class="math-inline">5x(5x − 2) − 4(5x − 2)²</span> 的因式分解？`,
        options: [
          "(5x − 2)(25x − 8)",
          "(5x − 2)(5x − 4)",
          "(5x − 2)(−15x + 8)",
          "(5x − 2)(−20x + 4)"
        ],
        answer: 2,
        optionTraps: {
          0: "💥 符號全搞反囉！中括號裡是 5x − 4(5x − 2) = 5x − 20x + 8 = −15x + 8，不是加起來！",
          1: "💥 頭號陷阱！你漏看了後面有個「平方」：(5x − 2)² 提出一個 (5x − 2) 後，裡面還留著一個 (5x − 2) 要乘 −4！",
          3: "提出 (5x − 2) 後忘記保留第一項的 5x，而且 −4 × (−2) = +8 不是 +4！"
        },
        correctNote: "113 會考原題一次過關！沒被平方與負號分配騙到！",
        solution: `提出共同括號 (5x − 2)：<br><span class="math-inline">(5x − 2) [ 5x − 4(5x − 2) ]</span><br>展開中括號（注意 −4 × (−2) = +8）：<br><span class="math-inline">= (5x − 2)(5x − 20x + 8) = (5x − 2)(−15x + 8)</span>，故選 <strong>(C)</strong>。`
      },
      {
        isCap: true,
        source: "111 年國中教育會考（正式原題）",
        trapTag: "首項非 1 十字交乘正負號配對",
        question: `多項式 <span class="math-inline">39x² + 5x − 14</span> 可因式分解成 <span class="math-inline">(3x + a)(bx + c)</span>，其中 a、b、c 均為整數，求 <strong>a + 2c</strong> 之值為何？`,
        options: [
          "−12",
          "−3",
          "3",
          "12"
        ],
        answer: 0,
        optionTraps: {
          1: "交叉配對時正負號或數字位置放反囉！39 = 3 × 13，要讓 3c + 13a = +5，只有 a = +2、c = −7（26 − 21 = +5）！",
          2: "檢查一下符號：a = +2、c = −7，所以 a + 2c = 2 + 2(−7) = −12！",
          3: "💥 踩到「正負號顛倒」大雷！你配成了 a = −2、c = +7，但這樣中間項會變成 −26 + 21 = −5x（跟題目的 +5x 相反！）"
        },
        correctNote: "漂亮拿下 111 會考大數字十字交乘原題！",
        solution: `① 首項 39 = 3 × 13 ⇒ <strong>b = 13</strong><br>② 拆 −14 = (+2) × (−7)，交叉相乘檢查：<br><span class="math-inline">3x × (−7) + 13x × (+2) = −21x + 26x = +5x</span> ✓<br>③ 橫著寫得 <span class="math-inline">(3x + 2)(13x − 7)</span> ⇒ a = 2, c = −7 ⇒ <strong>a + 2c = 2 + 2(−7) = −12</strong>，故選 <strong>(A)</strong>。`
      }
    ]
  };
})();
