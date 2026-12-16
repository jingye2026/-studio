/* ==========================================================================
   國中七年級｜四則運算：結合律與分配律（j7-ops）
   ========================================================================== */

(function () {
  const ASSOC_CASES = [
    {
      title: "題型 1｜加法結合律湊 −100",
      expr: "(-37) + 48 + (-63)",
      terms: ["(-37)", "+ 48", "+ (-63)"],
      pairIdx: [0, 2],
      pairResult: "-100",
      restText: "+ 48",
      finalAns: "-52",
      why: "觀察尾數 7 和 3 可以湊成 10！先把 (-37) 和 (-63) 結合湊成 -100，再算 -100 + 48 = -52，完全不用直式進退位！"
    },
    {
      title: "題型 2｜乘法結合律湊 +100",
      expr: "(-25) × 17 × (-4)",
      terms: ["(-25)", "× 17", "× (-4)"],
      pairIdx: [0, 2],
      pairResult: "+100",
      restText: "× 17",
      finalAns: "1700",
      why: "黃金搭檔：25 × 4 = 100！把 (-25) 和 (-4) 先結合（負負得正變 +100），再乘 17 秒出 1700！"
    },
    {
      title: "題型 3｜乘法結合律湊 −1000",
      expr: "(-125) × 9 × 8",
      terms: ["(-125)", "× 9", "× 8"],
      pairIdx: [0, 2],
      pairResult: "-1000",
      restText: "× 9",
      finalAns: "-9000",
      why: "黃金搭檔：125 × 8 = 1000！先把 (-125) × 8 結合得 -1000，再乘 9 秒殺得 -9000！"
    }
  ];

  const DIST_EXPAND = [
    {
      title: "展開 1｜負數分配律（注意變號！）",
      expr: "(-4) × (25 − 3)",
      step1: `把外面的 <strong style="color:var(--bad);">(-4)</strong> 分別乘進括號裡的「25」和「−3」`,
      step2: `<span class="math-inline">(-4) × 25 ＋ (-4) × (-3)</span>`,
      step3: `<span class="math-inline">-100 <strong style="color:var(--bad);">+ 12</strong> ＝ <strong>-88</strong></span><br><small style="color:var(--bad);font-weight:700;">⚠️ 注意第二項 (-4) × (-3) 負負得正變 +12，不要錯寫成 -12！</small>`
    },
    {
      title: "展開 2｜拆成整千速算（998 × 15）",
      expr: "998 × 15",
      step1: `把 998 改寫成離它最近的整千：<span class="math-inline">(1000 − 2) × 15</span>`,
      step2: `分配律展開：<span class="math-inline">1000 × 15 − 2 × 15</span>`,
      step3: `<span class="math-inline">15000 − 30 ＝ <strong style="color:var(--good);">14970</strong></span>（比直接硬乘快 5 倍！）`
    },
    {
      title: "展開 3｜代數式負數分配（幫解方程式鋪路）",
      expr: "(-3) × (2x − 5)",
      step1: `把 <strong style="color:var(--bad);">(-3)</strong> 乘進「2x」與「−5」兩項`,
      step2: `<span class="math-inline">(-3) × 2x ＋ (-3) × (-5)</span>`,
      step3: `<span class="math-inline"><strong style="color:var(--good);">-6x + 15</strong></span>（每一項都要乘到，且負負得正！）`
    }
  ];

  const DIST_FACTOR = [
    {
      title: "提公因數 1｜湊 +100",
      expr: "98 × 37 ＋ 2 × 37",
      common: "37",
      choices: ["98", "37", "2"],
      factored: "(98 + 2) × 37",
      result: "100 × 37 ＝ 3700",
      why: "兩邊都有 × 37！把共同的 37 提出到外面，裡面剩下 (98 + 2) = 100！"
    },
    {
      title: "提公因數 2｜負數湊 −100",
      expr: "(-73) × 49 − 27 × 49",
      common: "49",
      choices: ["-73", "49", "27"],
      factored: "(-73 − 27) × 49",
      result: "(-100) × 49 ＝ -4900",
      why: "兩邊都有 × 49！把 49 提出來，裡面 (-73 − 27) 剛好湊成 -100！"
    },
    {
      title: "提公因數 3｜共同數在前面",
      expr: "123 × (-56) ＋ 123 × (-44)",
      common: "123",
      choices: ["123", "-56", "-44"],
      factored: "123 × [ (-56) + (-44) ]",
      result: "123 × (-100) ＝ -12300",
      why: "把前面相同的 123 提出來，括號裡 (-56) + (-44) = -100，立刻算出 -12300！"
    }
  ];

  window.MATH_UNITS["j7-ops"] = {
    scenarioHTML: `
      <p style="margin:0;">
        看到 <span class="math-inline">(-73) × 49 − 27 × 49</span> 或 <span class="math-inline">(-25) × 17 × (-4)</span>，如果你直接拿筆硬乘，不但慢還超容易算錯！<br>
        國中四則運算高手不是算得快，而是懂得用<strong>結合律「湊整百整千」</strong>、用<strong>分配律「展開或提出公因數」</strong>，同時嚴守<strong>「減法與除法不能亂結合」</strong>的紅線！
      </p>
    `,
    labSubtitle: "親手配對湊整百、辨識減除禁忌，並演練分配律雙向計算",

    mountLab(container) {
      let activeTab = "assoc";
      // Tab 1
      let assocIdx = 0;
      let assocCombined = false;

      // Tab 2
      let distMode = "factor"; // "factor" | "expand"
      let factorIdx = 0;
      let factorPicked = null;
      let expandIdx = 0;
      let expandStep = 1;

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "assoc" ? "active" : ""}" data-tab="assoc">🤝 實驗一：結合律湊整＆減除禁忌</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "dist" ? "active" : ""}" data-tab="dist">🎁 實驗二：分配律（展開 ⇄ 提公因數）</button>
          </div>
          <div class="lab-stage" id="ops-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((btn) => {
          btn.addEventListener("click", () => {
            activeTab = btn.getAttribute("data-tab");
            render();
          });
        });

        const stage = container.querySelector("#ops-stage");
        if (activeTab === "assoc") renderAssocTab(stage);
        else renderDistTab(stage);
      }

      function renderAssocTab(stage) {
        const c = ASSOC_CASES[assocIdx];
        stage.innerHTML = `
          <div class="lab-controls">
            ${ASSOC_CASES.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === assocIdx ? "active" : ""}" data-aidx="${i}">${item.title}</button>
            `).join("")}
          </div>

          <div style="background:var(--surface);border:1.8px solid var(--border-soft);border-radius:12px;padding:16px;text-align:center;">
            <div style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:6px;">原算式（全部都是「連加」或「連乘」，可以自由交換＋結合！）</div>
            <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;font-family:var(--font-mono);font-size:1.3rem;font-weight:900;">
              ${c.terms.map((t, idx) => {
                const isPair = c.pairIdx.includes(idx);
                return `<span style="padding:6px 12px;border-radius:10px;border:2px solid ${assocCombined && isPair ? "var(--good)" : "var(--border-soft)"};background:${assocCombined && isPair ? "var(--good-bg)" : "var(--surface-alt)"};">${t}</span>`;
              }).join("")}
            </div>

            <div style="margin-top:14px;">
              ${!assocCombined
                ? `<button type="button" class="btn btn-primary" id="btn-combine">⚡ 把好朋友「結合」在一起湊整數！</button>`
                : `
                  <div style="font-family:var(--font-mono);font-size:1.25rem;font-weight:900;color:var(--good);">
                    ＝ [ ${c.terms[c.pairIdx[0]]} ${c.terms[c.pairIdx[1]]} ] ${c.restText}
                    ＝ <span style="background:var(--hl-yellow);padding:2px 8px;border-radius:6px;color:var(--ink);">${c.pairResult}</span> ${c.restText}
                    ＝ ${c.finalAns}
                  </div>
                `
              }
            </div>
          </div>

          ${assocCombined ? `<div class="lab-feedback good">🎉 ${c.why}</div>` : ""}

          <!-- 減法與除法不可亂結合警示 -->
          <div class="callout bad" style="margin-top:16px;">
            <div class="callout-title">🚫 紅線警報：減法與除法「沒有」結合律，千萬不能亂加括號！</div>
            <div class="two-col" style="margin-top:8px;">
              <div style="background:var(--surface);padding:10px 12px;border-radius:10px;font-size:0.9rem;">
                <strong>連減：<span class="math-inline">10 − 5 − 2</span></strong><br>
                ✅ 正確（由左而右）：(10 − 5) − 2 ＝ <strong>3</strong><br>
                ❌ 亂結合：10 − (5 − 2) ＝ 10 − 3 ＝ <strong>7</strong>（錯！）<br>
                💡 要加括號必須變號：10 − (5 <strong>+</strong> 2) ＝ 3 ✓
              </div>
              <div style="background:var(--surface);padding:10px 12px;border-radius:10px;font-size:0.9rem;">
                <strong>連除：<span class="math-inline">24 ÷ 6 ÷ 2</span></strong><br>
                ✅ 正確（由左而右）：(24 ÷ 6) ÷ 2 ＝ <strong>2</strong><br>
                ❌ 亂結合：24 ÷ (6 ÷ 2) ＝ 24 ÷ 3 ＝ <strong>8</strong>（錯！）<br>
                💡 要加括號必須變乘：24 ÷ (6 <strong>×</strong> 2) ＝ 2 ✓
              </div>
            </div>
          </div>
        `;

        stage.querySelectorAll("[data-aidx]").forEach((b) => {
          b.addEventListener("click", () => {
            assocIdx = Number(b.getAttribute("data-aidx"));
            assocCombined = false;
            renderAssocTab(stage);
          });
        });
        const comb = stage.querySelector("#btn-combine");
        if (comb) comb.addEventListener("click", () => { assocCombined = true; renderAssocTab(stage); });
      }

      function renderDistTab(stage) {
        stage.innerHTML = `
          <div class="lab-controls">
            <div class="control-group">
              <label>方向</label>
              <button type="button" class="btn btn-sm ${distMode === "factor" ? "active" : ""}" data-dmode="factor">反向：提出公因數（段考速算！）</button>
              <button type="button" class="btn btn-sm ${distMode === "expand" ? "active" : ""}" data-dmode="expand">正向：展開括號（負數變號！）</button>
            </div>
          </div>
          <div id="dist-body"></div>
        `;

        stage.querySelectorAll("[data-dmode]").forEach((b) => {
          b.addEventListener("click", () => {
            distMode = b.getAttribute("data-dmode");
            renderDistTab(stage);
          });
        });

        const body = stage.querySelector("#dist-body");
        if (distMode === "factor") {
          const item = DIST_FACTOR[factorIdx];
          body.innerHTML = `
            <div class="lab-controls">
              ${DIST_FACTOR.map((f, i) => `
                <button type="button" class="btn btn-sm ${i === factorIdx ? "active" : ""}" data-fidx="${i}">${f.title}</button>
              `).join("")}
            </div>
            <div style="background:var(--surface);border:1.8px solid var(--border);border-radius:12px;padding:18px;text-align:center;">
              <div style="font-family:var(--font-mono);font-size:1.35rem;font-weight:900;margin-bottom:12px;">${item.expr}</div>
              <div style="font-size:0.92rem;color:var(--ink-soft);margin-bottom:10px;">👇 請點選兩邊「共同都有乘到」的公因數把它提出來：</div>
              <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
                ${item.choices.map((ch) => `
                  <button type="button" class="btn ${factorPicked === ch ? (ch === item.common ? "active" : "") : ""}" data-pick="${ch}">提出 ${ch}</button>
                `).join("")}
              </div>
            </div>
            ${factorPicked ? (
              factorPicked === item.common
                ? `<div class="lab-feedback good">
                    <strong>🎉 太準了！提出公因數 ${item.common}：</strong><br>
                    <span class="math-inline">${item.expr}</span> ＝ <span class="math-inline">${item.factored}</span> ＝ <strong>${item.result}</strong><br>
                    <span style="font-size:0.9rem;">${item.why}</span>
                  </div>`
                : `<div class="lab-feedback bad">❌ 再看一次算式，前後兩組乘法「都有出現」的數字是哪一個？</div>`
            ) : ""}
          `;
          body.querySelectorAll("[data-fidx]").forEach((b) => {
            b.addEventListener("click", () => {
              factorIdx = Number(b.getAttribute("data-fidx"));
              factorPicked = null;
              renderDistTab(stage);
            });
          });
          body.querySelectorAll("[data-pick]").forEach((b) => {
            b.addEventListener("click", () => {
              factorPicked = b.getAttribute("data-pick");
              renderDistTab(stage);
            });
          });
        } else {
          const item = DIST_EXPAND[expandIdx];
          body.innerHTML = `
            <div class="lab-controls">
              ${DIST_EXPAND.map((e, i) => `
                <button type="button" class="btn btn-sm ${i === expandIdx ? "active" : ""}" data-eidx="${i}">${e.title}</button>
              `).join("")}
            </div>
            <div style="background:var(--surface);border:1.8px solid var(--border);border-radius:12px;padding:16px;">
              <div style="font-family:var(--font-mono);font-size:1.35rem;font-weight:900;margin-bottom:12px;">${item.expr}</div>
              <div style="display:grid;gap:8px;">
                <div style="padding:10px 12px;border-radius:9px;background:var(--surface-alt);"><strong>步驟 1：</strong>${item.step1}</div>
                ${expandStep >= 2 ? `<div style="padding:10px 12px;border-radius:9px;background:var(--surface-alt);"><strong>步驟 2：</strong>${item.step2}</div>` : ""}
                ${expandStep >= 3 ? `<div style="padding:10px 12px;border-radius:9px;background:var(--good-bg);border:1.5px solid var(--good);"><strong>步驟 3：</strong>${item.step3}</div>` : ""}
              </div>
              <div style="margin-top:12px;">
                ${expandStep < 3
                  ? `<button type="button" class="btn btn-primary btn-sm" id="exp-next">顯示下一步 →</button>`
                  : `<button type="button" class="btn btn-soft btn-sm" id="exp-reset">重新展開一次</button>`
                }
              </div>
            </div>
          `;
          body.querySelectorAll("[data-eidx]").forEach((b) => {
            b.addEventListener("click", () => {
              expandIdx = Number(b.getAttribute("data-eidx"));
              expandStep = 1;
              renderDistTab(stage);
            });
          });
          const nxt = body.querySelector("#exp-next");
          if (nxt) nxt.addEventListener("click", () => { expandStep++; renderDistTab(stage); });
          const rst = body.querySelector("#exp-reset");
          if (rst) rst.addEventListener("click", () => { expandStep = 1; renderDistTab(stage); });
        }
      }

      render();
    },

    principles: [
      `<strong>四則運算優先順序（不可違背）</strong>：① <strong>括號內</strong>由內而外 → ② <strong>乘方（次方）</strong> → ③ <strong>先乘除（同級由左而右）</strong> → ④ <strong>後加減</strong>。`,
      `<strong>結合律＆交換律（只限連加、連乘）</strong>：記住黃金湊整搭檔 <span class="math-inline">25 × 4 = 100</span>、<span class="math-inline">125 × 8 = 1000</span>，以及尾數互補湊十的加法組合。`,
      `<strong>分配律公式</strong>：<span class="math-inline">a × (b ± c) = a×b ± a×c</span>（正向展開），反過來 <span class="math-inline">a×c ± b×c = (a ± b) × c</span>（提出公因數）。`,
      `<strong>除法只有「右分配律」，沒有左分配律！</strong><span class="math-inline">(a + b) ÷ c = a÷c + b÷c</span> 是對的，但 <span class="math-inline">c ÷ (a + b) ≠ c÷a + c÷b</span>！`
    ],

    keyTakeawayHTML: `
      先算<strong>括號、次方、再乘除、最後加減</strong>；<br>
      看到相同數字乘來乘去 → 立刻用<strong>分配律提出公因數</strong>；遇到 <strong>25×4、125×8</strong> → 用<strong>結合律湊整百整千</strong>！
    `,

    quizzes: [
      {
        type: "input",
        question: `用結合律速算：<span class="math-inline">(-25) × 37 × (-4)</span> ＝ ？`,
        placeholder: "輸入整數",
        answer: ["3700"],
        hint: "先把 (-25) 和 (-4) 結合起來，負負得正變成 +100！",
        explain: "(-25) × (-4) = +100，再乘 37 得到 3700！"
      },
      {
        type: "input",
        question: `用分配律提出公因數：<span class="math-inline">(-68) × 19 − 32 × 19</span> ＝ ？`,
        placeholder: "輸入整數",
        answer: ["-1900"],
        hint: "兩邊都有 × 19！提出 19 變成 (-68 − 32) × 19。",
        wrongExplain: "括號裡面 (-68 − 32) = -100，再乘 19 等於 -1900 喔！",
        explain: "(-68 − 32) × 19 = (-100) × 19 = -1900！"
      },
      {
        type: "input",
        question: `四則順序陷阱題：<span class="math-inline">24 − 12 ÷ (-3) × 2</span> ＝ ？`,
        placeholder: "輸入整數",
        answer: ["32"],
        hint: "先乘除（且同級由左而右！）：先算 12 ÷ (-3) = -4，再乘 2 得 -8，最後算 24 − (-8)！",
        wrongExplain: "注意兩大陷阱：① 不可先算 24 - 12；② 乘除同級要由左而右先算 12 ÷ (-3) = -4，不可先算 (-3) × 2！",
        explain: "12 ÷ (-3) = -4，(-4) × 2 = -8，最後 24 − (-8) = 24 + 8 = 32！"
      }
    ],

    examFocus: [
      "利用分配律提出公因數速算（如 999×37、(-73)×49 − 27×49）",
      "含負數乘方、絕對值、多層括號的四則混合計算",
      "檢驗對「除法不能左分配」「連除不可亂結合」的觀念判斷"
    ],

    traps: [
      "乘除同級沒由左而右（例如 12 ÷ (-3) × 2 錯先算 (-3) × 2 = -6）。",
      "亂用除法左分配：把 12 ÷ (3 + 1) 錯拆成 12÷3 + 12÷1 = 16（正確是 12 ÷ 4 = 3！）。",
      "負數分配律只乘到第一項、忘記把負號一起乘給第二項。"
    ],

    examDrills: [
      {
        isCap: true,
        source: "102 年試辦會考 第 1 題（正式原題）",
        trapTag: "括號內先乘除＋減去負數",
        question: `算式 <span class="math-inline">−6 + 2 × [16 − (−32) ÷ 8]</span> 之值為何？`,
        options: [
          "−24",
          "−4",
          "30",
          "34"
        ],
        answer: 3,
        optionTraps: {
          0: "踩到「未先乘除後加減」的雷！切記不能先算外面的 −6 + 2，也不能在括號裡先算 16 − (−32)！",
          1: "順序或正負號有誤！先算中括號裡的除法 (−32) ÷ 8 = −4，再算 16 − (−4) = 20！",
          2: "很接近了！中括號算對 20、2 × 20 = 40，但前面是 −6 + 40 = 34，檢查看看最後加減有沒有粗心！"
        },
        correctNote: "四則順序與負負得正全部過關！",
        solution: `① 先算中括號內的除法：<span class="math-inline">(−32) ÷ 8 = −4</span><br>② 再算中括號內的減法：<span class="math-inline">16 − (−4) = 16 + 4 = 20</span><br>③ 先乘後加：<span class="math-inline">−6 + 2 × 20 = −6 + 40 = 34</span>，故選 <strong>(D)</strong>。`
      },
      {
        isCap: false,
        source: "國中七上段考・分配律必考類題",
        trapTag: "提出公因數時遺漏隱藏的「× 1」",
        question: `利用分配律計算：<span class="math-inline">199 × (−37) ＋ (−37) − 100 × (−37)</span> 之值為何？`,
        options: [
          "−3700",
          "−3663",
          "−11100",
          "3700"
        ],
        answer: 0,
        optionTraps: {
          1: "💥 頭號段考陷阱！你忘記把中間單獨的「+ (−37)」寫成「+ 1 × (−37)」了！漏掉 +1 就會誤算成 (199 − 100) × (−37) = −3663！",
          2: "最後一項前面是「減號（− 100）」，你卻在括號裡寫成 + 100，錯算成 (199 + 1 + 100) × (−37) = −11100！",
          3: "提出公因數括號湊出 100 很棒，但別漏掉公因數 (−37) 的負號啊！100 × (−37) = −3700！"
        },
        correctNote: "揪出隱藏的「1 × (−37)」並湊出整百，段考速算滿分！",
        solution: `把中間單獨的 (−37) 補上隱藏的 1：<br><span class="math-inline">199 × (−37) + 1 × (−37) − 100 × (−37)</span><br>提出共同的 (−37)：<span class="math-inline">= (199 + 1 − 100) × (−37) = 100 × (−37) = −3700</span>，故選 <strong>(A)</strong>。`
      }
    ]
  };
})();
