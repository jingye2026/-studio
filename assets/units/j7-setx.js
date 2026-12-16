/* ==========================================================================
   國中七年級｜怎麼設 x：應用題列式破關（j7-setx）
   清爽視覺版：三色螢光筆逐句翻譯板（基準量設 x → 關係式 → 等式積木）
   ========================================================================== */

(function () {
  const STORIES = [
    {
      title: "題型 1｜年齡差",
      parts: {
        base: "弟弟",
        rel: "哥哥比弟弟大 5 歲",
        eq: "兩人年齡合計 29 歲",
        full: (s) => `
          <span style="${s >= 2 ? "background:rgba(245,158,11,0.28);padding:2px 5px;border-radius:5px;" : ""}">哥哥比<span style="${s >= 1 ? "background:rgba(37,99,235,0.22);padding:2px 5px;border-radius:5px;font-weight:900;color:var(--accent);" : ""}">弟弟</span>大 5 歲</span>，
          <span style="${s >= 3 ? "background:rgba(22,163,74,0.22);padding:2px 5px;border-radius:5px;font-weight:900;" : ""}">兩人年齡合計 29 歲</span>，請問弟弟幾歲？
        `
      },
      blocks: [
        { label: "① 基準量（弟弟）", eq: "x", color: "var(--accent)", bg: "var(--accent-soft)" },
        { label: "② 關係量（哥哥）", eq: "x + 5", color: "var(--elem-color)", bg: "var(--elem-bg)" },
        { label: "③ 相等條件（合計）", eq: "x + (x + 5) = 29", color: "var(--good)", bg: "var(--good-bg)" }
      ],
      solve: `2x + 5 = 29 ⇒ 2x = 24 ⇒ <strong>x = 12</strong>（弟弟 12 歲、哥哥 17 歲，12 + 17 = 29 ✓）`,
      altCompare: `如果改設「哥哥 = x」，那弟弟 = x − 5，式子變成 x + (x − 5) = 29 也能算；但通常<strong>問誰、或誰在「比／是」後面當基準</strong>，就優先設他為 x 最不易寫反！`
    },
    {
      title: "題型 2｜倍數多寡（避開分數！）",
      parts: {
        full: (s) => `
          <span style="${s >= 2 ? "background:rgba(245,158,11,0.28);padding:2px 5px;border-radius:5px;" : ""}">鉛筆盒價錢是<span style="${s >= 1 ? "background:rgba(37,99,235,0.22);padding:2px 5px;border-radius:5px;font-weight:900;color:var(--accent);" : ""}">原子筆</span>的 3 倍多 20 元</span>，
          <span style="${s >= 3 ? "background:rgba(22,163,74,0.22);padding:2px 5px;border-radius:5px;font-weight:900;" : ""}">兩樣合買共 180 元</span>，原子筆多少元？
        `
      },
      blocks: [
        { label: "① 基準量（原子筆）", eq: "x", color: "var(--accent)", bg: "var(--accent-soft)" },
        { label: "② 關係量（鉛筆盒）", eq: "3x + 20", color: "var(--elem-color)", bg: "var(--elem-bg)" },
        { label: "③ 相等條件（共 180）", eq: "x + (3x + 20) = 180", color: "var(--good)", bg: "var(--good-bg)" }
      ],
      solve: `4x + 20 = 180 ⇒ 4x = 160 ⇒ <strong>x = 40</strong>（原子筆 40 元，鉛筆盒 140 元 ✓）`,
      altCompare: `⚠️ 如果設「鉛筆盒 = x」，原子筆會變成 <strong>(x − 20) ÷ 3</strong>（跑出分數超難算！）。記住秘訣：看到「甲是<strong>乙的幾倍</strong>」，永遠設<strong>乙（基準）為 x</strong>！`
    },
    {
      title: "題型 3｜買東西找錢",
      parts: {
        full: (s) => `
          小美帶 500 元買了 <span style="${s >= 2 ? "background:rgba(245,158,11,0.28);padding:2px 5px;border-radius:5px;" : ""}">6 杯同樣的<span style="${s >= 1 ? "background:rgba(37,99,235,0.22);padding:2px 5px;border-radius:5px;font-weight:900;color:var(--accent);" : ""}">紅茶</span></span>，
          <span style="${s >= 3 ? "background:rgba(22,163,74,0.22);padding:2px 5px;border-radius:5px;font-weight:900;" : ""}">老闆找回 140 元</span>，一杯紅茶多少元？
        `
      },
      blocks: [
        { label: "① 問什麼設什麼（1 杯）", eq: "x", color: "var(--accent)", bg: "var(--accent-soft)" },
        { label: "② 總花費（6 杯）", eq: "6x", color: "var(--elem-color)", bg: "var(--elem-bg)" },
        { label: "③ 付錢 − 花費 ＝ 找錢", eq: "500 − 6x = 140", color: "var(--good)", bg: "var(--good-bg)" }
      ],
      solve: `6x = 500 − 140 = 360 ⇒ <strong>x = 60</strong>（6 × 60 = 360，500 − 360 = 140 ✓）`,
      altCompare: `等式也可以寫成「花掉的錢 ＋ 找回的錢 ＝ 帶去的錢」：<strong>6x + 140 = 500</strong>，移項完全沒負號更順手！`
    },
    {
      title: "題型 4｜分糖果盈虧",
      parts: {
        full: (s) => `
          老師發糖果給<span style="${s >= 1 ? "background:rgba(37,99,235,0.22);padding:2px 5px;border-radius:5px;font-weight:900;color:var(--accent);" : ""}">全班學生</span>，
          <span style="${s >= 2 ? "background:rgba(245,158,11,0.28);padding:2px 5px;border-radius:5px;" : ""}">每人分 4 顆多 7 顆；每人分 5 顆不夠 3 顆</span>，
          <span style="${s >= 3 ? "background:rgba(22,163,74,0.22);padding:2px 5px;border-radius:5px;font-weight:900;" : ""}">兩種分法糖果總數相同</span>，全班幾人？
        `
      },
      blocks: [
        { label: "① 設單位數（學生人數）", eq: "x 人", color: "var(--accent)", bg: "var(--accent-soft)" },
        { label: "② 兩種分法的糖果數", eq: "4x + 7 與 5x − 3", color: "var(--elem-color)", bg: "var(--elem-bg)" },
        { label: "③ 糖果總數相等", eq: "4x + 7 = 5x − 3", color: "var(--good)", bg: "var(--good-bg)" }
      ],
      solve: `7 + 3 = 5x − 4x ⇒ <strong>x = 10 人</strong>（糖果 4×10+7 = 47 顆；5×10−3 = 47 顆 ✓）`,
      altCompare: `⚠️ 如果設「糖果總數 = x」，人數會變成 (x−7)/4 = (x+3)/5 出現分數！盈虧問題一律設<strong>「人數／組數」為 x</strong> 最輕鬆！`
    }
  ];

  window.MATH_UNITS["j7-setx"] = {
    scenarioHTML: `
      <p style="margin:0;">
        很多同學解方程式沒問題，一遇到應用題卻卡在第一行：「<strong>到底要設誰當 x？</strong>」<br>
        其實文字題就是一套固定翻譯公式：用三支不同顏色的螢光筆，依序抓出<strong>① 基準量設 x</strong>、<strong>② 數量關係</strong>、<strong>③ 相等條件（＝）</strong>，方程式就會自動長出來！
      </p>
    `,
    labSubtitle: "依序點亮三支螢光筆，直接看中文句子怎麼一格一格變成方程式積木",

    mountLab(container) {
      let idx = 0;
      let step = 1; // 1, 2, 3
      let showAlt = false;

      function render() {
        const s = STORIES[idx];
        container.innerHTML = `
          <div class="lab-stage">
            <div class="lab-controls">
              ${STORIES.map((item, i) => `
                <button type="button" class="btn btn-sm ${i === idx ? "active" : ""}" data-si="${i}">${item.title}</button>
              `).join("")}
            </div>

            <!-- 螢光筆步驟切換條 -->
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
              <button type="button" class="btn btn-sm ${step >= 1 ? "active" : ""}" data-st="1">🔵 ① 圈出基準設 x</button>
              <button type="button" class="btn btn-sm ${step >= 2 ? "active" : ""}" data-st="2">🟠 ② 圈出關係式</button>
              <button type="button" class="btn btn-sm ${step >= 3 ? "active" : ""}" data-st="3">🟢 ③ 拼出等式＆解答</button>
            </div>

            <!-- 乾淨的中文螢光高亮句 -->
            <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:18px 20px;font-size:1.12rem;line-height:2;margin-bottom:14px;">
              ${s.parts.full(step)}
            </div>

            <!-- 對應的代數積木卡（隨步驟點亮） -->
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;">
              ${s.blocks.map((b, bi) => {
                const lit = step >= bi + 1;
                return `
                  <div style="padding:12px 14px;border-radius:12px;border:2px solid ${lit ? b.color : "var(--border-soft)"};background:${lit ? b.bg : "var(--surface)"};opacity:${lit ? 1 : 0.4};transition:all 0.15s;">
                    <div style="font-size:0.8rem;font-weight:800;color:${lit ? b.color : "var(--ink-muted)"};margin-bottom:4px;">${b.label}</div>
                    <div style="font-family:var(--font-mono);font-size:1.15rem;font-weight:900;">${lit ? b.eq : "？？？"}</div>
                  </div>
                `;
              }).join("")}
            </div>

            ${step >= 3 ? `
              <div class="lab-feedback good">
                <strong>✅ 解出與驗算：</strong>${s.solve}
                <div style="margin-top:8px;">
                  <button type="button" class="btn btn-soft btn-sm" id="btn-alt-x">
                    ${showAlt ? "收合比較" : "💡 比較：如果改設另一個為 x 會怎樣？"}
                  </button>
                </div>
                ${showAlt ? `<div style="margin-top:8px;padding-top:8px;border-top:1.4px dashed var(--good);font-size:0.9rem;">${s.altCompare}</div>` : ""}
              </div>
            ` : `
              <div style="margin-top:12px;">
                <button type="button" class="btn btn-primary btn-sm" id="btn-next-hl">點亮下一步螢光筆（步驟 ${step + 1} / 3）→</button>
              </div>
            `}
          </div>
        `;

        container.querySelectorAll("[data-si]").forEach((b) => {
          b.addEventListener("click", () => {
            idx = Number(b.getAttribute("data-si"));
            step = 1;
            showAlt = false;
            render();
          });
        });
        container.querySelectorAll("[data-st]").forEach((b) => {
          b.addEventListener("click", () => {
            step = Number(b.getAttribute("data-st"));
            render();
          });
        });
        const nxt = container.querySelector("#btn-next-hl");
        if (nxt) nxt.addEventListener("click", () => { step++; render(); });
        const alt = container.querySelector("#btn-alt-x");
        if (alt) alt.addEventListener("click", () => { showAlt = !showAlt; render(); });
      }

      render();
    },

    principles: [
      `<strong>設 x 黃金口訣：「問誰設誰；遇到比較句，設基準量！」</strong>看到「甲是<strong>乙</strong>的 3 倍」、「甲比<strong>乙</strong>多 5」，永遠設後面的基準 <strong>乙 = x</strong>，才不會跑出分數。`,
      `<strong>關鍵字翻譯字典</strong>：「多／大／增加」→ <strong>＋</strong>；「少／小／折抵」→ <strong>−</strong>；「幾倍／打幾折」→ <strong>×</strong>；「共／合計／剩下／一樣多」→ <strong>＝</strong>。`,
      `<strong>盈虧分東西問題</strong>：不管怎麼分，<strong>東西的總數一樣多</strong>，一律設「人數／組數」為 x，把兩種分法的總數寫在等號兩邊。`
    ],

    keyTakeawayHTML: `
      三色筆列式法：<strong>① 抓基準量設 x → ② 把另一個人用 x 寫出來 → ③ 找「合計／相等／找錢」畫上等號 ＝！</strong>
    `,

    quizzes: [
      {
        type: "mcq",
        question: `「弟弟的零用錢是哥哥的一半少 30 元」，若設<strong>哥哥有 x 元</strong>，則弟弟有多少元？`,
        options: [
          "(1/2)x − 30",
          "(1/2)x + 30",
          "2x − 30",
          "x − 30 ÷ 2"
        ],
        answer: 0,
        hint: "「哥哥的一半」是 (1/2)x，「再少 30 元」就是減 30！",
        explain: "哥哥的一半是 (1/2)x，再少 30 元就是 (1/2)x − 30！"
      },
      {
        type: "input",
        question: `妹妹比姊姊小 4 歲，兩人年齡合計 26 歲。若設<strong>妹妹為 x 歲</strong>，列式解出妹妹今年幾歲？`,
        placeholder: "輸入整數",
        answer: ["11"],
        hint: "妹妹是 x，那姊姊比妹妹大 4 歲就是 x + 4；列式 x + (x + 4) = 26！",
        explain: "2x + 4 = 26 ⇒ 2x = 22 ⇒ x = 11 歲（姊姊 15 歲，11 + 15 = 26 ✓）！"
      }
    ],

    examFocus: [
      "折扣與成本定價問題（打八折 = 0.8x、加三成 = 1.3x）",
      "年齡差問題（過 n 年後「每個人都會同時加 n 歲」！）",
      "分組與盈虧問題（利用總數相等列式）"
    ],

    traps: [
      "把「先打八折再減 30 元（0.8x − 30）」誤列成「0.8(x − 30)」。",
      "把「打八折」誤乘成 0.2x（打八折是付原價的 80% = 0.8x，省下 20%）。",
      "算出 x 就直接當答案，忘記檢查題目最後問的是「哥哥（x + 5）」還是「弟弟（x）」！"
    ],

    examDrills: [
      {
        isCap: false,
        source: "會考常見應用題型・設 x 列式類題",
        trapTag: "「先打八折再折 30 元」順序陷阱",
        question: `某書局舉辦週年慶，一本書先照定價<strong>打八折</strong>出售，結帳時<strong>再折抵 30 元</strong>，小安最後付了 290 元。若設這本書定價為 <strong>x</strong> 元，則下列方程式與解何者正確？`,
        options: [
          "0.8x − 30 = 290，x = 400",
          "0.8x + 30 = 290，x = 325",
          "0.8(x − 30) = 290，x = 392.5",
          "0.2x − 30 = 290，x = 1600"
        ],
        answer: 0,
        optionTraps: {
          1: "「再折抵 30 元」代表少付 30 元，應該用「減 30」，不是加 30！",
          2: "注意文字順序！題目是「先打八折（0.8x），結帳時再折抵 30 元（− 30）」，寫成 0.8(x − 30) 會變成先減 30 才打八折！",
          3: "「打八折」是付原價的 80%（也就是 0.8x），0.2x 是省下的兩折金額，不是售價喔！"
        },
        correctNote: "設 x 與中文順序翻譯完全精準！",
        solution: `① 定價 x 元先打八折 → <span class="math-inline">0.8x</span><br>② 再折抵 30 元後等於 290 元 → <span class="math-inline">0.8x − 30 = 290</span><br>③ 移項：<span class="math-inline">0.8x = 320</span> ⇒ <span class="math-inline">x = 320 ÷ 0.8 = 400</span> 元，故選 <strong>(A)</strong>。`
      }
    ]
  };
})();
