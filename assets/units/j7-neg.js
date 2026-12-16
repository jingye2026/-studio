/* ==========================================================================
   國中七年級｜正負數加減乘除與去括號（j7-neg）
   ========================================================================== */

(function () {
  function fmtNum(n) {
    return n < 0 ? `(${n})` : String(n);
  }

  function renderNumberLineSVG(start, delta, end) {
    const min = -16, max = 16;
    const W = 520, H = 122, pad = 28;
    const toX = (v) => pad + ((v - min) / (max - min)) * (W - pad * 2);
    const y = 78;

    const ticks = [];
    for (let v = min; v <= max; v += 2) {
      const x = toX(v);
      const isZero = v === 0;
      ticks.push(`
        <line x1="${x.toFixed(1)}" y1="${y - (isZero ? 10 : 6)}" x2="${x.toFixed(1)}" y2="${y + (isZero ? 10 : 6)}"
              stroke="${isZero ? "var(--corner-mark)" : "var(--border)"}" stroke-width="${isZero ? 2.6 : 1.4}"/>
        <text x="${x.toFixed(1)}" y="${y + 24}" text-anchor="middle" font-size="${isZero ? 12 : 10.5}"
              font-weight="${isZero ? 900 : 600}" fill="${isZero ? "var(--corner-mark)" : "var(--ink-soft)"}">${v}</text>
      `);
    }

    const sx = toX(start);
    const ex = toX(end);
    const midX = (sx + ex) / 2;
    const arcY = Math.max(18, y - 34 - Math.min(26, Math.abs(delta) * 2));
    const moveColor = delta >= 0 ? "var(--good)" : "var(--bad)";

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:560px;height:auto;display:block;margin:0 auto;" role="img" aria-label="正負數數線移動圖解">
        <defs>
          <marker id="nl-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="${moveColor}"/>
          </marker>
        </defs>
        <line x1="${pad - 12}" y1="${y}" x2="${W - pad + 12}" y2="${y}" stroke="var(--border)" stroke-width="2.2"/>
        ${ticks.join("")}

        ${delta !== 0 ? `
          <path d="M ${sx.toFixed(1)} ${y - 8} Q ${midX.toFixed(1)} ${arcY.toFixed(1)} ${ex.toFixed(1)} ${y - 10}"
                fill="none" stroke="${moveColor}" stroke-width="2.6" marker-end="url(#nl-arrow)"/>
          <text x="${midX.toFixed(1)}" y="${Math.max(14, arcY - 2).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="900" fill="${moveColor}">
            ${delta > 0 ? `向右走 +${delta}` : `向左走 ${delta}`}
          </text>
        ` : `<text x="${sx.toFixed(1)}" y="${y - 22}" text-anchor="middle" font-size="12" font-weight="800" fill="var(--ink-soft)">原地不動（+0）</text>`}

        <!-- 起點與終點 -->
        <circle cx="${sx.toFixed(1)}" cy="${y}" r="6" fill="var(--accent)" stroke="var(--surface)" stroke-width="2"/>
        <circle cx="${ex.toFixed(1)}" cy="${y}" r="7.5" fill="${moveColor}" stroke="var(--surface)" stroke-width="2"/>
        <text x="${sx.toFixed(1)}" y="${y + 39}" text-anchor="middle" font-size="11" font-weight="800" fill="var(--accent)">起點 ${start}</text>
        ${end !== start ? `<text x="${ex.toFixed(1)}" y="${y + 39}" text-anchor="middle" font-size="11.5" font-weight="900" fill="${moveColor}">結果 ${end}</text>` : ""}
      </svg>
    `;
  }

  function renderChipsHint(a, delta, end) {
    const pos = (a > 0 ? a : 0) + (delta > 0 ? delta : 0);
    const neg = (a < 0 ? -a : 0) + (delta < 0 ? -delta : 0);
    const cancel = Math.min(pos, neg);
    if (pos === 0 || neg === 0) {
      return `<strong>同號相加（同隊合體）：</strong>都是${end >= 0 ? "正數（＋）" : "負數（－）"}，數字直接相加，符號照抄 → <strong>${end}</strong>。`;
    }
    return `<strong>異號相消（正負抵消）：</strong>${pos} 個正籌碼（＋）與 ${neg} 個負籌碼（－）互相抵消 ${cancel} 對，剩下 <strong>${Math.abs(end)} 個${end >= 0 ? "正（＋）" : "負（－）"}</strong> → <strong>${end}</strong>！`;
  }

  window.MATH_UNITS["j7-neg"] = {
    scenarioHTML: `
      <p style="margin:0;">
        剛升上國一，題目一下子多出一堆負號和括號：<span class="math-inline">(-3) − (-5)</span>、<span class="math-inline">(-2) × (-3) × (-4)</span>，腦袋很容易瞬間打結！<br>
        其實正負數計算只要抓住兩大鐵則：<strong>加減法先「去括號」再看方向</strong>、<strong>乘除法先「數有幾個負號」定正負再算數字</strong>！
      </p>
    `,
    labSubtitle: "動手切換加減去括號看數線移動，並練習連乘除「數負號定正負」",

    mountLab(container) {
      let activeTab = "addsub";
      // Tab 1
      let a = -3;
      let op = "-";
      let b = -5;

      // Tab 2（連乘除）
      let factors = [
        { val: -2, opBefore: "" },
        { val: 3, opBefore: "×" },
        { val: -5, opBefore: "×" },
        { val: -2, opBefore: "×" }
      ];

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "addsub" ? "active" : ""}" data-tab="addsub">➕➖ 實驗一：去括號與數線加減</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "muldiv" ? "active" : ""}" data-tab="muldiv">✖️➗ 實驗二：連乘除「數負號定正負」</button>
          </div>
          <div class="lab-stage" id="neg-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((btn) => {
          btn.addEventListener("click", () => {
            activeTab = btn.getAttribute("data-tab");
            render();
          });
        });

        const stage = container.querySelector("#neg-stage");
        if (activeTab === "addsub") renderAddSub(stage);
        else renderMulDiv(stage);
      }

      function renderAddSub(stage) {
        const delta = op === "+" ? b : -b;
        const ans = a + delta;

        // 去括號口訣判斷
        let ruleTitle = "";
        let simplified = "";
        if (op === "+" && b >= 0) {
          ruleTitle = "+ (+b) → 同號得正，變成 ＋";
          simplified = `${a} + ${b}`;
        } else if (op === "+" && b < 0) {
          ruleTitle = "+ (−b) → 異號得負，變成 −";
          simplified = `${a} − ${Math.abs(b)}`;
        } else if (op === "-" && b >= 0) {
          ruleTitle = "− (+b) → 異號得負，變成 −";
          simplified = `${a} − ${b}`;
        } else {
          ruleTitle = "− (−b) → 同號得正（負負得正！），變成 ＋";
          simplified = `${a} + ${Math.abs(b)}`;
        }

        stage.innerHTML = `
          <div class="lab-controls">
            <div class="control-group">
              <label>起點 a：<strong>${a}</strong></label>
              <input id="neg-a" type="range" min="-8" max="8" value="${a}">
            </div>
            <div class="control-group">
              <label>中間運算</label>
              <button type="button" class="btn btn-sm ${op === "+" ? "active" : ""}" data-op="+">＋ 加上</button>
              <button type="button" class="btn btn-sm ${op === "-" ? "active" : ""}" data-op="-">− 減去</button>
            </div>
            <div class="control-group">
              <label>第二個數 b：<strong>${b}</strong></label>
              <input id="neg-b" type="range" min="-8" max="8" value="${b}">
            </div>
          </div>

          <div style="text-align:center;background:var(--surface);border:1.8px solid var(--border-soft);border-radius:12px;padding:14px;margin-bottom:14px;">
            <div style="font-family:var(--font-mono);font-size:1.35rem;font-weight:900;">
              ${fmtNum(a)} <span style="color:var(--accent);">${op === "+" ? "＋" : "−"}</span> ${fmtNum(b)}
              <span style="color:var(--ink-muted);"> ＝ </span>
              <span style="background:var(--hl-yellow);padding:2px 8px;border-radius:6px;">${simplified}</span>
              <span style="color:var(--ink-muted);"> ＝ </span>
              <span style="color:${ans >= 0 ? "var(--good)" : "var(--bad)"};">${ans}</span>
            </div>
            <div style="margin-top:6px;font-size:0.9rem;font-weight:700;color:var(--accent);">
              🔑 去括號規則：${ruleTitle}
            </div>
          </div>

          <div style="background:var(--surface);border:1.6px solid var(--border-soft);border-radius:12px;padding:10px;">
            ${renderNumberLineSVG(a, delta, ans)}
          </div>

          <div class="lab-feedback ${ans >= 0 ? "good" : ""}">
            ${renderChipsHint(a, delta, ans)}
          </div>
        `;

        stage.querySelector("#neg-a").addEventListener("input", (e) => {
          a = Number(e.target.value);
          renderAddSub(stage);
        });
        stage.querySelector("#neg-b").addEventListener("input", (e) => {
          b = Number(e.target.value);
          renderAddSub(stage);
        });
        stage.querySelectorAll("[data-op]").forEach((btn) => {
          btn.addEventListener("click", () => {
            op = btn.getAttribute("data-op");
            renderAddSub(stage);
          });
        });
      }

      function renderMulDiv(stage) {
        const negCount = factors.filter((f) => f.val < 0).length;
        const isPos = negCount % 2 === 0;
        const mag = factors.reduce((acc, f) => acc * Math.abs(f.val), 1);
        const result = isPos ? mag : -mag;

        stage.innerHTML = `
          <div style="font-size:0.92rem;color:var(--ink-soft);margin-bottom:10px;">
            👆 <strong>點選下方任何一個數字卡片，切換它的正負號（＋ / −）</strong>，觀察「負號總數」如何直接決定答案正負！
          </div>

          <div style="display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;background:var(--surface);border:1.8px solid var(--border-soft);border-radius:14px;padding:18px;">
            ${factors.map((f, idx) => `
              ${idx > 0 ? `<span style="font-size:1.4rem;font-weight:900;color:var(--ink-muted);">×</span>` : ""}
              <button type="button" data-flip="${idx}" style="cursor:pointer;padding:10px 16px;border-radius:12px;border:2.2px solid ${f.val < 0 ? "var(--bad)" : "var(--good)"};background:${f.val < 0 ? "var(--bad-bg)" : "var(--good-bg)"};font-family:var(--font-mono);font-size:1.3rem;font-weight:900;color:${f.val < 0 ? "var(--bad)" : "var(--good)"};">
                ${f.val < 0 ? `(${f.val})` : `+${f.val}`}
                <div style="font-size:0.72rem;font-weight:700;margin-top:2px;">點我變號</div>
              </button>
            `).join("")}
            <span style="font-size:1.5rem;font-weight:900;margin:0 4px;">＝</span>
            <div style="padding:10px 18px;border-radius:12px;border:2.4px solid ${isPos ? "var(--good)" : "var(--bad)"};background:var(--surface-alt);font-family:var(--font-mono);font-size:1.5rem;font-weight:900;color:${isPos ? "var(--good)" : "var(--bad)"};">
              ${isPos ? `+${mag}` : `${result}`}
            </div>
          </div>

          <div class="lab-feedback ${isPos ? "good" : "bad"}" style="margin-top:14px;">
            <div><strong>步驟 1｜先數有幾個負號：</strong>共有 <strong>${negCount} 個負號</strong>（${isPos ? "偶數個，兩兩負負得正 → 答案一定是正數 ＋" : "奇數個，兩兩配對後還剩 1 個 → 答案一定是負數 −"}）</div>
            <div style="margin-top:6px;"><strong>步驟 2｜再把數字通通相乘：</strong>${factors.map((f) => Math.abs(f.val)).join(" × ")} = ${mag} → 冠上符號得到 <strong>${result}</strong>！</div>
            <div style="margin-top:6px;font-size:0.88rem;color:var(--ink-soft);">💡 連除也完全適用同一套口訣（例如 (-36) ÷ (-4) ÷ (-3) 有 3 個負號，先決定是負的，再算 36 ÷ 4 ÷ 3 = 3 → -3）！</div>
          </div>
        `;

        stage.querySelectorAll("[data-flip]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.getAttribute("data-flip"));
            factors[idx].val = -factors[idx].val;
            renderMulDiv(stage);
          });
        });
      }

      render();
    },

    principles: [
      `<strong>加減法先「去括號」</strong>：碰到兩個符號黏在一起，<strong>同號得正</strong>（+(+)→+、−(−)→+）、<strong>異號得負</strong>（+(−)→−、−(+)→−）。`,
      `<strong>去完括號再算加減</strong>：同號數字相加、符號照抄（如 −3 − 5 = −8）；異號用大數減小數，符號跟「絕對值比較大的」走（如 −8 + 5 = −3）。`,
      `<strong>乘除法「先定正負，再算數字」</strong>：數一數整串連乘除裡面共有幾個負號——<strong>偶數個負號為正、奇數個負號為負</strong>！`,
      `<strong>遇到 0 要警覺</strong>：任何數乘以 0 都是 0；0 除以任何非 0 的數也是 0（但 0 不能當除數！）。`
    ],

    keyTakeawayHTML: `
      <strong>加減法：</strong>先去括號（同號變＋、異號變−），同隊合體、異隊抵消！<br>
      <strong>乘除法：</strong>先數「有幾個負號」（偶正奇負），確定正負號後再安心算數字！
    `,

    quizzes: [
      {
        type: "input",
        question: `計算：<span class="math-inline">(-8) − (-5) + (-3)</span> ＝ ？`,
        placeholder: "輸入整數",
        answer: ["-6"],
        hint: "先去括號：-(-5) 變 +5，+(-3) 變 -3，整條變成 -8 + 5 - 3。",
        wrongExplain: "一步一步來：-8 + 5 = -3，接著 -3 - 3 = -6 喔！",
        explain: "去括號得 -8 + 5 - 3 = -3 - 3 = -6！"
      },
      {
        type: "input",
        question: `計算：<span class="math-inline">(-2) × (-3) × (-4)</span> ＝ ？`,
        placeholder: "輸入整數",
        answer: ["-24"],
        hint: "先數有幾個負號（3 個，奇數 → 負數），再算 2 × 3 × 4！",
        explain: "共有 3 個負號（奇數個 → 負），數字 2 × 3 × 4 = 24，答案是 -24！"
      },
      {
        type: "input",
        question: `計算：<span class="math-inline">(-36) ÷ (-4) ÷ (-3)</span> ＝ ？`,
        placeholder: "輸入整數",
        answer: ["-3"],
        hint: "3 個負號（奇數 → 負），再由左而右算 36 ÷ 4 ÷ 3。",
        explain: "(-36) ÷ (-4) = +9，接著 9 ÷ (-3) = -3！"
      }
    ],

    examFocus: [
      "連續加減去括號與絕對值混合計算（例如 |−7| − (−3) + (−5)）",
      "連乘連除正負號快速判斷與分數／小數正負數乘除",
      "數線上兩點距離公式：|甲 − 乙|（大數減小數必為正）"
    ],

    traps: [
      "把加減法的「−3 − 5」跟乘法的「負負得正」搞混，錯算成 +8！（減法沒有負負得正，欠 3 元又欠 5 元是欠 8 元 = -8！）",
      "忘記去括號規則，把 5 − (−2) 錯算成 3（正確是 5 + 2 = 7）。",
      "連除題由右往左算（例如 (-36) ÷ (-4) ÷ (-3) 錯先算 (-4) ÷ (-3)）。"
    ],

    examDrills: [
      {
        isCap: true,
        source: "109 年國中教育會考 第 1 題（正式原題）",
        trapTag: "連乘數負號個數（偶正奇負）",
        question: `已知 <span class="math-inline">a = (−12) × (−23) × (−34) × (−45)</span>，<span class="math-inline">b = (−123) × (−234) × (−345)</span>，判斷下列敘述何者正確？`,
        options: [
          "a、b 皆為正數",
          "a、b 皆為負數",
          "a 為正數，b 為負數",
          "a 為負數，b 為正數"
        ],
        answer: 2,
        optionTraps: {
          0: "你忘記檢查 b 有幾個負數了！b 有「3 個負數」（奇數個），乘起來一定是負數，不是正數喔！",
          1: "小心！很多負數相乘不一定就是負數！a 有「4 個負數」（偶數個），兩兩負負得正，所以 a 是正數！",
          3: "正負剛好記反了！口訣是「偶數個負號為正、奇數個負號為負」：a 有 4 個（偶→正）、b 有 3 個（奇→負）。"
        },
        correctNote: "完全不用把大數字真的乘出來，光數負號個數 3 秒秒殺會考第 1 題！",
        solution: `① a 共有 <strong>4 個負數</strong>相乘（偶數個負號）⇒ <strong>a 為正數</strong>。<br>② b 共有 <strong>3 個負數</strong>相乘（奇數個負號）⇒ <strong>b 為負數</strong>。<br>故選 <strong>(C)</strong>。`
      },
      {
        isCap: true,
        source: "108 年國中教育會考 第 1 題（正式原題）",
        trapTag: "減去負數 −(−b) 變加號",
        question: `算式 <span class="math-inline">−5/3 − (−1/6)</span> 之值為何？`,
        options: [
          "−3/2",
          "−11/6",
          "−4/3",
          "−1/2"
        ],
        answer: 0,
        optionTraps: {
          1: "踩到「−(−) 忘記變加號」的大雷！你算成了 −10/6 − 1/6 = −11/6，但減去負數要「負負得正」變成 + 1/6！",
          2: "沒有先通分就直接把分子 −5 + 1 = −4 了！分母 3 和 6 要先通分成 6，−5/3 = −10/6！",
          3: "通分或約分出錯囉！−10/6 + 1/6 = −9/6，分子分母同除以 3 約分是 −3/2！"
        },
        correctNote: "成功避開 −(−1/6) 忘記變加號的經典雷區！",
        solution: `① 先去括號（負負得正）：<span class="math-inline">−5/3 − (−1/6) = −5/3 + 1/6</span><br>② 通分母為 6：<span class="math-inline">= −10/6 + 1/6 = −9/6</span><br>③ 約分：<span class="math-inline">= −3/2</span>，故選 <strong>(A)</strong>。`
      }
    ]
  };
})();
