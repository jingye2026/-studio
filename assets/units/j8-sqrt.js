/* ==========================================================================
   國中八年級｜根式化簡與根號加減（j8-sqrt）
   清爽視覺版：質因數「兩兩配對出獄」化簡 ＋ 同類方根加減（√2+√2=2√2 vs √2+√3不能合併）
   ========================================================================== */

(function () {
  const RADICAL_CASES = [
    { n: 12, pairs: [2], left: [3], out: 2, inside: 3 },
    { n: 18, pairs: [3], left: [2], out: 3, inside: 2 },
    { n: 48, pairs: [2, 2], left: [3], out: 4, inside: 3 },
    { n: 72, pairs: [2, 3], left: [2], out: 6, inside: 2 },
    { n: 135, pairs: [3], left: [3, 5], out: 3, inside: 15 }
  ];

  const ADDSUB_CASES = [
    {
      title: "必會 1｜√2 + √2",
      raw: "√2 + √2",
      canMerge: true,
      needSimplify: false,
      stepSimplify: "把前面隱藏的係數 1 補出來：<span class=\"math-inline\">1√2 + 1√2</span>（都是同一家族 √2！）",
      result: "2√2",
      wrongTrap: "❌ 千萬不能把裡面相加寫成 √4 = 2！把 √2 想成 1 顆蘋果：1 個 √2 ＋ 1 個 √2 ＝ 2 個 √2！",
      analogy: "就像代數 <strong>x + x = 2x</strong>（不是 x²！）"
    },
    {
      title: "必會 2｜√2 + √3（不能合併！）",
      raw: "√2 + √3",
      canMerge: false,
      needSimplify: false,
      stepSimplify: "檢查根號裡面：一個是 <strong style=\"color:var(--accent);\">√2</strong>、一個是 <strong style=\"color:var(--elem-color);\">√3</strong>（最簡且不同家族！）",
      result: "√2 + √3（已經最簡，不能合併！）",
      wrongTrap: "🚨 頭號大陷阱！絕對不能寫成 √5！不同根號做加減，就像 1 顆蘋果 + 1 顆橘子，不能硬合成一項！",
      analogy: "就像代數 <strong>x + y = x + y</strong>，寫完這步就是最終答案！"
    },
    {
      title: "必會 3｜3√5 + 2√5 − √5",
      raw: "3√5 + 2√5 − √5",
      canMerge: true,
      needSimplify: false,
      stepSimplify: "全部都是 √5 家族！最後一項 −√5 是 <strong>−1√5</strong> ⇒ <span class=\"math-inline\">(3 + 2 − 1)√5</span>",
      result: "4√5",
      wrongTrap: "⚠️ 注意減掉 √5 是減 1 個 √5（3 + 2 − 1 = 4），不是把 √5 整個消成 5！",
      analogy: "就像 <strong>3x + 2x − x = 4x</strong>"
    },
    {
      title: "必會 4｜5√3 − 2√2 + √3",
      raw: "5√3 − 2√2 + √3",
      canMerge: true,
      needSimplify: false,
      stepSimplify: "各找各的家族！√3 家族：<span class=\"math-inline\">(5 + 1)√3 = 6√3</span>；√2 家族：<span class=\"math-inline\">−2√2</span> 單獨保留",
      result: "6√3 − 2√2",
      wrongTrap: "⚠️ 合併到 6√3 − 2√2 就要停手！√3 和 √2 不同家族，不能再往下減成 4√1！",
      analogy: "就像 <strong>5x − 2y + x = 6x − 2y</strong>"
    },
    {
      title: "進階 5｜√18 + √8（先化簡！）",
      raw: "√18 + √8",
      canMerge: true,
      needSimplify: true,
      stepSimplify: "表面不同，先化成最簡根式！<span class=\"math-inline\">√18 = 3√2</span>、<span class=\"math-inline\">√8 = 2√2</span> ⇒ 竟然都是 <strong>√2 家族</strong>！",
      result: "5√2",
      wrongTrap: "❌ 千萬不能直接 18 + 8 = √26！做根號加減永遠先化簡成最簡根式再檢查同類！",
      analogy: "化簡後變成 <strong>3√2 + 2√2 = 5√2</strong>！"
    },
    {
      title: "進階 6｜√12 + √18（化簡後仍不同！）",
      raw: "√12 + √18",
      canMerge: false,
      needSimplify: true,
      stepSimplify: "先化簡：<span class=\"math-inline\">√12 = 2√3</span>、<span class=\"math-inline\">√18 = 3√2</span> ⇒ 一個 √3、一個 √2，還是不同家族！",
      result: "2√3 + 3√2（到此結束，不能再合併！）",
      wrongTrap: "❌ 化簡完千萬別手癢把 2√3 + 3√2 再合併成 5√5！",
      analogy: "就像 <strong>2x + 3y</strong>，化簡完各寫各的就滿分！"
    }
  ];

  window.MATH_UNITS["j8-sqrt"] = {
    scenarioHTML: `
      <p style="margin:0;">
        學根號計算的第一關就是<strong>「化簡」與「加減」</strong>！<br>
        請先把這兩條刻在腦海裡：
        <span class="math-inline">√2 + √2 = 2√2</span>（同類合併係數）、
        <span class="math-inline">√2 + √3 = √2 + √3</span>（<strong style="color:var(--bad);">不同類絕不能硬加成 √5！</strong>）。
        下面先練「化簡」，再一口氣練熟 6 種根號加減題型！
      </p>
    `,
    labSubtitle: "先看質因數兩兩配對拉出根號，再動手判斷 6 種根號加減「能不能合併」",

    mountLab(container) {
      let activeTab = "addsub"; // 預設直接進根號加減練習！
      // Tab 1（根號加減）
      let asIdx = 0;
      let asGuess = null; // null | "merge" | "keep"
      // Tab 2（最簡根式）
      let rIdx = 3;
      let rStage = 0;

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "addsub" ? "active" : ""}" data-tab="addsub">➕➖ 實驗一：根號加減練習（能不能合併？）</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "simplify" ? "active" : ""}" data-tab="simplify">🔓 實驗二：最簡根式「兩兩配對出獄」</button>
          </div>
          <div class="lab-stage" id="sqrt-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((b) => {
          b.addEventListener("click", () => { activeTab = b.getAttribute("data-tab"); render(); });
        });
        const stage = container.querySelector("#sqrt-stage");
        if (activeTab === "addsub") renderAddSub(stage);
        else renderSimplify(stage);
      }

      function renderAddSub(stage) {
        const c = ADDSUB_CASES[asIdx];
        const isCorrect = (asGuess === "merge" && c.canMerge) || (asGuess === "keep" && !c.canMerge);

        stage.innerHTML = `
          <div class="lab-controls">
            ${ADDSUB_CASES.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === asIdx ? "active" : ""}" data-asi="${i}">${item.title}</button>
            `).join("")}
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:18px;text-align:center;">
            <div style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:4px;">先判斷這題化簡後「有沒有同類方根可以合併」？</div>
            <div style="font-family:var(--font-mono);font-size:2rem;font-weight:900;margin-bottom:14px;">${c.raw} ＝ ？</div>

            <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
              <button type="button" class="btn ${asGuess === "merge" ? "active" : ""}" data-asg="merge">✅ 有同類方根，可以合併係數！</button>
              <button type="button" class="btn ${asGuess === "keep" ? "active" : ""}" data-asg="keep">🚫 不同家族，不能合併（各自保留）！</button>
            </div>
          </div>

          ${asGuess ? `
            <div class="lab-feedback ${isCorrect ? "good" : "bad"}">
              <div style="font-weight:900;margin-bottom:6px;">
                ${isCorrect ? "🎉 判斷正確！" : "❌ 再看仔細根號裡面的家族喔！"}
              </div>
              <div style="margin-bottom:6px;"><strong>拆解步驟：</strong>${c.stepSimplify}</div>
              <div style="font-family:var(--font-mono);font-size:1.25rem;font-weight:900;margin-bottom:6px;">
                正確答案：<span style="background:var(--hl-yellow);padding:2px 9px;border-radius:7px;color:var(--ink);">${c.result}</span>
              </div>
              <div style="font-size:0.9rem;margin-bottom:4px;">💡 類比：${c.analogy}</div>
              <div style="font-size:0.88rem;color:var(--bad);font-weight:700;">${c.wrongTrap}</div>
            </div>
          ` : `
            <div class="lab-feedback">
              💡 <strong>口訣：</strong>把相同的最簡根號（如 √2）當成 <strong>x</strong>、不同的（如 √3）當成 <strong>y</strong>——同類合併係數、不同類絕不硬加！
            </div>
          `}
        `;

        stage.querySelectorAll("[data-asi]").forEach((b) => {
          b.addEventListener("click", () => { asIdx = Number(b.getAttribute("data-asi")); asGuess = null; renderAddSub(stage); });
        });
        stage.querySelectorAll("[data-asg]").forEach((b) => {
          b.addEventListener("click", () => { asGuess = b.getAttribute("data-asg"); renderAddSub(stage); });
        });
      }

      function renderSimplify(stage) {
        const c = RADICAL_CASES[rIdx];
        stage.innerHTML = `
          <div class="lab-controls">
            ${RADICAL_CASES.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === rIdx ? "active" : ""}" data-ri="${i}">√${item.n}</button>
            `).join("")}
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:18px;text-align:center;">
            <div style="font-family:var(--font-mono);font-size:2rem;font-weight:900;">√${c.n}</div>

            ${rStage >= 1 ? `
              <div style="margin-top:12px;padding:12px;border-radius:11px;background:var(--surface-alt);">
                <div style="font-size:0.84rem;color:var(--ink-soft);margin-bottom:6px;">步驟 1｜把 ${c.n} 拆成質因數連乘：</div>
                <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;align-items:center;font-family:var(--font-mono);font-size:1.15rem;font-weight:900;">
                  <span>√(</span>
                  ${c.pairs.map((p) => `
                    <span style="padding:3px 9px;border-radius:8px;border:2px solid var(--good);background:var(--good-bg);color:var(--good);">${p} × ${p}</span>
                  `).join("<span>×</span>")}
                  <span>×</span>
                  ${c.left.map((l) => `
                    <span style="padding:3px 9px;border-radius:8px;border:2px dashed var(--elem-color);background:var(--elem-bg);color:var(--elem-color);">${l}</span>
                  `).join("<span>×</span>")}
                  <span>)</span>
                </div>
              </div>
            ` : ""}

            ${rStage >= 2 ? `
              <div class="lab-feedback good" style="text-align:center;">
                <div style="font-size:0.9rem;margin-bottom:6px;">🎉 綠色成對的「兩個換一個」拉到根號外相乘，橘色落單的留在根號裡！</div>
                <div style="font-family:var(--font-mono);font-size:1.55rem;font-weight:900;">
                  <span style="color:var(--good);">${c.pairs.join(" × ")}</span> × √(<span style="color:var(--elem-color);">${c.left.join(" × ")}</span>)
                  ＝ <span style="background:var(--hl-yellow);padding:2px 10px;border-radius:8px;color:var(--ink);">${c.out}√${c.inside}</span>
                </div>
              </div>
            ` : `
              <div style="margin-top:14px;">
                <button type="button" class="btn btn-primary" id="btn-r-next">
                  ${rStage === 0 ? "步驟 1：做質因數分解 →" : "步驟 2：兩個一樣配一對，拉出根號外！→"}
                </button>
              </div>
            `}
          </div>
        `;

        stage.querySelectorAll("[data-ri]").forEach((b) => {
          b.addEventListener("click", () => { rIdx = Number(b.getAttribute("data-ri")); rStage = 0; renderSimplify(stage); });
        });
        const nxt = stage.querySelector("#btn-r-next");
        if (nxt) nxt.addEventListener("click", () => { rStage++; renderSimplify(stage); });
      }

      render();
    },

    principles: [
      `<strong>平方根 vs √ 符號</strong>：9 的平方根是 <strong>±3</strong>；但寫成 <span class="math-inline">√9</span> 只代表正的 <strong>3</strong>，且 <span class="math-inline">√(a²) = |a|</span>（例如 √((−5)²) = 5）。`,
      `<strong>最簡根式化簡</strong>：把根號內的數拆成質因數，<strong>相同的兩個配成一對，合併成一個拉到根號外</strong>（如 √72 = 6√2）。`,
      `<strong>根號加減兩大鐵律</strong>：① <strong>先全部化成最簡根式</strong>；② <strong>只有根號裡面完全相同（同類方根）才能加減係數</strong>（√2 + √2 = 2√2），不同類就直接分開寫（√2 + √3 = √2 + √3）！`
    ],

    keyTakeawayHTML: `
      <strong>根號加減＝同類項合併！</strong><br>
      <span class="math-inline">√2 + √2 = 2√2</span>（1 個加 1 個變 2 個）；<span class="math-inline">√2 + √3 = √2 + √3</span>（不同家族不能合併，絕不是 √5！）。
    `,

    quizzes: [
      {
        type: "mcq",
        question: `計算：<span class="math-inline">√2 + √2</span> ＝ ？`,
        options: ["√4（＝ 2）", "2√2", "√2", "2√4"],
        answer: 1,
        hint: "把 √2 當成 x：1 個 √2 加上 1 個 √2 ＝ 幾個 √2？",
        wrongExplain: "根號加法絕對不能把裡面的 2 + 2 變 √4！是外面係數 1 + 1 = 2 ⇒ 2√2！",
        explain: "1√2 + 1√2 = 2√2！"
      },
      {
        type: "mcq",
        question: `計算：<span class="math-inline">√2 + √3</span> 化簡後的結果為下列何者？`,
        options: ["√5", "2√5", "√6", "√2 + √3（無法再合併）"],
        answer: 3,
        hint: "√2 和 √3 都已經是最簡根式，它們根號裡面的數字一樣嗎？",
        wrongExplain: "√2 + √3 不是 √5（裡面不能相加），也不是 √6（那是乘法 √2 × √3 才等於 √6）！",
        explain: "√2 與 √3 不是同類方根，無法合併，答案就是 √2 + √3！"
      },
      {
        type: "mcq",
        question: `計算：<span class="math-inline">√18 + √8</span> ＝ ？`,
        options: ["√26", "5√2", "6√2", "5√4"],
        answer: 1,
        hint: "先分別化成最簡根式：√18 = 3√2，√8 = 2√2，再相加！",
        explain: "√18 + √8 = 3√2 + 2√2 = 5√2！"
      }
    ],

    examFocus: [
      "最簡根式化簡（如 112 會考第 4 題：化簡 √135）",
      "多個非最簡根式先化簡再做同類方根加減（如 √27 − √12 + √8）",
      "辨識 √a + √b ≠ √(a + b) 與 √((−a)²) = a 觀念是非題"
    ],

    traps: [
      "看到 √2 + √3 就反射性相加寫成 √5（加減絕不能把根號內數字相加！）。",
      "把 √2 + √2 錯算成 √4 = 2（正確是 1√2 + 1√2 = 2√2）。",
      "把 3√5 − √5 錯算成 3（以為把 √5 減掉了！其實是 3 − 1 = 2 個 √5 ⇒ 2√5）。"
    ],

    examDrills: [
      {
        isCap: true,
        source: "112 年國中教育會考 第 4 題（正式原題）",
        trapTag: "質因數兩兩配對提出最簡根式",
        question: `化簡 <span class="math-inline">√135</span> 的結果為下列何者？`,
        options: [
          "3√5",
          "27√5",
          "3√15",
          "9√15"
        ],
        answer: 2,
        optionTraps: {
          0: "135 = 3 × 3 × 3 × 5，拉出一對 3 之後，裡面還留著「3 × 5 = 15」，漏掉了一個 3！",
          1: "把 135 ÷ 5 = 27 直接拉出來了，但 27 不是完全平方數，拉出來要開根號（9 開根號變 3）！",
          3: "💥 頭號粗心雷！把 9 直接拉到根號外面忘記開根號了！√9 = 3，所以是 3√15，不是 9√15！"
        },
        correctNote: "112 會考第 4 題穩穩拿下！",
        solution: `將 135 質因數分解：<span class="math-inline">135 = 3 × 3 × 3 × 5 = 3² × 15</span><br>拉出一對 3 到根號外面 ⇒ <strong>3√15</strong>，故選 <strong>(C)</strong>。`
      },
      {
        isCap: false,
        source: "國中八上段考・根號加減同類合併類題",
        trapTag: "先化簡再合併，不同類一定要停手！",
        question: `計算 <span class="math-inline">√27 − √12 + √8</span> 化簡後的結果為何？`,
        options: [
          "√23",
          "3√5",
          "√3 + 2√2",
          "5√3 + 2√2"
        ],
        answer: 2,
        optionTraps: {
          0: "💥 頭號加減大雷！直接算裡面的 27 − 12 + 8 = 23 寫成 √23！根號加減必須先各別化簡成最簡根式！",
          1: "💥 化簡對了 √3 + 2√2，卻手癢把不同家族硬合併成 (1+2)√(3+2) = 3√5！√3 和 √2 不能再合了！",
          3: "中間是「減號」√27 − √12 = 3√3 − 2√3 = 1√3，不是相加成 5√3！"
        },
        correctNote: "先化簡、同類合併、不同類勇敢停手，滿分！",
        solution: `① 各別化成最簡根式：<span class="math-inline">√27 = 3√3</span>、<span class="math-inline">√12 = 2√3</span>、<span class="math-inline">√8 = 2√2</span><br>② 同類合併：<span class="math-inline">3√3 − 2√3 + 2√2 = √3 + 2√2</span>（不同類不可再合併），故選 <strong>(C)</strong>。`
      }
    ]
  };
})();
