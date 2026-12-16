/* ==========================================================================
   國中七年級｜一元一次不等式與「乘除負數變向」陷阱（j7-ineq）
   ========================================================================== */

(function () {
  function renderFlipNumberLine(a, b, oldA, oldB, flipped) {
    const min = -12, max = 12;
    const W = 520, H = 126, pad = 26;
    const toX = (v) => pad + ((Math.max(min, Math.min(max, v)) - min) / (max - min)) * (W - pad * 2);
    const y = 74;

    const ticks = [];
    for (let v = min; v <= max; v += 2) {
      const x = toX(v);
      const isZero = v === 0;
      ticks.push(`
        <line x1="${x.toFixed(1)}" y1="${y - (isZero ? 12 : 6)}" x2="${x.toFixed(1)}" y2="${y + (isZero ? 12 : 6)}"
              stroke="${isZero ? "var(--corner-mark)" : "var(--border)"}" stroke-width="${isZero ? 2.6 : 1.4}"/>
        <text x="${x.toFixed(1)}" y="${y + 24}" text-anchor="middle" font-size="${isZero ? 12 : 10.5}"
              font-weight="${isZero ? 900 : 600}" fill="${isZero ? "var(--corner-mark)" : "var(--ink-soft)"}">${v}</text>
      `);
    }

    const ax = toX(a), bx = toX(b);
    const oax = toX(oldA), obx = toX(oldB);
    const zeroX = toX(0);

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:560px;height:auto;display:block;margin:0 auto;" role="img" aria-label="不等式數線鏡像翻轉圖">
        <!-- 原點鏡子線 -->
        ${flipped ? `
          <line x1="${zeroX.toFixed(1)}" y1="12" x2="${zeroX.toFixed(1)}" y2="${H - 12}" stroke="var(--corner-mark)" stroke-width="1.8" stroke-dasharray="4 4"/>
          <text x="${zeroX.toFixed(1)}" y="14" text-anchor="middle" font-size="11" font-weight="900" fill="var(--corner-mark)">🪞 以 0 為鏡子左右翻轉！</text>
        ` : ""}

        <line x1="${pad - 12}" y1="${y}" x2="${W - pad + 12}" y2="${y}" stroke="var(--border)" stroke-width="2.2"/>
        ${ticks.join("")}

        <!-- 原始位置虛線圓 -->
        <circle cx="${oax.toFixed(1)}" cy="${y}" r="5" fill="none" stroke="#2563eb" stroke-width="1.6" stroke-dasharray="3 2" opacity="0.55"/>
        <circle cx="${obx.toFixed(1)}" cy="${y}" r="5" fill="none" stroke="#d97706" stroke-width="1.6" stroke-dasharray="3 2" opacity="0.55"/>

        <!-- 移動後點 A (藍) 與點 B (橘) -->
        <circle cx="${ax.toFixed(1)}" cy="${y}" r="8" fill="#2563eb" stroke="var(--surface)" stroke-width="2"/>
        <text x="${ax.toFixed(1)}" y="${y - 16}" text-anchor="middle" font-size="12" font-weight="900" fill="#2563eb">左式 ${a}</text>

        <circle cx="${bx.toFixed(1)}" cy="${y}" r="8" fill="#d97706" stroke="var(--surface)" stroke-width="2"/>
        <text x="${bx.toFixed(1)}" y="${y - 34}" text-anchor="middle" font-size="12" font-weight="900" fill="#d97706">右式 ${b}</text>

        <text x="${W / 2}" y="${H - 6}" text-anchor="middle" font-size="12" font-weight="800" fill="${flipped ? "var(--bad)" : "var(--good)"}">
          數線上「越右邊越大」：現在 ${a} ${a < b ? "在左邊（較小）" : "跑到了右邊（反而較大！）"}
        </text>
      </svg>
    `;
  }

  function renderSolutionLineSVG(bound, sym) {
    // sym: "<" | "<=" | ">" | ">="
    const min = bound - 5, max = bound + 5;
    const W = 460, H = 92, pad = 30;
    const toX = (v) => pad + ((v - min) / (max - min)) * (W - pad * 2);
    const y = 52;
    const bx = toX(bound);
    const isRight = sym === ">" || sym === ">=";
    const isSolid = sym === "<=" || sym === ">=";
    const endX = isRight ? W - pad + 14 : pad - 14;

    const ticks = [];
    for (let v = min; v <= max; v++) {
      const x = toX(v);
      const isB = v === bound;
      ticks.push(`
        <line x1="${x.toFixed(1)}" y1="${y - 5}" x2="${x.toFixed(1)}" y2="${y + 5}" stroke="var(--border)" stroke-width="${isB ? 2.2 : 1.3}"/>
        <text x="${x.toFixed(1)}" y="${y + 22}" text-anchor="middle" font-size="${isB ? 13 : 11}" font-weight="${isB ? 900 : 600}" fill="${isB ? "var(--accent)" : "var(--ink-soft)"}">${v}</text>
      `);
    }

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:480px;height:auto;display:block;margin:8px auto 0;" role="img" aria-label="不等式解的數線表示">
        <defs>
          <marker id="sol-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
          </marker>
        </defs>
        <line x1="${pad - 14}" y1="${y}" x2="${W - pad + 14}" y2="${y}" stroke="var(--border)" stroke-width="2"/>
        ${ticks.join("")}

        <!-- 解的區域射線 -->
        <line x1="${bx.toFixed(1)}" y1="${y - 16}" x2="${endX.toFixed(1)}" y2="${y - 16}"
              stroke="var(--accent)" stroke-width="4" marker-end="url(#sol-arrow)"/>
        <line x1="${bx.toFixed(1)}" y1="${y}" x2="${bx.toFixed(1)}" y2="${y - 16}" stroke="var(--accent)" stroke-width="2.4"/>

        <!-- 空心圓或實心圓 -->
        <circle cx="${bx.toFixed(1)}" cy="${y}" r="7" fill="${isSolid ? "var(--accent)" : "var(--surface)"}" stroke="var(--accent)" stroke-width="3"/>
        <text x="${bx.toFixed(1)}" y="18" text-anchor="middle" font-size="12" font-weight="900" fill="var(--accent)">
          ${isSolid ? `● 實心（包含 ${bound}）` : `○ 空心（不包含 ${bound}）`}
        </text>
      </svg>
    `;
  }

  const INEQ_PROBLEMS = [
    {
      title: "題型 1｜除以正數（方向不變）",
      start: "2x − 5 < 7",
      step1: "移項（−5 移右變 +5，加減移項不影響不等號方向）：2x < 12",
      divPrompt: "最後一步：兩邊同除以「+2」，不等號「<」要反轉嗎？",
      needFlip: false,
      finalText: "x < 6",
      bound: 6,
      sym: "<",
      explain: "除以「正數 +2」方向完全不變，得到 x < 6（不含 6，所以 6 畫空心圓 ○ 向左）！"
    },
    {
      title: "題型 2｜除以負數（必考變向！）",
      start: "−3x + 5 ≥ 14",
      step1: "先移項（+5 移右變 −5）：−3x ≥ 9",
      divPrompt: "🚨 關鍵一步：兩邊同除以「−3（負數！）」，不等號「≥」要反轉嗎？",
      needFlip: true,
      finalText: "x ≤ −3",
      bound: -3,
      sym: "<=",
      explain: "除以負數 −3，不等號立刻從 ≥ 反轉成 ≤！得到 x ≤ −3（含 −3，畫實心圓 ● 向左）！驗算 x = −4：−3(−4)+5 = 17 ≥ 14 ✓"
    },
    {
      title: "題型 3｜兩邊都有 x＋變向",
      start: "2(x − 3) > 5x + 3",
      step1: "展開得 2x − 6 > 5x + 3 → 移項合併得：−3x > 9",
      divPrompt: "🚨 兩邊同除以「−3（負數！）」，不等號「>」要反轉嗎？",
      needFlip: true,
      finalText: "x < −3",
      bound: -3,
      sym: "<",
      explain: "同除負數 −3，不等號從 > 立刻變向成 <，得到 x < −3（空心圓 ○ 在 −3 向左）！"
    },
    {
      title: "題型 4｜常數在前負 x 在後",
      start: "1 − 2x ≤ 9",
      step1: "把 1 移右變 −1（注意 −2x 前面的負號要留下來！）：−2x ≤ 8",
      divPrompt: "🚨 兩邊同除以「−2（負數！）」，不等號「≤」要反轉嗎？",
      needFlip: true,
      finalText: "x ≥ −4",
      bound: -4,
      sym: ">=",
      explain: "同除負數 −2，不等號從 ≤ 變向成 ≥，得到 x ≥ −4（實心圓 ● 在 −4 向右）！驗算 x = 0：1 − 0 = 1 ≤ 9 ✓"
    }
  ];

  window.MATH_UNITS["j7-ineq"] = {
    scenarioHTML: `
      <p style="margin:0;">
        解一元一次不等式的步驟有 95% 跟解方程式一模一樣——<strong>移項、去括號、去分母全都照舊！</strong><br>
        但剩下那 5% 卻讓無數同學考卷直接扣光：<strong>只要兩邊「同乘或同除以負數」，不等號方向必須立刻反轉（> 變 <、≥ 變 ≤）！</strong><br>
        為什麼一定要變向？按一下下面的數線按鈕，親眼看整條數線怎麼翻轉！
      </p>
    `,
    labSubtitle: "看懂數線鏡像翻轉的原理，並親手判斷每題要不要變向與畫出數線",

    mountLab(container) {
      let activeTab = "flip";
      // Tab 1
      let opState = { a: 2, b: 5, label: "原始狀態：2 < 5", flipped: false };

      // Tab 2
      let pIdx = 0;
      let stepRevealed = false;
      let flipAnswer = null; // null | "correct" | "wrong"

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "flip" ? "active" : ""}" data-tab="flip">🪞 實驗一：數線翻轉（為何乘除負數變向）</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "solve" ? "active" : ""}" data-tab="solve">🎯 實驗二：解不等式＆數線空心／實心畫法</button>
          </div>
          <div class="lab-stage" id="ineq-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((btn) => {
          btn.addEventListener("click", () => {
            activeTab = btn.getAttribute("data-tab");
            render();
          });
        });

        const stage = container.querySelector("#ineq-stage");
        if (activeTab === "flip") renderFlipTab(stage);
        else renderSolveTab(stage);
      }

      function renderFlipTab(stage) {
        const sym = opState.a < opState.b ? "<" : ">";
        stage.innerHTML = `
          <div style="font-size:0.92rem;color:var(--ink-soft);margin-bottom:10px;">
            起始不等式為 <span class="math-inline">2 &lt; 5</span>。請點選對「兩邊同時做」的操作，觀察大小方向會不會反轉：
          </div>
          <div class="lab-controls">
            <button type="button" class="btn btn-sm" data-act="add3">兩邊 ＋ 3</button>
            <button type="button" class="btn btn-sm" data-act="sub6">兩邊 − 6</button>
            <button type="button" class="btn btn-sm" data-act="mul2">兩邊 × 2</button>
            <button type="button" class="btn btn-sm" style="border-color:var(--bad);color:var(--bad);" data-act="muln1">⚠️ 兩邊 × (−1)</button>
            <button type="button" class="btn btn-sm" style="border-color:var(--bad);color:var(--bad);" data-act="muln2">⚠️ 兩邊 × (−2)</button>
            <button type="button" class="btn btn-sm btn-soft" data-act="reset">重設 2 &lt; 5</button>
          </div>

          <div style="text-align:center;background:var(--surface);border:2px solid ${opState.flipped ? "var(--bad)" : "var(--border-soft)"};border-radius:12px;padding:12px;margin-bottom:12px;">
            <div style="font-size:0.88rem;color:var(--ink-soft);">${opState.label}</div>
            <div style="font-family:var(--font-mono);font-size:1.7rem;font-weight:900;margin-top:4px;">
              <span style="color:#2563eb;">${opState.a}</span>
              <span style="padding:2px 12px;margin:0 6px;border-radius:8px;background:${opState.flipped ? "var(--bad-bg)" : "var(--good-bg)"};color:${opState.flipped ? "var(--bad)" : "var(--good)"};">${sym}</span>
              <span style="color:#d97706;">${opState.b}</span>
            </div>
            <div style="font-size:0.9rem;font-weight:800;margin-top:6px;color:${opState.flipped ? "var(--bad)" : "var(--good)"};">
              ${opState.flipped ? "🚨 不等號方向立刻反轉（< 變成 >）！" : "✓ 不等號方向維持不變（依然是 <）"}
            </div>
          </div>

          <div style="background:var(--surface);border:1.6px solid var(--border-soft);border-radius:12px;padding:10px;">
            ${renderFlipNumberLine(opState.a, opState.b, 2, 5, opState.flipped)}
          </div>
        `;

        const ACTIONS = {
          add3: { a: 5, b: 8, label: "兩邊同加 3：2+3 與 5+3（整組向右平移）", flipped: false },
          sub6: { a: -4, b: -1, label: "兩邊同減 6：2−6 與 5−6（整組向左平移）", flipped: false },
          mul2: { a: 4, b: 10, label: "兩邊同乘正數 2：2×2 與 5×2（向右拉長）", flipped: false },
          muln1: { a: -2, b: -5, label: "兩邊同乘負數 (−1)：2×(−1) = −2，5×(−1) = −5", flipped: true },
          muln2: { a: -4, b: -10, label: "兩邊同乘負數 (−2)：2×(−2) = −4，5×(−2) = −10", flipped: true },
          reset: { a: 2, b: 5, label: "原始狀態：2 < 5", flipped: false }
        };

        stage.querySelectorAll("[data-act]").forEach((btn) => {
          btn.addEventListener("click", () => {
            opState = ACTIONS[btn.getAttribute("data-act")];
            renderFlipTab(stage);
          });
        });
      }

      function renderSolveTab(stage) {
        const p = INEQ_PROBLEMS[pIdx];
        stage.innerHTML = `
          <div class="lab-controls">
            ${INEQ_PROBLEMS.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === pIdx ? "active" : ""}" data-pi="${i}">${item.title}</button>
            `).join("")}
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:12px;padding:14px 16px;margin-bottom:14px;">
            <div style="font-family:var(--font-mono);font-size:1.35rem;font-weight:900;">${p.start}</div>
            ${stepRevealed ? `<div style="margin-top:8px;padding-top:8px;border-top:1.4px dashed var(--border-soft);font-weight:700;">步驟 1：${p.step1}</div>` : ""}
          </div>

          ${!stepRevealed ? `
            <button type="button" class="btn btn-primary" id="ineq-step1">步驟 1：先做移項與合併 →</button>
          ` : `
            <div style="font-weight:800;margin-bottom:10px;">步驟 2：${p.divPrompt}</div>
            <div class="quiz-options">
              <button type="button" class="quiz-opt ${flipAnswer && p.needFlip ? "correct" : ""}" data-flipchoice="yes">🚨 要反轉不等號方向！</button>
              <button type="button" class="quiz-opt ${flipAnswer && !p.needFlip ? "correct" : ""}" data-flipchoice="no">✓ 方向保持不變！</button>
            </div>

            ${flipAnswer === "wrong" ? `
              <div class="lab-feedback bad">
                ❌ 再檢查一次！你剛剛除的是「<strong>${p.needFlip ? "負數（一定要反轉！）" : "正數（不用反轉！）"}</strong>」，再選一次看看！
              </div>
            ` : ""}

            ${flipAnswer === "correct" ? `
              <div class="lab-feedback good">
                <div style="font-size:1.1rem;font-weight:900;margin-bottom:4px;">🎉 答對！不等式的解為：<span class="math-inline">${p.finalText}</span></div>
                <div>${p.explain}</div>
                <div style="background:var(--surface);border-radius:10px;padding:8px;margin-top:10px;border:1.4px solid var(--border-soft);">
                  ${renderSolutionLineSVG(p.bound, p.sym)}
                </div>
              </div>
            ` : ""}
          `}
        `;

        stage.querySelectorAll("[data-pi]").forEach((b) => {
          b.addEventListener("click", () => {
            pIdx = Number(b.getAttribute("data-pi"));
            stepRevealed = false;
            flipAnswer = null;
            renderSolveTab(stage);
          });
        });
        const s1 = stage.querySelector("#ineq-step1");
        if (s1) s1.addEventListener("click", () => { stepRevealed = true; renderSolveTab(stage); });
        stage.querySelectorAll("[data-flipchoice]").forEach((b) => {
          b.addEventListener("click", () => {
            const saidYes = b.getAttribute("data-flipchoice") === "yes";
            flipAnswer = saidYes === p.needFlip ? "correct" : "wrong";
            renderSolveTab(stage);
          });
        });
      }

      render();
    },

    principles: [
      `<strong>加減移項完全不變向</strong>：兩邊同加或同減任何數（正數或負數都一樣），只是把數線整條左右平移，不等號方向<strong>永遠不變</strong>。`,
      `<strong>同乘／同除「正數」不變向；同乘／同除「負數」立刻反轉！</strong>（<span class="math-inline">&gt;</span> 變 <span class="math-inline">&lt;</span>、<span class="math-inline">≥</span> 變 <span class="math-inline">≤</span>）。`,
      `<strong>不想常忘記變向的小秘訣</strong>：移項時可以刻意把 x 移到「<strong>係數會變成正數</strong>」的那一邊（例如 −2x + 1 ≤ 9 → 1 − 9 ≤ 2x → −8 ≤ 2x → x ≥ −4），連除以負數的風險都直接避開！`,
      `<strong>數線圖示規則</strong>：大於向右、小於向左；<strong>有等號（≥、≤）畫實心黑點 ●</strong>（包含端點）、<strong>沒等號（>、<）畫空心白圈 ○</strong>（不含端點）。`
    ],

    keyTakeawayHTML: `
      解不等式跟等式幾乎一樣，唯獨記死一條紅線：<br>
      <strong>「兩邊同乘或同除負數，不等號立刻反轉！」</strong><br>
      畫數線：有等號畫 <strong>● 實心</strong>、沒等號畫 <strong>○ 空心</strong>！
    `,

    quizzes: [
      {
        type: "mcq",
        question: `解不等式：<span class="math-inline">−4x &gt; 20</span>，正確的解是哪一個？`,
        options: ["x > −5", "x < −5", "x > 5", "x < 5"],
        answer: 1,
        hint: "兩邊同除以「−4（負數！）」，不等號 > 要反轉成 <！",
        wrongExplain: "抓到了！兩邊除以負數 −4 時，忘記把 > 反轉成 < 了！",
        explain: "兩邊同除以 −4 並反轉不等號，得到 x < −5！"
      },
      {
        type: "input",
        question: `解不等式：<span class="math-inline">3 − 2x ≥ 11</span>，請問滿足此不等式的<strong>最大整數 x</strong> 是多少？`,
        placeholder: "輸入整數",
        answer: ["-4"],
        hint: "先移項得 −2x ≥ 8，再兩邊同除以 −2（記得變向！）得 x ≤ −4。",
        wrongExplain: "得到 x ≤ −4 後，包含 −4 本身（因為有等號），所以比 −4 小或等於 −4 的最大整數就是 −4！",
        explain: "−2x ≥ 8 → x ≤ −4，因為有等號（實心），所以最大整數解是 −4！"
      },
      {
        type: "mcq",
        question: `數線上在 −2 的位置畫一個<strong>實心黑點 ●</strong>，並向<strong>右</strong>畫出箭頭，這代表哪一個不等式？`,
        options: ["x > −2", "x ≥ −2", "x < −2", "x ≤ −2"],
        answer: 1,
        hint: "向右代表「大於」，實心黑點代表「包含等號」！",
        explain: "向右＝大於，實心＝包含等號，所以是 x ≥ −2！"
      }
    ],

    examFocus: [
      "解含括號與分數的一元一次不等式（特別結合去分母與除以負數變向）",
      "求滿足不等式的「最大整數解」或「最小整數解」（必考有沒有含等號的差別！）",
      "應用題不等式列式：「至少（≥）」、「超過（>）」、「最多／不超過（≤）」、「未滿（<）」"
    ],

    traps: [
      "兩邊同除以負數卻忘記把不等號反轉！（頭號殺手）",
      "看錯文字關鍵字：「超過 500」是 > 500（不含 500）；「至少 500」是 ≥ 500（含 500）！",
      "求「x < 5 的最大整數」錯答成 5（沒等號不含 5，最大整數是 4！）。"
    ],

    examDrills: [
      {
        isCap: false,
        source: "會考高頻應用題型・團體票優惠類題",
        trapTag: "「比較便宜（嚴格小於 <）」不含等號！",
        question: `某博物館個人票每張 300 元，若一次買滿 50 張可享團體價每張 240 元。某未滿 50 人的班級發現：「<strong>直接買 50 張團體票，竟然比買個人票還便宜</strong>」。請問這個班級<strong>至少</strong>有多少人？`,
        options: [
          "39 人",
          "40 人",
          "41 人",
          "42 人"
        ],
        answer: 2,
        optionTraps: {
          0: "39 人買個人票只要 39 × 300 = 11700 元，比買 50 張團體票（12000 元）還便宜，不符合題意喔！",
          1: "💥 歷屆會考頭號大陷阱！40 人買個人票是 40 × 300 = 12000 元，跟 50 張團體票（12000 元）「一樣貴」，並沒有「比較便宜」！因為是嚴格大於 x > 40，不含 40，所以至少要 41 人！",
          3: "42 人確實團體票比較便宜（12600 > 12000），但題目問的是「至少」多少人，41 人（12300 > 12000）就已經成立囉！"
        },
        correctNote: "完美識破 x > 40 不含 40 的經典會考文字陷阱！",
        solution: `設班級有 x 人（x < 50）：<br>① 個人票總價：<span class="math-inline">300x</span> 元；50 張團體票總價：<span class="math-inline">50 × 240 = 12000</span> 元。<br>② 團體票「比較便宜」（不含相等！）⇒ <span class="math-inline">12000 < 300x</span> ⇒ <span class="math-inline">x > 40</span>。<br>③ 因為人數為整數且嚴格大於 40，故至少有 <strong>41 人</strong>，選 <strong>(C)</strong>。`
      },
      {
        isCap: false,
        source: "國中七下段考・負號展開＋變向類題",
        trapTag: "同除以負數忘記變向＆負數分配律",
        question: `解一元一次不等式 <span class="math-inline">5 − 3(x − 1) ≥ 2x + 18</span>，則 <strong>x</strong> 的範圍為何？`,
        options: [
          "x ≥ −2",
          "x ≤ −2",
          "x ≤ −16/5",
          "x ≥ 2"
        ],
        answer: 1,
        optionTraps: {
          0: "💥 踩中頭號殺手雷！你前面都算對了（−5x ≥ 10），但最後兩邊同除以負數 −5 時「忘記把 ≥ 反轉成 ≤」！",
          2: "💥 踩到負號去括號陷阱！你把 −3(x − 1) 錯展開成 −3x − 3，算成 2 − 3x ≥ 2x + 18 → −5x ≥ 16，漏了 −3 × (−1) = +3！",
          3: "移項或正負號出錯囉！最快驗算方法：把 x = 2 代回原式，左邊 5 − 3(1) = 2，右邊 2(2)+18 = 22，2 ≥ 22 明顯不成立！"
        },
        correctNote: "去括號變號與除以負數反轉雙雙完美過關！",
        solution: `① 去括號（注意 −3×(−1) = +3）：<span class="math-inline">5 − 3x + 3 ≥ 2x + 18</span> ⇒ <span class="math-inline">8 − 3x ≥ 2x + 18</span><br>② 移項合併：<span class="math-inline">−5x ≥ 10</span><br>③ 兩邊同除以 <strong>−5（負數，立刻變向！）</strong>⇒ <strong>x ≤ −2</strong>，故選 <strong>(B)</strong>。`
      }
    ]
  };
})();
