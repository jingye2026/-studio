/* ==========================================================================
   國中九年級｜二次函數配方法與最大最小值（j9-quadfunc）
   清爽視覺版：提係數 → 裡面補平方 → 外面乘 a 扣回來 防雷板 ＋ 拋物線頂點 SVG
   ========================================================================== */

(function () {
  const QF_PRESETS = [
    {
      title: "入門 (a = 1)｜y = x² − 6x + 5",
      raw: "y = x² − 6x + 5",
      a: 1, h: 3, k: -4,
      step1: `x² 係數已經是 1，把有 x 的前兩項括起來：<span class="math-inline">y = (x² − 6x) + 5</span>`,
      step2: `括號裡面加 (−6÷2)² = <strong style="color:var(--accent);">+ 9</strong>，為了維持相等，外面立刻減去 <strong style="color:var(--bad);">− 9</strong>：<br><span class="math-inline">y = (x² − 6x <strong style="color:var(--accent);">+ 9</strong>) + 5 <strong style="color:var(--bad);">− 9</strong></span>`,
      step3: `寫成頂點式：<span class="math-inline" style="color:var(--good);font-size:1.15rem;">y = (x − 3)² − 4</span>`,
      summary: "a = 1 > 0（開口向上 ∪）⇒ 在 x = 3 時有<strong>最小值 −4</strong>，頂點 (3, −4)！"
    },
    {
      title: "段考必考 (a = 2)｜y = 2x² − 8x + 3",
      raw: "y = 2x² − 8x + 3",
      a: 2, h: 2, k: -5,
      step1: `前兩項先提出係數 <strong style="color:var(--accent);">2</strong>（常數 +3 留在外面！）：<span class="math-inline">y = 2(x² − 4x) + 3</span>`,
      step2: `🚨 <strong>頭號地雷！</strong>括號裡加 (−4÷2)² = <strong style="color:var(--accent);">+ 4</strong>，乘上外面的 2 其實總共多加了 <strong>2 × 4 = 8</strong>，所以外面要扣 <strong style="color:var(--bad);">− 8</strong>（不是 − 4！）：<br><span class="math-inline">y = 2(x² − 4x <strong style="color:var(--accent);">+ 4</strong>) + 3 <strong style="color:var(--bad);">− 8</strong></span>`,
      step3: `寫成頂點式：<span class="math-inline" style="color:var(--good);font-size:1.15rem;">y = 2(x − 2)² − 5</span>`,
      summary: "a = 2 > 0（開口向上 ∪）⇒ 在 x = 2 時有<strong>最小值 −5</strong>，頂點 (2, −5)！"
    },
    {
      title: "負係數陷阱 (a = −1)｜y = −x² + 4x + 1",
      raw: "y = −x² + 4x + 1",
      a: -1, h: 2, k: 5,
      step1: `前兩項提出 <strong style="color:var(--bad);">−1</strong>（注意 +4x 變 <strong style="color:var(--bad);">−4x</strong>！）：<span class="math-inline">y = −(x² − 4x) + 1</span>`,
      step2: `🚨 <strong>負號雙重地雷！</strong>括號裡加 <strong style="color:var(--accent);">+ 4</strong>，受外面負號影響其實是 <strong>−4</strong>，所以外面反而要補 <strong style="color:var(--bad);">+ 4</strong> 回來！<br><span class="math-inline">y = −(x² − 4x <strong style="color:var(--accent);">+ 4</strong>) + 1 <strong style="color:var(--bad);">+ 4</strong></span>`,
      step3: `寫成頂點式：<span class="math-inline" style="color:var(--good);font-size:1.15rem;">y = −(x − 2)² + 5</span>`,
      summary: "a = −1 < 0（開口向下 ∩）⇒ 在 x = 2 時有<strong>最大值 5</strong>，頂點 (2, 5)！"
    }
  ];

  function renderParabolaSVG(a, h, k) {
    const W = 250, H = 190;
    const vx = W / 2;
    const isUp = a > 0;
    const vy = isUp ? 136 : 54;
    const pathD = isUp
      ? `M 42 26 Q ${vx} 246 ${W - 42} 26`
      : `M 42 164 Q ${vx} -56 ${W - 42} 164`;

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:250px;height:auto;display:block;margin:0 auto;" role="img" aria-label="二次函數拋物線與頂點示意圖">
        <!-- 對稱軸虛線 -->
        <line x1="${vx}" y1="14" x2="${vx}" y2="${H - 14}" stroke="var(--accent)" stroke-width="1.8" stroke-dasharray="5 4"/>
        <text x="${vx}" y="14" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--accent)">對稱軸 x = ${h}</text>

        <!-- 拋物線 -->
        <path d="${pathD}" fill="none" stroke="${isUp ? "var(--good)" : "var(--bad)"}" stroke-width="3.2" stroke-linecap="round"/>

        <!-- 頂點 -->
        <circle cx="${vx}" cy="${vy}" r="6.5" fill="var(--corner-mark)" stroke="var(--surface)" stroke-width="2"/>
        <text x="${vx}" y="${isUp ? vy + 24 : vy - 16}" text-anchor="middle" font-size="13" font-weight="900" fill="var(--corner-mark)">
          頂點 (${h}, ${k})
        </text>
        <text x="${vx}" y="${isUp ? vy + 42 : vy - 32}" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--ink-soft)">
          ${isUp ? `開口向上 → 有最小值 ${k}` : `開口向下 → 有最大值 ${k}`}
        </text>
      </svg>
    `;
  }

  window.MATH_UNITS["j9-quadfunc"] = {
    scenarioHTML: `
      <p style="margin:0;">
        國三二次函數不管是找頂點、對稱軸、還是算應用題的最大利潤，核心計算只有一招：把 <span class="math-inline">y = ax² + bx + c</span> 配方成頂點式 <span class="math-inline">y = a(x − h)² + k</span>！<br>
        但和一元二次方程式「可以等號兩邊同加」不同，函數是「<strong>在等號同一邊一加一減維持平衡</strong>」，而且遇到 <strong>a ≠ 1 或負數</strong>時，外面扣回來的數字一定要<strong>乘上外面的 a</strong>！
      </p>
    `,
    labSubtitle: "依序切換 a = 1、a = 2、a = −1 三種必考題型，盯緊「裡面補平方、外面乘 a 扣回來」",

    mountLab(container) {
      let idx = 1; // 預設從最常錯的 a = 2 開始
      let step = 1;

      function render() {
        const p = QF_PRESETS[idx];
        const steps = [
          { label: "步驟 1｜前兩項提係數 a（常數放外面）", html: p.step1 },
          { label: "步驟 2｜括號內補「一半的平方」，外面乘 a 扣回來！", html: p.step2 },
          { label: "步驟 3｜化簡成頂點式 y = a(x − h)² + k", html: p.step3 }
        ];

        container.innerHTML = `
          <div class="lab-stage">
            <div class="lab-controls">
              ${QF_PRESETS.map((item, i) => `
                <button type="button" class="btn btn-sm ${i === idx ? "active" : ""}" data-qfi="${i}">${item.title}</button>
              `).join("")}
            </div>

            <div style="display:grid;grid-template-columns:1.5fr 1fr;gap:14px;align-items:start;">
              <div>
                <div style="background:var(--surface);border:2px solid var(--border);border-radius:12px;padding:12px 16px;font-family:var(--font-mono);font-size:1.25rem;font-weight:900;margin-bottom:10px;">
                  原函數：${p.raw}
                </div>

                <div style="display:grid;gap:8px;">
                  ${steps.slice(0, step).map((st, si) => `
                    <div style="background:var(--surface);border:1.8px solid ${si === step - 1 ? "var(--accent)" : "var(--border-soft)"};border-radius:11px;padding:11px 13px;">
                      <div style="font-size:0.82rem;font-weight:800;color:var(--accent);margin-bottom:4px;">${st.label}</div>
                      <div style="font-size:0.95rem;">${st.html}</div>
                    </div>
                  `).join("")}
                </div>

                <div style="margin-top:12px;">
                  ${step < 3
                    ? `<button type="button" class="btn btn-primary btn-sm" id="qf-next">顯示下一步（${step + 1} / 3）→</button>`
                    : `<div class="lab-feedback good" style="margin-top:0;">🎉 ${p.summary}</div>`
                  }
                </div>
              </div>

              <div style="background:var(--surface);border:1.6px solid var(--border-soft);border-radius:12px;padding:10px;">
                ${renderParabolaSVG(p.a, p.h, p.k)}
              </div>
            </div>
          </div>
        `;

        container.querySelectorAll("[data-qfi]").forEach((b) => {
          b.addEventListener("click", () => { idx = Number(b.getAttribute("data-qfi")); step = 1; render(); });
        });
        const nxt = container.querySelector("#qf-next");
        if (nxt) nxt.addEventListener("click", () => { step++; render(); });
      }

      render();
    },

    principles: [
      `<strong>頂點式 <span class="math-inline">y = a(x − h)² + k</span> 四大資訊秒讀</strong>：① 頂點是 <strong>(h, k)</strong>（讓括號裡面＝0 的 x 就是 h，<strong>符號要反過來讀！</strong>）；② 對稱軸 <strong>x = h</strong>；③ <strong>a > 0 開口向上有最小值 k</strong>；④ <strong>a < 0 開口向下有最大值 k</strong>。`,
      `<strong>配方法不能把整個函數同除以 a！</strong>（跟解方程式「= 0」不一樣！）只能把前兩項<strong>提出 a</strong>，並把常數項留在括號外。`,
      `<strong>外面平衡口訣「乘上外面的 a 再變號」</strong>：括號內補了 +m，外面就要加上 <strong>−(a × m)</strong>！特別注意 a 為負數時，外面反而是「加上」正數！`
    ],

    keyTakeawayHTML: `
      配成 <strong>y = a(x − h)² + k</strong>：① 裡面加 m，外面要扣 <strong>a × m</strong>；② 讓括號 <strong>(x − h) = 0</strong> 讀出頂點 x 坐標（別讀反符號！）；③ <strong>a &gt; 0 有最小值、a &lt; 0 有最大值</strong>！
    `,

    quizzes: [
      {
        type: "mcq",
        question: `二次函數 <span class="math-inline">y = −3(x + 4)² + 7</span> 的頂點坐標與極值為何？`,
        options: [
          "頂點 (4, 7)，有最大值 7",
          "頂點 (−4, 7)，有最大值 7",
          "頂點 (−4, 7)，有最小值 7",
          "頂點 (4, −7)，有最小值 −7"
        ],
        answer: 1,
        hint: "讓括號 (x + 4) = 0 得 x = −4；外面 a = −3 < 0 代表開口向下，有「最大值」！",
        wrongExplain: "檢查兩件事：① 讓 x + 4 = 0 是 x = −4（不是 +4）；② a = −3 < 0 開口向下，有最大值 7！",
        explain: "頂點為 (−4, 7)，因為 a = −3 < 0 開口向下，所以有最大值 7！"
      },
      {
        type: "input",
        question: `將 <span class="math-inline">y = x² − 4x + 9</span> 配方後，請問它的<strong>最小值</strong>是多少？`,
        placeholder: "輸入整數",
        answer: ["5"],
        hint: "y = (x² − 4x + 4) + 9 − 4 = (x − 2)² + 5！",
        explain: "配方得 y = (x − 2)² + 5，開口向上，所以最小值為 5！"
      }
    ],

    examFocus: [
      "讀出頂點式 y = a(x − h)² + k 的頂點、對稱軸與最大／最小值（會考高頻！）",
      "含首項係數 a ≠ 1 或負數的二次函數配方（如 y = −2x² + 12x − 5）",
      "二次函數圖形平移（左加右減、上加下減）與面積／利潤極值應用題"
    ],

    traps: [
      "把 y = (x + 20)² + 60 的頂點誤讀成 (20, 60)（正確是讓 x + 20 = 0 ⇒ (−20, 60)！）。",
      "配方 y = 2(x² − 4x + 4) + 3 時，外面只減 4 沒乘以 2（正確要減 2×4 = 8！）。",
      "把二次函數當方程式，整個函數兩邊除以 2（會把 y 變成 y/2，導致極值錯一半！）。"
    ],

    examDrills: [
      {
        isCap: true,
        source: "113 年國中教育會考（正式原題）",
        trapTag: "讀反 (x + 20)² 頂點符號＆看錯開口方向",
        question: `甲、乙兩個二次函數分別為 <span class="math-inline">甲：y = (x + 20)² + 60</span>、<span class="math-inline">乙：y = −(x − 30)² + 60</span>，判斷下列敘述何者正確？`,
        options: [
          "甲有最大值，且其值為 x = 20 時的 y 值",
          "甲有最小值，且其值為 x = 20 時的 y 值",
          "乙有最大值，且其值為 x = 30 時的 y 值",
          "乙有最小值，且其值為 x = 30 時的 y 值"
        ],
        answer: 2,
        optionTraps: {
          0: "甲的係數 a = +1 > 0（開口向上），有的是「最小值」，而且讓 x + 20 = 0 應該是 x = −20，不是 +20！",
          1: "💥 113 會考最陰險的誘答選項！甲確實有最小值，但 (x + 20)² 要在 x = −20 時才是 0（不是 x = +20）！",
          3: "乙前面有負號（a = −1 < 0），拋物線開口向下 ∩，頂點在最上方，所以是「最大值」，不是最小值！"
        },
        correctNote: "避開 (x + 20)² 的符號陷阱，113 會考原題秒殺！",
        solution: `① 甲：<span class="math-inline">y = (x + 20)² + 60</span> ⇒ a = 1 > 0 有<strong>最小值 60</strong>，發生在 <strong>x = −20</strong>。<br>② 乙：<span class="math-inline">y = −(x − 30)² + 60</span> ⇒ a = −1 < 0 有<strong>最大值 60</strong>，發生在 <strong>x = 30</strong>。<br>故選 <strong>(C)</strong>。`
      },
      {
        isCap: false,
        source: "國中九下段考・提係數配方必考類題",
        trapTag: "裡面加 4，外面忘記乘以 2 扣 8",
        question: `將二次函數 <span class="math-inline">y = 2x² − 8x + 3</span> 配方成頂點式後，其<strong>頂點坐標</strong>為何？`,
        options: [
          "(2, −1)",
          "(2, −5)",
          "(−2, −5)",
          "(2, 11)"
        ],
        answer: 1,
        optionTraps: {
          0: "💥 頭號段考失分雷！你寫成 2(x² − 4x + 4) + 3 − 4，忘記括號裡的 +4 還要乘外面的 2（其實是 +8），所以外面應該寫 3 − 8 = −5！",
          2: "配方出來的 y = 2(x − 2)² − 5，讓括號 (x − 2) = 0 是 x = +2（不是 −2）！",
          3: "裡面多加了 2 × 4 = +8，外面要「減 8」維持平衡（3 − 8 = −5），不是再加 8 變成 11！"
        },
        correctNote: "裡面補 4、外面乘 2 扣 8，配方細節 100% 滿分！",
        solution: `<span class="math-inline">y = 2(x² − 4x) + 3</span><br><span class="math-inline">= 2(x² − 4x + 4) + 3 − 2×4</span><br><span class="math-inline">= 2(x − 2)² − 5</span> ⇒ 頂點坐標為 <strong>(2, −5)</strong>，故選 <strong>(B)</strong>。`
      }
    ]
  };
})();
