/* ==========================================================================
   國中八年級｜根號乘除運算（j8-sqrt-mul）
   清爽視覺版：外面乘外面、裡面乘裡面色塊配對板 ＋ 除法先約分再化簡
   ========================================================================== */

(function () {
  const { fracHTML } = window.MathCore;

  const MUL_CASES = [
    {
      title: "必會 1｜√2 × √3",
      raw: "√2 × √3",
      outA: 1, inA: 2, outB: 1, inB: 3,
      outProd: 1, inProd: 6,
      finalAns: "√6",
      note: "跟加減法相反！做<strong>乘法</strong>時，不同根號可以「裡面直接相乘」：√2 × √3 = √(2×3) = √6！"
    },
    {
      title: "必會 2｜√3 × √3（變整數！）",
      raw: "√3 × √3",
      outA: 1, inA: 3, outB: 1, inB: 3,
      outProd: 1, inProd: 9,
      finalAns: "3",
      note: "兩個一模一樣的根號相乘，根號直接脫掉變成整數！√3 × √3 = √9 = <strong>3</strong>！"
    },
    {
      title: "必會 3｜2√3 × 3√5",
      raw: "2√3 × 3√5",
      outA: 2, inA: 3, outB: 3, inB: 5,
      outProd: 6, inProd: 15,
      finalAns: "6√15",
      note: "口訣「<strong>外面乘外面、裡面乘裡面</strong>」：外面 2 × 3 = 6，裡面 √(3 × 5) = √15 ⇒ 6√15！"
    },
    {
      title: "會考陷阱 4｜4√3 × 2√3",
      raw: "4√3 × 2√3",
      outA: 4, inA: 3, outB: 2, inB: 3,
      outProd: 8, inProd: 9,
      finalAns: "24",
      note: "🚨 <strong>110 會考第 6 題大雷！</strong>外面 4 × 2 = 8，裡面 √3 × √3 = <strong>3</strong>（不是 √3！），合起來 8 × 3 = <strong>24</strong>！"
    },
    {
      title: "進階 5｜2√6 × √10（乘完再化簡！）",
      raw: "2√6 × √10",
      outA: 2, inA: 6, outB: 1, inB: 10,
      outProd: 2, inProd: 60,
      finalAns: "4√15",
      note: "外面 2 × 1 = 2、裡面 √60 = 2√15 ⇒ 乘起來 2 × 2√15 = <strong>4√15</strong>（乘完記得化到最簡！）！"
    }
  ];

  const DIV_CASES = [
    {
      title: "除法 1｜√18 ÷ √2",
      rawHTML: `${fracHTML("√18", "√2")}`,
      step1: `合進同一個大根號約分：<span class="math-inline">√(18 ÷ 2) = √9</span>`,
      finalAns: "3",
      tip: "根號相除一樣可以直接「裡面除以裡面」！"
    },
    {
      title: "除法 2｜6√10 ÷ 2√5",
      rawHTML: `${fracHTML("6√10", "2√5")}`,
      step1: `外面除外面：<span class="math-inline">6 ÷ 2 = 3</span>；裡面除裡面：<span class="math-inline">√(10 ÷ 5) = √2</span>`,
      finalAns: "3√2",
      tip: "外面約分外面、裡面約分裡面，整齊又快！"
    },
    {
      title: "除法 3｜4√3 ÷ 2√3",
      rawHTML: `${fracHTML("4√3", "2√3")}`,
      step1: `外面 <span class="math-inline">4 ÷ 2 = 2</span>；裡面 <span class="math-inline">√3 ÷ √3 = 1</span>（整個約掉！）`,
      finalAns: "2",
      tip: "分子分母有一模一樣的 √3 可以直接整組約分消掉（不要留著 √3）！"
    }
  ];

  window.MATH_UNITS["j8-sqrt-mul"] = {
    scenarioHTML: `
      <p style="margin:0;">
        剛學完根號加減「√2 + √3 不能合併」，很多同學到了乘法又反過來怕合併，或者忘記 <span class="math-inline">√3 × √3 = 3</span>！<br>
        其實根號乘除比加減更乾脆：<strong>不管裡面相不相同，一律「外面乘除外、裡面乘除內」，算完再把結果化成最簡根式！</strong>
      </p>
    `,
    labSubtitle: "用藍橘色塊分開算「外面×外面、裡面×裡面」，再練習根號除法約分",

    mountLab(container) {
      let activeTab = "mul";
      let mIdx = 3; // 預設從 4√3 × 2√3 最易錯題開始
      let mExpanded = false;
      let dIdx = 1;
      let dExpanded = false;

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "mul" ? "active" : ""}" data-tab="mul">✖️ 實驗一：根號乘法（外面×外面、裡面×裡面）</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "div" ? "active" : ""}" data-tab="div">➗ 實驗二：根號除法（外面÷外面、裡面÷裡面）</button>
          </div>
          <div class="lab-stage" id="smul-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((b) => {
          b.addEventListener("click", () => { activeTab = b.getAttribute("data-tab"); render(); });
        });
        const stage = container.querySelector("#smul-stage");
        if (activeTab === "mul") renderMul(stage);
        else renderDiv(stage);
      }

      function renderMul(stage) {
        const c = MUL_CASES[mIdx];
        stage.innerHTML = `
          <div class="lab-controls">
            ${MUL_CASES.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === mIdx ? "active" : ""}" data-mi="${i}">${item.title}</button>
            `).join("")}
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:18px;text-align:center;">
            <div style="font-family:var(--font-mono);font-size:1.85rem;font-weight:900;margin-bottom:14px;">${c.raw}</div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:14px;">
              <div style="padding:12px;border-radius:11px;border:2px solid var(--accent);background:var(--accent-soft);">
                <div style="font-size:0.82rem;font-weight:800;color:var(--accent);">🔵 外面 × 外面</div>
                <div style="font-family:var(--font-mono);font-size:1.25rem;font-weight:900;margin-top:4px;">
                  ${c.outA} × ${c.outB} ＝ ${c.outProd}
                </div>
              </div>
              <div style="padding:12px;border-radius:11px;border:2px solid var(--elem-color);background:var(--elem-bg);">
                <div style="font-size:0.82rem;font-weight:800;color:var(--elem-color);">🟠 裡面 × 裡面</div>
                <div style="font-family:var(--font-mono);font-size:1.25rem;font-weight:900;margin-top:4px;">
                  √${c.inA} × √${c.inB} ＝ √${c.inProd}
                </div>
              </div>
            </div>

            ${!mExpanded
              ? `<button type="button" class="btn btn-primary" id="btn-m-ans">合體並化到最簡 →</button>`
              : `<div class="lab-feedback good" style="margin-top:0;text-align:left;">
                  <div style="font-family:var(--font-mono);font-size:1.3rem;font-weight:900;margin-bottom:6px;">
                    結果：${c.outProd === 1 ? "" : `${c.outProd} × `}√${c.inProd} ＝ <span style="background:var(--hl-yellow);padding:2px 10px;border-radius:7px;color:var(--ink);">${c.finalAns}</span>
                  </div>
                  <div style="font-size:0.92rem;">${c.note}</div>
                </div>`
            }
          </div>
        `;

        stage.querySelectorAll("[data-mi]").forEach((b) => {
          b.addEventListener("click", () => { mIdx = Number(b.getAttribute("data-mi")); mExpanded = false; renderMul(stage); });
        });
        const ans = stage.querySelector("#btn-m-ans");
        if (ans) ans.addEventListener("click", () => { mExpanded = true; renderMul(stage); });
      }

      function renderDiv(stage) {
        const c = DIV_CASES[dIdx];
        stage.innerHTML = `
          <div class="lab-controls">
            ${DIV_CASES.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === dIdx ? "active" : ""}" data-di="${i}">${item.title}</button>
            `).join("")}
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:18px;text-align:center;">
            <div style="font-size:1.45rem;font-weight:900;margin-bottom:14px;">原式：${c.rawHTML}</div>
            ${!dExpanded
              ? `<button type="button" class="btn btn-primary" id="btn-d-ans">外面除外面、裡面除裡面 →</button>`
              : `<div class="lab-feedback good" style="margin-top:0;text-align:left;">
                  <div style="margin-bottom:6px;">${c.step1}</div>
                  <div style="font-family:var(--font-mono);font-size:1.3rem;font-weight:900;margin-bottom:4px;">
                    答案：<span style="background:var(--hl-yellow);padding:2px 10px;border-radius:7px;color:var(--ink);">${c.finalAns}</span>
                  </div>
                  <small>💡 ${c.tip}</small>
                </div>`
            }
          </div>
        `;
        stage.querySelectorAll("[data-di]").forEach((b) => {
          b.addEventListener("click", () => { dIdx = Number(b.getAttribute("data-di")); dExpanded = false; renderDiv(stage); });
        });
        const ans = stage.querySelector("#btn-d-ans");
        if (ans) ans.addEventListener("click", () => { dExpanded = true; renderDiv(stage); });
      }

      render();
    },

    principles: [
      `<strong>根號乘法口訣「外乘外、內乘內」</strong>：<span class="math-inline">a√m × b√n = (a × b)√(m × n)</span>（m, n ≥ 0），算完記得再化簡成最簡根式！`,
      `<strong>相同根號相乘直接變整數</strong>：<span class="math-inline">√a × √a = (√a)² = a</span>（例如 √3 × √3 = 3、√7 × √7 = 7），不要還留著根號！`,
      `<strong>根號除法口訣「外除外、內除內」</strong>：<span class="math-inline">a√m ÷ b√n = (a ÷ b)√(m ÷ n)</span>；若除不盡留下分母根號，就進到下一單元「分母有理化」！`,
      `<strong>根號分配律與乘法公式完全適用</strong>：例如 <span class="math-inline">(√5 + √2)(√5 − √2) = (√5)² − (√2)² = 5 − 2 = 3</span>！`
    ],

    keyTakeawayHTML: `
      <strong>加減看同類（√2 + √3 不能合）；乘除直接算（√2 × √3 = √6、√3 × √3 = 3）！</strong><br>
      外面乘除外、裡面乘除內，算完一定要檢查能不能再化簡！
    `,

    quizzes: [
      {
        type: "mcq",
        question: `計算：<span class="math-inline">3√2 × 4√5</span> ＝ ？`,
        options: ["7√7", "12√7", "12√10", "7√10"],
        answer: 2,
        hint: "外面 3 × 4 = 12，裡面 √(2 × 5) = √10！",
        explain: "外乘外 3 × 4 = 12，內乘內 √2 × √5 = √10 ⇒ 12√10！"
      },
      {
        type: "input",
        question: `計算：<span class="math-inline">2√5 × 3√5</span> ＝ ？`,
        placeholder: "輸入整數",
        answer: ["30"],
        hint: "外面 2 × 3 = 6，裡面 √5 × √5 = 5，兩個再相乘！",
        wrongExplain: "別忘了 √5 × √5 = 5！所以是 6 × 5 = 30（不是 6√5）！",
        explain: "(2 × 3) × (√5 × √5) = 6 × 5 = 30！"
      },
      {
        type: "input",
        question: `計算：<span class="math-inline">√50 ÷ √2</span> ＝ ？`,
        placeholder: "輸入整數",
        answer: ["5"],
        hint: "裡面除以裡面：√(50 ÷ 2) = √25！",
        explain: "√(50 ÷ 2) = √25 = 5！"
      }
    ],

    examFocus: [
      "根號加減與乘除觀念混考（如 110 會考第 6 題：區分 4√3 + 2√3 與 4√3 × 2√3！）",
      "根號搭配分配律與乘法公式展開（如 109 會考第 4 題、(√3 + √2)²）",
      "大數乘除先拆質因數約分再乘（避免數字乘太大算錯！）"
    ],

    traps: [
      "把 4√3 × 2√3 錯算成 8√3（漏掉 √3 × √3 = 3，正確是 8 × 3 = 24！）。",
      "把加減跟乘除搞混：看到 2√3 × 3√5 錯算成 (2+3)√(3+5)，或以為不同根號不能相乘。",
      "把 (√3 + √2)² 錯算成 3 + 2 = 5（忘記乘法公式中間還有 + 2√6！）。"
    ],

    examDrills: [
      {
        isCap: true,
        source: "110 年國中教育會考 第 6 題（正式原題）",
        trapTag: "4√3 × 2√3 忘記把 √3 × √3 變成 3！",
        question: `下列四個等式中，哪一個<strong>不成立</strong>？`,
        options: [
          "4√3 + 2√3 = 6√3",
          "4√3 − 2√3 = 2√3",
          "4√3 × 2√3 = 8√3",
          "4√3 ÷ 2√3 = 2"
        ],
        answer: 2,
        optionTraps: {
          0: "這是正確的喔！同類方根加法：4 個 √3 加 2 個 √3 ＝ 6 個 √3。題目問哪一個「不成立」！",
          1: "這是正確的喔！同類方根減法：4 個 √3 減 2 個 √3 ＝ 2 個 √3。",
          3: "這是正確的喔！外面 4 ÷ 2 = 2，裡面 √3 ÷ √3 = 1，所以等於 2！"
        },
        correctNote: "精準抓出 110 會考經典誘答：4√3 × 2√3 = 8 × 3 = 24，不是 8√3！",
        solution: `檢查 (C)：外面 4 × 2 = 8，裡面 <span class="math-inline">√3 × √3 = 3</span> ⇒ 正確結果是 <span class="math-inline">8 × 3 = 24</span>（≠ 8√3），故 <strong>(C)</strong> 不成立！`
      },
      {
        isCap: true,
        source: "109 年國中教育會考 第 4 題（正式原題）",
        trapTag: "根號乘法分配律＋同類方根相減",
        question: `算式 <span class="math-inline">√2 × (√48 − √12)</span> 之值為何？`,
        options: [
          "6√2",
          "2√6",
          "2√21",
          "4√6 − 2√3"
        ],
        answer: 1,
        optionTraps: {
          0: "💥 踩到「根號直接相減」的雷！把 √48 − √12 錯算成 √36 = 6 再乘 √2 變 6√2！要先化簡成 4√3 − 2√3 = 2√3！",
          2: "計算錯誤囉！√48 = 4√3、√12 = 2√3，括號裡相減得 2√3，再乘 √2 得 2√6！",
          3: "第二項 √2 × √12 = √24 = 2√6，不是 2√3！兩項都是 √6 可以再合併成 2√6！"
        },
        correctNote: "結合化簡、減法與乘法，109 會考第 4 題完美過關！",
        solution: `① 括號內先化簡：<span class="math-inline">√48 − √12 = 4√3 − 2√3 = 2√3</span><br>② 再乘外面的 √2：<span class="math-inline">√2 × 2√3 = 2√6</span>，故選 <strong>(B)</strong>。`
      }
    ]
  };
})();
