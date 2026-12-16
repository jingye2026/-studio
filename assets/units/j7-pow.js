/* ==========================================================================
   國中七年級｜負數的乘方與括號陷阱（j7-pow）
   重點：-5² = -25, (-5)² = 25, (-5²) = -25, -(-5)² = -25
   ========================================================================== */

(function () {
  const SUP = { 2: "²", 3: "³", 4: "⁴" };

  const FORMS = [
    {
      id: "neg_plain",
      label: (a, n) => `-${a}${SUP[n]}`,
      tag: "沒括號",
      desc: "次方只管緊貼在它左邊的數字，最前面的負號在外面等！"
    },
    {
      id: "paren_base",
      label: (a, n) => `(-${a})${SUP[n]}`,
      tag: "括號包住負數",
      desc: "括號把「負號跟數字」綁成一個整體，次方管整個 (-a)！"
    },
    {
      id: "paren_inside",
      label: (a, n) => `(-${a}${SUP[n]})`,
      tag: "次方在括號裡面",
      desc: "陷阱！次方寫在括號「裡面」，所以它一樣只管數字，不管前面的負號！"
    },
    {
      id: "double_neg",
      label: (a, n) => `-(-${a})${SUP[n]}`,
      tag: "括號外還有負號",
      desc: "先算裡面的 (-a)ⁿ，算完後再被最外面的負號變一次號！"
    }
  ];

  function evalForm(formId, a, n) {
    const mag = Math.pow(a, n);
    if (formId === "neg_plain") {
      return {
        value: -mag,
        sign: "-",
        scopeText: `只管 ${a}`,
        outsideNeg: true,
        baseNeg: false,
        expandHTML: `<span style="color:var(--bad);font-weight:900;">－</span>(${Array(n).fill(a).join(" × ")})`,
        step2: `先算裡面 ${Array(n).fill(a).join(" × ")} = ${mag}，再補上外面等著的負號 → <strong>-${mag}</strong>`,
        ruleNote: `不論偶數次方或奇數次方，-${a}${SUP[n]} 永遠是<strong>負數</strong>！`
      };
    }
    if (formId === "paren_base") {
      const isEven = n % 2 === 0;
      const val = isEven ? mag : -mag;
      return {
        value: val,
        sign: isEven ? "+" : "-",
        scopeText: `管整個 (-${a})`,
        outsideNeg: false,
        baseNeg: true,
        expandHTML: Array(n).fill(`<span style="color:var(--accent);font-weight:800;">(-${a})</span>`).join(" × "),
        step2: isEven
          ? `共有 ${n} 個負號（偶數個），兩兩配對「負負得正」全變正 → <strong>+${mag}</strong>（寫作 ${mag}）`
          : `共有 ${n} 個負號（奇數個），兩兩配對後還多出 1 個負號 → <strong>-${mag}</strong>`,
        ruleNote: `括號保護了負號：<strong>偶次方變正、奇次方還是負</strong>！`
      };
    }
    if (formId === "paren_inside") {
      return {
        value: -mag,
        sign: "-",
        scopeText: `還是只管 ${a}！`,
        outsideNeg: true,
        baseNeg: false,
        expandHTML: `(<span style="color:var(--bad);font-weight:900;">－</span>(${Array(n).fill(a).join(" × ")}))`,
        step2: `括號只是把整個式子包起來，次方 ${n} 緊貼著 ${a}（在括號內），先算 ${a}${SUP[n]} = ${mag}，前面補負號 → <strong>-${mag}</strong>`,
        ruleNote: `超級大陷阱！(-${a}${SUP[n]}) 跟 -${a}${SUP[n]} <strong>完全一樣</strong>，千萬別被外層括號騙了！`
      };
    }
    // double_neg: -(-a)^n
    const innerEven = n % 2 === 0;
    const innerVal = innerEven ? mag : -mag;
    const val = -innerVal;
    return {
      value: val,
      sign: val > 0 ? "+" : "-",
      scopeText: `管 (-${a})，最外層還有一個「－」`,
      outsideNeg: true,
      baseNeg: true,
      expandHTML: `<span style="color:var(--bad);font-weight:900;">－</span>[ ${Array(n).fill(`(-${a})`).join(" × ")} ]`,
      step2: `先算裡面 (-${a})${SUP[n]} = ${innerVal > 0 ? "+" + innerVal : innerVal}，再套上最外面的負號：－(${innerVal > 0 ? "+" + innerVal : innerVal}) = <strong>${val > 0 ? "+" + val : val}</strong>`,
      ruleNote: `最外面的負號最後才動作：先把括號內次方算完，最後再變號！`
    };
  }

  function renderScopeSVG(formId, a, n) {
    // 視覺化「次方作用光罩」SVG
    const sup = SUP[n];
    const res = evalForm(formId, a, n);
    let innerSVG = "";

    if (formId === "neg_plain") {
      innerSVG = `
        <!-- 外面等著的負號 -->
        <rect x="112" y="42" width="44" height="58" rx="10" fill="var(--bad-bg)" stroke="var(--bad)" stroke-width="2" stroke-dasharray="4 3"/>
        <text x="134" y="79" text-anchor="middle" font-size="38" font-weight="900" fill="var(--bad)">−</text>
        <text x="134" y="122" text-anchor="middle" font-size="12" font-weight="800" fill="var(--bad)">在外面等！</text>
        <line x1="134" y1="102" x2="134" y2="110" stroke="var(--bad)" stroke-width="2"/>

        <!-- 次方光罩（只包住數字 a） -->
        <rect x="164" y="34" width="74" height="68" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.6"/>
        <text x="192" y="80" text-anchor="middle" font-size="40" font-weight="900" fill="var(--ink)">${a}</text>
        <text x="220" y="57" text-anchor="middle" font-size="24" font-weight="900" fill="var(--accent)">${n}</text>
        <text x="201" y="122" text-anchor="middle" font-size="12" font-weight="800" fill="var(--accent)">次方只管 ${a}</text>
      `;
    } else if (formId === "paren_base") {
      innerSVG = `
        <!-- 次方光罩（包住整個 (-a)） -->
        <rect x="108" y="34" width="136" height="68" rx="12" fill="var(--good-bg)" stroke="var(--good)" stroke-width="2.6"/>
        <text x="164" y="80" text-anchor="middle" font-size="38" font-weight="900" fill="var(--ink)">(−${a})</text>
        <text x="226" y="57" text-anchor="middle" font-size="24" font-weight="900" fill="var(--good)">${n}</text>
        <text x="176" y="122" text-anchor="middle" font-size="12" font-weight="800" fill="var(--good)">括號把「負號與 ${a}」一起送進次方！</text>
      `;
    } else if (formId === "paren_inside") {
      innerSVG = `
        <!-- 無效外層括號 -->
        <rect x="92" y="26" width="172" height="82" rx="14" fill="none" stroke="var(--ink-muted)" stroke-width="1.8" stroke-dasharray="6 4"/>
        <text x="106" y="79" text-anchor="middle" font-size="38" font-weight="700" fill="var(--ink-muted)">(</text>
        <text x="250" y="79" text-anchor="middle" font-size="38" font-weight="700" fill="var(--ink-muted)">)</text>

        <!-- 沒被次方管到的負號 -->
        <rect x="118" y="42" width="38" height="54" rx="8" fill="var(--bad-bg)" stroke="var(--bad)" stroke-width="2"/>
        <text x="137" y="77" text-anchor="middle" font-size="36" font-weight="900" fill="var(--bad)">−</text>

        <!-- 次方光罩（只包住 a） -->
        <rect x="162" y="36" width="72" height="62" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.5"/>
        <text x="188" y="79" text-anchor="middle" font-size="38" font-weight="900" fill="var(--ink)">${a}</text>
        <text x="216" y="56" text-anchor="middle" font-size="23" font-weight="900" fill="var(--accent)">${n}</text>

        <text x="178" y="126" text-anchor="middle" font-size="12" font-weight="800" fill="var(--bad)">⚠️ 次方在括號裡面 → 還是只管 ${a}，不管負號！</text>
      `;
    } else {
      innerSVG = `
        <!-- 最外層的負號 -->
        <rect x="74" y="40" width="42" height="58" rx="10" fill="var(--bad-bg)" stroke="var(--bad)" stroke-width="2" stroke-dasharray="4 3"/>
        <text x="95" y="78" text-anchor="middle" font-size="38" font-weight="900" fill="var(--bad)">−</text>
        <text x="95" y="122" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--bad)">最後變號</text>

        <!-- 內部 (-a)^n 光罩 -->
        <rect x="124" y="34" width="136" height="68" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.6"/>
        <text x="180" y="80" text-anchor="middle" font-size="38" font-weight="900" fill="var(--ink)">(−${a})</text>
        <text x="242" y="57" text-anchor="middle" font-size="24" font-weight="900" fill="var(--accent)">${n}</text>
        <text x="192" y="122" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--accent)">先算這整塊</text>
      `;
    }

    const eqColor = res.value >= 0 ? "var(--good)" : "var(--bad)";
    return `
      <svg viewBox="0 0 460 140" style="width:100%;max-width:520px;height:auto;display:block;margin:0 auto;" role="img" aria-label="次方作用範圍透視圖">
        ${innerSVG}
        <text x="292" y="80" text-anchor="middle" font-size="34" font-weight="900" fill="var(--ink-soft)">=</text>
        <rect x="316" y="38" width="128" height="62" rx="14" fill="var(--surface)" stroke="${eqColor}" stroke-width="2.6"/>
        <text x="380" y="79" text-anchor="middle" font-size="34" font-weight="900" fill="${eqColor}">
          ${res.value > 0 ? res.value : "−" + Math.abs(res.value)}
        </text>
        <text x="380" y="122" text-anchor="middle" font-size="12" font-weight="800" fill="${eqColor}">
          ${res.value > 0 ? "結果為正數（＋）" : "結果為負數（－）"}
        </text>
      </svg>
    `;
  }

  // Tab 2 魔鬼快篩題組
  const DRILL_BANK = [
    { expr: "-5²", ans: -25, opts: [25, -25, -10], why: "沒括號！次方只管 5，先算 5×5=25，前面負號保留 → -25。" },
    { expr: "(-5)²", ans: 25, opts: [25, -25, 10], why: "括號包住整個 -5，(-5)×(-5) 負負得正 → 25。" },
    { expr: "(-5²)", ans: -25, opts: [25, -25, -10], why: "大陷阱！次方寫在括號裡面，只管 5，所以 -(5×5) → -25。" },
    { expr: "-(-5)²", ans: -25, opts: [25, -25, 50], why: "先算裡面 (-5)² = 25，外面還有一個負號，合起來 → -25。" },
    { expr: "(-2)³", ans: -8, opts: [8, -8, -6], why: "(-2)×(-2)×(-2)，3 個負號（奇數個）相乘還是負的 → -8。" },
    { expr: "-(-2)³", ans: 8, opts: [8, -8, 6], why: "裡面 (-2)³ = -8，外面再多一個負號：-(-8) 負負得正 → 8！" },
    { expr: "-1¹⁰⁰", ans: -1, opts: [1, -1, -100], why: "沒有括號！先算 1¹⁰⁰ = 1，再補前面負號 → -1（不是 +1 喔！）。" },
    { expr: "(-1)¹⁰⁰", ans: 1, opts: [1, -1, 100], why: "100 個 (-1) 相乘，偶數個負號兩兩變正 → +1。" }
  ];

  window.MATH_UNITS["j7-pow"] = {
    scenarioHTML: `
      <p style="margin:0;">
        國一第一次段考，班上一半以上的同學都在這一題翻船：<br>
        <span class="math-inline">-5² = -25</span>、
        <span class="math-inline">(-5)² = 25</span>、
        <span class="math-inline">(-5²) = -25</span>、
        <span class="math-inline">-(-5)² = -25</span><br>
        明明長得幾乎一模一樣，為什麼只有 <strong>(-5)²</strong> 是正的？秘訣只有一句話：<strong>「看清楚次方緊貼在誰的右上角！」</strong>
      </p>
    `,
    labSubtitle: "切換 4 種必考寫法，用「次方透視光罩」一眼看穿負號有沒有一起乘方",

    mountLab(container) {
      let activeTab = "scope";
      let formId = "neg_plain";
      let a = 5;
      let n = 2;

      // Tab 2 狀態
      let drillIdx = 0;
      let drillScore = 0;
      let drillAnswered = false;
      let drillFeedback = null;

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "scope" ? "active" : ""}" data-tab="scope">🔍 實驗一：次方透視光罩</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "drill" ? "active" : ""}" data-tab="drill">⚡ 實驗二：魔鬼陷阱快篩（8 題）</button>
          </div>
          <div class="lab-stage" id="pow-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((btn) => {
          btn.addEventListener("click", () => {
            activeTab = btn.getAttribute("data-tab");
            render();
          });
        });

        const stage = container.querySelector("#pow-stage");
        if (activeTab === "scope") renderScopeTab(stage);
        else renderDrillTab(stage);
      }

      function renderScopeTab(stage) {
        const res = evalForm(formId, a, n);
        const curForm = FORMS.find((f) => f.id === formId);

        stage.innerHTML = `
          <div class="lab-controls">
            <div class="control-group" style="flex-wrap:wrap;">
              <label>點選寫法</label>
              ${FORMS.map((f) => `
                <button type="button" class="btn btn-sm ${f.id === formId ? "active" : ""}" data-form="${f.id}">
                  <span style="font-family:var(--font-mono);">${f.label(a, n)}</span>
                </button>
              `).join("")}
            </div>
            <div class="control-group">
              <label>數字 a：<strong>${a}</strong></label>
              <input id="pow-a" type="range" min="2" max="9" value="${a}">
            </div>
            <div class="control-group">
              <label>次方 n</label>
              ${[2, 3, 4].map((p) => `
                <button type="button" class="btn btn-sm ${p === n ? "active" : ""}" data-n="${p}">${p} 次方（${p % 2 === 0 ? "偶" : "奇"}）</button>
              `).join("")}
            </div>
          </div>

          <div style="background:var(--surface);border:1.6px solid var(--border-soft);border-radius:14px;padding:12px;">
            <div style="text-align:center;font-size:0.88rem;color:var(--ink-soft);margin-bottom:4px;">
              目前檢視：<strong>${curForm.tag}</strong> — ${curForm.desc}
            </div>
            ${renderScopeSVG(formId, a, n)}
          </div>

          <div class="lab-feedback" style="margin-top:14px;">
            <div style="margin-bottom:6px;"><strong>步驟 1｜展開成連乘：</strong> <span style="font-family:var(--font-mono);font-size:1.05rem;">${res.expandHTML}</span></div>
            <div style="margin-bottom:6px;"><strong>步驟 2｜判斷正負：</strong> ${res.step2}</div>
            <div style="color:var(--accent);font-weight:700;">💡 ${res.ruleNote}</div>
          </div>

          <div style="margin-top:14px;">
            <div style="font-weight:800;font-size:0.92rem;margin-bottom:8px;">📋 四胞胎並列總比較（底數 ${a}、${n} 次方）</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;">
              ${FORMS.map((f) => {
                const ev = evalForm(f.id, a, n);
                const isCur = f.id === formId;
                return `
                  <button type="button" data-form="${f.id}" style="text-align:left;cursor:pointer;padding:10px 12px;border-radius:11px;border:2px solid ${isCur ? "var(--ink)" : "var(--border-soft)"};background:var(--surface);">
                    <div style="font-family:var(--font-mono);font-size:1.15rem;font-weight:900;">${f.label(a, n)} = <span style="color:${ev.value > 0 ? "var(--good)" : "var(--bad)"};">${ev.value}</span></div>
                    <div style="font-size:0.78rem;color:var(--ink-muted);margin-top:2px;">${f.tag}</div>
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        `;

        stage.querySelectorAll("[data-form]").forEach((b) => {
          b.addEventListener("click", () => {
            formId = b.getAttribute("data-form");
            renderScopeTab(stage);
          });
        });
        stage.querySelector("#pow-a").addEventListener("input", (e) => {
          a = Number(e.target.value);
          renderScopeTab(stage);
        });
        stage.querySelectorAll("[data-n]").forEach((b) => {
          b.addEventListener("click", () => {
            n = Number(b.getAttribute("data-n"));
            renderScopeTab(stage);
          });
        });
      }

      function renderDrillTab(stage) {
        if (drillIdx >= DRILL_BANK.length) {
          stage.innerHTML = `
            <div style="text-align:center;padding:22px 12px;">
              <div style="font-size:2rem;margin-bottom:8px;">${drillScore === DRILL_BANK.length ? "🏆" : "💪"}</div>
              <h3 style="margin:0 0 8px;">快篩完成！你答對了 ${drillScore} / ${DRILL_BANK.length} 題</h3>
              <p style="color:var(--ink-soft);margin:0 0 16px;">
                ${drillScore === DRILL_BANK.length
                  ? "太猛了！四種括號與負號陷阱已經完全騙不到你！"
                  : "建議回到「次方透視光罩」再比較一次錯掉的寫法，然後重新挑戰滿分！"}
              </p>
              <button type="button" class="btn btn-primary" id="drill-restart">再練一次</button>
            </div>
          `;
          stage.querySelector("#drill-restart").addEventListener("click", () => {
            drillIdx = 0;
            drillScore = 0;
            drillAnswered = false;
            drillFeedback = null;
            renderDrillTab(stage);
          });
          return;
        }

        const q = DRILL_BANK[drillIdx];
        stage.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;font-size:0.9rem;color:var(--ink-soft);">
            <span>第 <strong>${drillIdx + 1}</strong> / ${DRILL_BANK.length} 題</span>
            <span>目前答對：<strong>${drillScore}</strong> 題</span>
          </div>
          <div style="text-align:center;background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:22px;margin-bottom:14px;">
            <div style="font-size:0.88rem;color:var(--ink-muted);margin-bottom:4px;">請問下列式子的值是多少？</div>
            <div style="font-family:var(--font-mono);font-size:2.4rem;font-weight:900;">${q.expr} ＝ ？</div>
          </div>
          <div class="quiz-options">
            ${q.opts.map((opt) => {
              let cls = "";
              if (drillAnswered) {
                if (opt === q.ans) cls = "correct";
                else if (drillFeedback && drillFeedback.picked === opt) cls = "wrong";
              }
              return `<button type="button" class="quiz-opt ${cls}" data-pick="${opt}" style="text-align:center;font-family:var(--font-mono);font-size:1.15rem;" ${drillAnswered ? "disabled" : ""}>${opt}</button>`;
            }).join("")}
          </div>
          ${drillFeedback ? `
            <div class="lab-feedback ${drillFeedback.ok ? "good" : "bad"}">
              <strong>${drillFeedback.ok ? "🎉 答對！" : "❌ 踩到陷阱囉！"}</strong> ${q.why}
              <div style="margin-top:10px;">
                <button type="button" class="btn btn-primary btn-sm" id="drill-next">${drillIdx + 1 < DRILL_BANK.length ? "下一題 →" : "看成績 →"}</button>
              </div>
            </div>
          ` : ""}
        `;

        stage.querySelectorAll("[data-pick]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (drillAnswered) return;
            const picked = Number(btn.getAttribute("data-pick"));
            drillAnswered = true;
            const ok = picked === q.ans;
            if (ok) drillScore++;
            drillFeedback = { ok, picked };
            renderDrillTab(stage);
          });
        });

        const nextBtn = stage.querySelector("#drill-next");
        if (nextBtn) {
          nextBtn.addEventListener("click", () => {
            drillIdx++;
            drillAnswered = false;
            drillFeedback = null;
            renderDrillTab(stage);
          });
        }
      }

      render();
    },

    principles: [
      `<strong>運算優先順序：乘方（次方）比前面的「負號」更先算！</strong>所以 <span class="math-inline">-5²</span> 意思是「先算 5² = 25，再取相反數 → -25」。`,
      `<strong>只有當次方寫在「右括號外面」時，負號才會一起乘方</strong>：例如 <span class="math-inline">(-5)² = (-5) × (-5) = +25</span>。`,
      `<strong>次方寫在「括號裡面」是障眼法</strong>：<span class="math-inline">(-5²)</span> 裡面一樣是先算 5² 再加負號，所以答案還是 <strong>-25</strong>！`,
      `<strong>括號外還有負號時，由內而外算</strong>：<span class="math-inline">-(-5)²</span> 先把裡面的 (-5)² 算出 25，再套上最外面的負號變成 <strong>-25</strong>；而 <span class="math-inline">-(-5)³ = -(-125) = +125</span>。`
    ],

    keyTakeawayHTML: `
      先找<strong>「次方緊貼著誰」</strong>：<br>
      ① 緊貼著 <strong>)</strong>（如 <code>(-5)²</code>）→ 負號一起乘方（偶正奇負）<br>
      ② 緊貼著 <strong>數字</strong>（如 <code>-5²</code>、<code>(-5²)</code>）→ 負號在外面等，算完再加負號！
    `,

    quizzes: [
      {
        type: "input",
        question: `計算：<span class="math-inline">(-4)² ＋ (-4²)</span> ＝ ？`,
        placeholder: "輸入整數",
        answer: ["0"],
        hint: "分開算：(-4)² = +16；(-4²) 的次方在括號裡面，所以是 -16！",
        wrongExplain: "再檢查一次第二項 (-4²)：它的次方寫在括號裡面，所以是 -16，不是 +16 喔！",
        explain: "(-4)² = 16，(-4²) = -16，兩者相加 16 + (-16) = 0！"
      },
      {
        type: "input",
        question: `計算：<span class="math-inline">-3² － (-2)³</span> ＝ ？`,
        placeholder: "輸入整數",
        answer: ["-1"],
        hint: "先算 -3² = -9，再算 (-2)³ = -8，最後算 (-9) - (-8)！",
        wrongExplain: "注意減去負數要「負負得正」：(-9) - (-8) = -9 + 8！",
        explain: "-3² = -9，(-2)³ = -8，所以 -9 - (-8) = -9 + 8 = -1！"
      },
      {
        type: "mcq",
        question: `下列哪一個式子的計算結果是<strong>正數</strong>？`,
        options: ["-6²", "(-6²)", "-(-6)²", "-(-6)³"],
        answer: 3,
        hint: "把四個選項分別算出來看看正負號！特別注意最後一個是 3 次方（奇數次方）。",
        explain: "-6² = -36、(-6²) = -36、-(-6)² = -36，只有 -(-6)³ = -(-216) = +216 是正數！"
      }
    ],

    examFocus: [
      "綜合四則運算：結合 -a²、(-a)²、(-a²)、-(-a)³ 與加減乘除一起考",
      "1 與 -1 的超高次方：(-1)⁹⁹、(-1)¹⁰⁰、-1¹⁰⁰（必考！）",
      "比較大小題：把 -2⁴、(-2)⁴、(-2)³、-2³ 由小到大排列"
    ],

    traps: [
      "把 (-5²) 當成 (-5)²（沒看清次方是在括號內還是括號外！）",
      "看到 -(-5)² 就急著「負負得正」先消掉兩個負號（錯！次方優先於變號！）",
      "把 5² 誤算成 5 × 2 = 10（次方是連乘 5 × 5 = 25，不是乘以 2）。"
    ],

    examDrills: [
      {
        isCap: true,
        source: "112 年國中教育會考 第 1 題（正式原題）",
        trapTag: "奇數次方＆次方不是乘以 3",
        question: `算式 <span class="math-inline">(−3)³</span> 之值為何？`,
        options: [
          "−27",
          "−9",
          "9",
          "27"
        ],
        answer: 0,
        optionTraps: {
          1: "踩到「把 3³ 誤算成 3 × 3 = 9」的經典大雷！3³ 是 3 × 3 × 3 = 27，不是 3 × 3！",
          2: "同時踩了兩顆雷：3³ 不是 9，而且 3 次方是奇數次方，結果應該是負數！",
          3: "以為有括號就一定是正數！錯！括號包住負數時要看次方奇偶：偶數次方變正、奇數次方（3 次）還是負的！"
        },
        correctNote: "會考第 1 題專門檢驗連乘觀念與奇數次方正負號，穩穩拿分！",
        solution: `<span class="math-inline">(−3)³ = (−3) × (−3) × (−3)</span><br>① 3 個負號（奇數個）⇒ 結果為負數。<br>② 數字連乘 3 × 3 × 3 = 27 ⇒ 答案為 <strong>−27</strong>，故選 <strong>(A)</strong>。`
      },
      {
        isCap: false,
        source: "國中七上第一次段考・必考陷阱類題",
        trapTag: "(-5)² vs -5² vs (-5²) 混合雷區",
        question: `計算 <span class="math-inline">(−5)² − 5² − (−5²)</span> 之值為何？`,
        options: [
          "−25",
          "0",
          "25",
          "75"
        ],
        answer: 2,
        optionTraps: {
          0: "抓到了！你把最後一項 (−5²) 看成 (−5)² = +25 了！算成 25 − 25 − 25 = −25。仔細看：次方 2 寫在括號「裡面」，所以 (−5²) = −25！",
          1: "前面 (−5)² − 5² = 25 − 25 = 0 沒錯，但後面還有「− (−5²)」，也就是 −(−25) = +25，不能直接抵消成 0 喔！",
          3: "你把中間的「− 5²」也當成 +25 了！5² 前面是減號，所以 25 − 25 = 0，再加上最後的 −(−25) = +25！"
        },
        correctNote: "連過三關！看清 (−5²) 次方在括號裡面，而且減去負數變加號！",
        solution: `分別拆開每一項：<br>① <span class="math-inline">(−5)² = (−5)×(−5) = 25</span><br>② <span class="math-inline">5² = 25</span><br>③ <span class="math-inline">(−5²) = −(5×5) = −25</span>（次方在括號內，只管 5！）<br>代回原式：<span class="math-inline">25 − 25 − (−25) = 0 + 25 = 25</span>，故選 <strong>(C)</strong>。`
      }
    ]
  };
})();
