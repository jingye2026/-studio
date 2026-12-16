/* ==========================================================================
   國中七年級｜一元一次方程式：移項與去分母（j7-linear）
   清爽視覺版：點擊算式積木跨過「＝」紅橋自動變號 ＋ 去分母每項同乘視覺板
   ========================================================================== */

(function () {
  const { fracHTML } = window.MathCore;

  function fmtChipHTML(term, isFirst) {
    const abs = Math.abs(term.coef);
    const body = term.type === "x" ? (abs === 1 ? "x" : `${abs}x`) : String(abs);
    const showSign = term.coef < 0 || !isFirst || term.justMoved;
    if (!showSign) return body;
    const signChar = term.coef < 0 ? "−" : "＋";
    if (term.justMoved) {
      return `<span style="color:var(--bad);font-size:1.32em;font-weight:900;text-decoration:underline;">${signChar}</span> ${body}`;
    }
    return `${signChar} ${body}`;
  }

  function fmtSignAndBody(term) {
    const abs = Math.abs(term.coef);
    const sign = term.coef < 0 ? "−" : "＋";
    const body = term.type === "x" ? (abs === 1 ? "x" : `${abs}x`) : String(abs);
    return { sign, body };
  }

  const BRIDGE_PRESETS = [
    {
      title: "基本移項｜3x − 7 = 11",
      hasBracket: false,
      left: [{ id: "a", type: "x", coef: 3 }, { id: "b", type: "c", coef: -7 }],
      right: [{ id: "c", type: "c", coef: 11 }],
      checkText: (x) => `3(${x}) − 7 = ${3 * x - 7} ＝ 11 ✓`
    },
    {
      title: "兩邊都有 x｜5x − 4 = 2x + 11",
      hasBracket: false,
      left: [{ id: "a", type: "x", coef: 5 }, { id: "b", type: "c", coef: -4 }],
      right: [{ id: "c", type: "x", coef: 2 }, { id: "d", type: "c", coef: 11 }],
      checkText: (x) => `左 5(${x}) − 4 = ${5 * x - 4}，右 2(${x}) + 11 = ${2 * x + 11} ✓`
    },
    {
      title: "負號去括號｜3x − 2(x − 4) = 15",
      hasBracket: true,
      bracketExpr: "− 2(x − 4)",
      bracketNote: "分配律展開：−2 × x = −2x，−2 × (−4) = +8（負負得正！）",
      leftRaw: [{ id: "a", type: "x", coef: 3 }],
      leftExpanded: [
        { id: "a", type: "x", coef: 3 },
        { id: "b1", type: "x", coef: -2, fromBracket: true },
        { id: "b2", type: "c", coef: 8, fromBracket: true }
      ],
      right: [{ id: "c", type: "c", coef: 15 }],
      checkText: (x) => `3(${x}) − 2(${x} − 4) = ${3 * x - 2 * (x - 4)} ＝ 15 ✓`
    }
  ];

  window.MATH_UNITS["j7-linear"] = {
    scenarioHTML: `
      <p style="margin:0;">
        解一元一次方程式的核心就像整理房間：<strong>「x 放一邊，常數放一邊」</strong>。<br>
        唯一規則只有兩句：<strong>① 跨過等號「＝」就要變號（<span style="color:var(--bad);font-weight:900;">− 變 ＋</span>、<span style="color:var(--bad);font-weight:900;">＋ 變 −</span>）</strong>；<strong>② 遇到分數去分母，左右每一項通通都要乘！</strong>
      </p>
    `,
    labSubtitle: "直接點擊積木讓它跨過「＝」橋變號，或切換分頁操作去分母同乘",

    mountLab(container) {
      let activeTab = "bridge";

      // Tab 1（跨過等號橋）狀態
      let presetIdx = 0;
      let bracketExpanded = false;
      let leftTerms = [];
      let rightTerms = [];
      let lastMoved = "";
      let showFinal = false;

      // Tab 2（去分母視覺板）狀態
      let mult = 1;
      let denExpanded = false;

      function loadPreset(idx) {
        presetIdx = idx;
        const p = BRIDGE_PRESETS[idx];
        bracketExpanded = !p.hasBracket;
        leftTerms = (p.hasBracket ? p.leftRaw : p.left).map((t) => ({ ...t }));
        rightTerms = p.right.map((t) => ({ ...t }));
        lastMoved = "";
        showFinal = false;
      }

      loadPreset(0);

      function isCleanSplit() {
        if (!bracketExpanded) return false;
        const lx = leftTerms.filter((t) => t.type === "x").length;
        const lc = leftTerms.filter((t) => t.type === "c").length;
        const rx = rightTerms.filter((t) => t.type === "x").length;
        const rc = rightTerms.filter((t) => t.type === "c").length;
        return (lx > 0 && lc === 0 && rx === 0 && rc > 0) || (rx > 0 && rc === 0 && lx === 0 && lc > 0);
      }

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "bridge" ? "active" : ""}" data-tab="bridge">🌉 實驗一：點擊積木「跨過等號橋」</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "denom" ? "active" : ""}" data-tab="denom">🍰 實驗二：去分母「每項同乘」視覺板</button>
          </div>
          <div class="lab-stage" id="lin-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((b) => {
          b.addEventListener("click", () => {
            activeTab = b.getAttribute("data-tab");
            render();
          });
        });

        const stage = container.querySelector("#lin-stage");
        if (activeTab === "bridge") renderBridge(stage);
        else renderDenom(stage);
      }

      function renderBridge(stage) {
        const p = BRIDGE_PRESETS[presetIdx];
        const readyToSolve = isCleanSplit();

        const xSide = leftTerms.some((t) => t.type === "x") ? leftTerms : rightTerms;
        const cSide = xSide === leftTerms ? rightTerms : leftTerms;
        const sumX = xSide.reduce((s, t) => s + t.coef, 0);
        const sumC = cSide.reduce((s, t) => s + t.coef, 0);
        const solX = readyToSolve && sumX !== 0 ? sumC / sumX : null;

        function termBtnHTML(t, side, idx) {
          const isX = t.type === "x";
          const border = t.justMoved ? "var(--bad)" : (isX ? "var(--accent)" : "var(--elem-color)");
          const bg = isX ? "var(--accent-soft)" : "var(--elem-bg)";
          return `
            <button type="button" data-move="${side}:${t.id}"
              style="cursor:pointer;padding:10px 15px;border-radius:11px;border:${t.justMoved ? "2.6px" : "2px"} solid ${border};background:${bg};font-family:var(--font-mono);font-size:1.22rem;font-weight:900;color:var(--ink);transition:transform 0.12s;">
              ${fmtChipHTML(t, idx === 0)}
              <div style="font-size:0.7rem;color:${t.justMoved ? "var(--bad)" : "var(--ink-soft)"};font-family:var(--font-sans);font-weight:800;">
                ${t.justMoved ? "★ 剛跨橋變號！" : `點我移項 ${side === "L" ? "→" : "←"}`}
              </div>
            </button>
          `;
        }

        stage.innerHTML = `
          <div class="lab-controls">
            ${BRIDGE_PRESETS.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === presetIdx ? "active" : ""}" data-pre="${i}">${item.title}</button>
            `).join("")}
            <button type="button" class="btn btn-sm btn-soft" id="btn-reset-bridge">↺ 重置</button>
          </div>

          <div style="font-size:0.9rem;color:var(--ink-soft);margin-bottom:10px;">
            👆 <strong>口訣：x 放一邊，常數放一邊！</strong>（藍色是 x 項、橘色是常數）點一下積木跨過中間紅色「＝」橋，觀察紅色變號：
          </div>

          <!-- 等號橋視覺主舞台 -->
          <div style="display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center;background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:18px 14px;">
            <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;min-height:66px;padding:8px;border-radius:10px;background:var(--surface-alt);">
              ${leftTerms.map((t, i) => termBtnHTML(t, "L", i)).join("")}
              ${!bracketExpanded ? `
                <button type="button" id="btn-expand-br"
                  style="cursor:pointer;padding:10px 14px;border-radius:11px;border:2px dashed var(--bad);background:var(--bad-bg);font-family:var(--font-mono);font-size:1.15rem;font-weight:900;color:var(--bad);">
                  ${p.bracketExpr}
                  <div style="font-size:0.72rem;font-family:var(--font-sans);">點我先去括號！</div>
                </button>
              ` : ""}
              ${leftTerms.length === 0 && bracketExpanded ? `<span style="font-family:var(--font-mono);font-size:1.2rem;color:var(--ink-muted);">0</span>` : ""}
            </div>

            <div style="text-align:center;padding:4px 8px;">
              <div style="font-size:2rem;font-weight:900;color:var(--corner-mark);line-height:1;">＝</div>
              <div style="font-size:0.72rem;font-weight:800;color:var(--corner-mark);margin-top:4px;white-space:nowrap;">跨過就變號</div>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;min-height:66px;padding:8px;border-radius:10px;background:var(--surface-alt);">
              ${rightTerms.map((t, i) => termBtnHTML(t, "R", i)).join("")}
              ${rightTerms.length === 0 ? `<span style="font-family:var(--font-mono);font-size:1.2rem;color:var(--ink-muted);">0</span>` : ""}
            </div>
          </div>

          ${lastMoved ? `<div class="lab-feedback" style="margin-top:12px;">🔄 ${lastMoved}</div>` : ""}

          ${readyToSolve ? `
            <div class="lab-feedback good" style="margin-top:12px;">
              <div style="font-weight:800;margin-bottom:6px;">🎯 同類項整理完成！x 放一邊，常數放一邊：</div>
              <div style="font-family:var(--font-mono);font-size:1.15rem;font-weight:900;">
                ${sumX === 1 ? "x" : `${sumX}x`} = ${sumC}
                ${showFinal ? ` ⇒ <span style="background:var(--hl-yellow);padding:2px 8px;border-radius:6px;color:var(--ink);">x = ${solX}</span>` : ""}
              </div>
              ${!showFinal
                ? `<div style="margin-top:8px;"><button type="button" class="btn btn-primary btn-sm" id="btn-solve-x">${sumX === 1 ? "完成合併，檢視解答與驗算 →" : `兩邊同除以 ${sumX}，解出 x →`}</button></div>`
                : `<div style="margin-top:6px;font-size:0.92rem;">✅ 代回原式驗算：${p.checkText(solX)}</div>`
              }
            </div>
          ` : ""}
        `;

        stage.querySelectorAll("[data-pre]").forEach((b) => {
          b.addEventListener("click", () => {
            loadPreset(Number(b.getAttribute("data-pre")));
            renderBridge(stage);
          });
        });
        stage.querySelector("#btn-reset-bridge").addEventListener("click", () => {
          loadPreset(presetIdx);
          renderBridge(stage);
        });

        const expBtn = stage.querySelector("#btn-expand-br");
        if (expBtn) {
          expBtn.addEventListener("click", () => {
            bracketExpanded = true;
            leftTerms = p.leftExpanded.map((t) => ({ ...t }));
            lastMoved = `<strong>去括號完成！</strong>${p.bracketNote}`;
            renderBridge(stage);
          });
        }

        stage.querySelectorAll("[data-move]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (!bracketExpanded) {
              lastMoved = `<span style="color:var(--bad);font-weight:700;">請先點選紅色虛線括號「${p.bracketExpr}」展開去括號，再來移項！</span>`;
              renderBridge(stage);
              return;
            }
            const [side, id] = btn.getAttribute("data-move").split(":");
            const src = side === "L" ? leftTerms : rightTerms;
            const dst = side === "L" ? rightTerms : leftTerms;
            const idx = src.findIndex((t) => t.id === id);
            if (idx === -1) return;
            const [moved] = src.splice(idx, 1);
            leftTerms.forEach((t) => { t.justMoved = false; });
            rightTerms.forEach((t) => { t.justMoved = false; });
            const before = fmtSignAndBody(moved);
            moved.coef = -moved.coef;
            moved.justMoved = true;
            const after = fmtSignAndBody(moved);
            dst.push(moved);
            showFinal = false;
            lastMoved = `<strong><span style="color:var(--bad);font-size:1.12em;">${before.sign}</span> ${before.body}</strong> 跨過「＝」移到${side === "L" ? "右邊" : "左邊"} → 符號變換：<span style="background:var(--bad-bg);color:var(--bad);font-weight:900;padding:2px 8px;border-radius:6px;border:1.4px solid var(--bad);">${before.sign} 變 ${after.sign}</span> ⇒ 變成 <strong><span style="color:var(--bad);font-size:1.15em;">${after.sign}</span> ${after.body}</strong>！`;
            renderBridge(stage);
          });
        });

        const solveBtn = stage.querySelector("#btn-solve-x");
        if (solveBtn) {
          solveBtn.addEventListener("click", () => {
            showFinal = true;
            renderBridge(stage);
          });
        }
      }

      function renderDenom(stage) {
        const isLCM = mult === 6;
        stage.innerHTML = `
          <div class="lab-controls">
            <div class="control-group">
              <label>等號左右「每一項」同乘：</label>
              ${[1, 2, 3, 6].map((m) => `
                <button type="button" class="btn btn-sm ${mult === m ? "active" : ""}" data-m="${m}">
                  × ${m}${m === 6 ? "（最小公倍數！）" : ""}
                </button>
              `).join("")}
            </div>
          </div>

          <!-- 三張視覺色塊卡，強調右邊整數 2 也要同乘 -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;align-items:stretch;">
            <div style="background:var(--surface);border:2px solid ${isLCM ? "var(--good)" : "var(--border-soft)"};border-radius:12px;padding:14px;text-align:center;">
              <div style="font-size:0.78rem;color:var(--ink-muted);margin-bottom:6px;">第 ① 項（分母 2）</div>
              <div style="font-size:1.15rem;font-weight:800;">
                ${mult > 1 ? `<span style="color:var(--accent);">${mult} × </span>` : ""}${fracHTML("x + 1", 2)}
              </div>
              ${isLCM ? `<div style="margin-top:8px;color:var(--good);font-weight:900;font-family:var(--font-mono);">＝ 3(x + 1)</div>` : ""}
            </div>

            <div style="background:var(--surface);border:2px solid ${isLCM ? "var(--good)" : "var(--border-soft)"};border-radius:12px;padding:14px;text-align:center;">
              <div style="font-size:0.78rem;color:var(--ink-muted);margin-bottom:6px;">第 ② 項（分母 3，前面有負號！）</div>
              <div style="font-size:1.15rem;font-weight:800;">
                − ${mult > 1 ? `<span style="color:var(--accent);">${mult} × </span>` : ""}${fracHTML("x − 3", 3)}
              </div>
              ${isLCM ? `<div style="margin-top:8px;color:var(--good);font-weight:900;font-family:var(--font-mono);">＝ − 2(x − 3)</div>` : ""}
            </div>

            <div style="background:var(--surface);border:2px solid ${isLCM ? "var(--bad)" : "var(--border-soft)"};border-radius:12px;padding:14px;text-align:center;">
              <div style="font-size:0.78rem;color:var(--bad);font-weight:800;margin-bottom:6px;">右邊常數（最容易漏乘！）</div>
              <div style="font-size:1.25rem;font-weight:900;font-family:var(--font-mono);">
                ＝ ${mult > 1 ? `<span style="color:var(--bad);">${mult} × </span>` : ""}2
              </div>
              ${isLCM ? `<div style="margin-top:8px;color:var(--bad);font-weight:900;font-family:var(--font-mono);">＝ 12（不能留 2！）</div>` : ""}
            </div>
          </div>

          ${!isLCM ? `
            <div class="lab-feedback warn">
              ${mult === 1
                ? "👆 分母有 2 和 3，試著點上面的 <strong>× 6（最小公倍數）</strong>，看看三個色塊怎麼一次把分母全部消掉！"
                : `目前同乘 ${mult} 還消不掉另一個分母喔！2 和 3 的最小公倍數是 <strong>6</strong>，點「× 6」試試！`}
            </div>
          ` : `
            <div class="lab-feedback good">
              <strong>🎉 分母全部消失了！</strong>得到整數方程式：
              <span class="math-inline">3(x + 1) − 2(x − 3) = 12</span>
              <div style="margin-top:10px;">
                ${!denExpanded
                  ? `<button type="button" class="btn btn-primary btn-sm" id="btn-den-exp">展開括號並解出 x →</button>`
                  : `<div style="font-family:var(--font-mono);line-height:1.9;">
                      ① 展開（小心 −2 × (−3) = +6）：<strong>3x + 3 − 2x + 6 = 12</strong><br>
                      ② 合併移項：<strong>x + 9 = 12</strong> ⇒ <strong style="color:var(--good);">x = 3</strong>（驗算 4/2 − 0/3 = 2 ✓）
                    </div>`
                }
              </div>
            </div>
          `}
        `;

        stage.querySelectorAll("[data-m]").forEach((b) => {
          b.addEventListener("click", () => {
            mult = Number(b.getAttribute("data-m"));
            denExpanded = false;
            renderDenom(stage);
          });
        });
        const exp = stage.querySelector("#btn-den-exp");
        if (exp) exp.addEventListener("click", () => { denExpanded = true; renderDenom(stage); });
      }

      render();
    },

    principles: [
      `<strong>解方程式標準四步曲</strong>：① <strong>去分母</strong> → ② <strong>去括號</strong> → ③ <strong>移項整理（x 放一邊，常數放一邊）</strong> → ④ <strong>同除 x 係數</strong>。`,
      `<strong>移項變號法則</strong>：任何一項跨過等號「＝」到另一邊，<strong style="color:var(--bad);">「− 變 ＋」、「＋ 變 −」</strong>，「× 變 ÷」、「÷ 變 ×」。`,
      `<strong>去分母兩大鐵律</strong>：① 等號<strong>左右每一項（包含沒有分母的整數！）</strong>都要同乘分母的最小公倍數；② 約分後的<strong>分子多項式一定要加括號</strong>再展開！`,
      `<strong>最後花 3 秒驗算</strong>：把算出的 x 代回原本題目，只要左邊＝右邊就保證 100% 滿分。`
    ],

    keyTakeawayHTML: `
      <strong>去分母（每項都乘！）→ 去括號（負號變號！）→ 移項整理（x 放一邊，常數放一邊，跨過「＝」<span style="color:var(--bad);">− 變 ＋、＋ 變 −</span>）→ 代回驗算！</strong>
    `,

    quizzes: [
      {
        type: "input",
        question: `解方程式：<span class="math-inline">4x − 9 = 2x + 5</span>，請問 <strong>x</strong> 等於多少？`,
        placeholder: "輸入整數",
        answer: ["7"],
        hint: "把 2x 移左變 −2x、−9 移右變 +9，得到 4x − 2x = 5 + 9。",
        explain: "2x = 14 → x = 7（驗算：左 4×7−9 = 19，右 2×7+5 = 19 ✓）！"
      },
      {
        type: "input",
        question: `解方程式：<span class="math-inline">5x − 3(x − 2) = 16</span>，請問 <strong>x</strong> 等於多少？`,
        placeholder: "輸入整數",
        answer: ["5"],
        hint: "先去括號：注意 −3 × (−2) = +6！整條變成 5x − 3x + 6 = 16。",
        wrongExplain: "檢查一下 −3 × (−2) 有沒有變 +6！5x − 3x + 6 = 16 → 2x = 10。",
        explain: "5x − 3x + 6 = 16 → 2x = 10 → x = 5！"
      }
    ],

    examFocus: [
      "分數型一元一次方程式（去分母＋分子減法變號必考！）",
      "含負數括號與兩邊皆有 x 的移項化簡",
      "已知方程式的解，反推算式中未知係數 k 的值"
    ],

    traps: [
      "去分母同乘最小公倍數時，忘記乘等號另一邊的整數常數（如 (x+1)/2 = 3 錯寫成 x+1 = 3）。",
      "把分數前的減號漏掉括號（如 −(x−3)/3 乘 6 後錯寫成 −2x − 6，正確是 −2(x−3) = −2x + 6）。",
      "移項只搬過去卻忘記變號，或把 3x = 12 錯算成 x = 12 − 3。"
    ],

    examDrills: [
      {
        isCap: false,
        source: "國中七上段考・去分母雙重陷阱類題",
        trapTag: "去分母漏乘常數＋分子減法忘記變號",
        question: `解一元一次方程式 ${fracHTML("x + 1", 2)} − ${fracHTML("x − 3", 3)} = 2，則 <strong>x</strong> 之值為何？`,
        options: [
          "−7",
          "3",
          "5",
          "15"
        ],
        answer: 1,
        optionTraps: {
          0: "💥 踩到「去分母忘記乘右邊常數 2」的頭號大雷！你寫成 3(x+1) − 2(x−3) = 2 → x + 9 = 2 → x = −7，但右邊的 2 也要同乘 6 變成 12！",
          2: "💥 一次踩中兩顆雷！你不只忘記把右邊的 2 同乘 6，還把 −2(x−3) 錯展開成 −2x − 6（正確是 +6），算出 x − 3 = 2 → x = 5！",
          3: "💥 踩到「分子減法忘記加括號變號」的雷！你算成 3x + 3 − 2x − 6 = 12 → x − 3 = 12 → x = 15，漏了 −2 × (−3) = +6！"
        },
        correctNote: "成功躲過「漏乘常數」與「負號變號」兩顆頭號段考地雷！",
        solution: `① 等號左右每一項同乘分母最小公倍數 6：<br><span class="math-inline">3(x + 1) − 2(x − 3) = 12</span>（右邊 2×6 = 12！）<br>② 分配律去括號：<span class="math-inline">3x + 3 − 2x + 6 = 12</span>（注意 −2×(−3) = +6）<br>③ 合併移項：<span class="math-inline">x + 9 = 12</span> ⇒ <strong>x = 3</strong>（驗算 4/2 − 0/3 = 2 ✓），故選 <strong>(B)</strong>。`
      }
    ]
  };
})();
