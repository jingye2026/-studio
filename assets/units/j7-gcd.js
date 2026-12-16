/* ==========================================================================
   國中七年級｜質因數分解、最大公因數與最小公倍數（j7-gcd）
   清爽視覺版：標準分解式「指數比大小」GCD/LCM 對照板 ＋ 應用題分裝 vs 相遇判別
   ========================================================================== */

(function () {
  const SUP = { 1: "", 2: "²", 3: "³", 4: "⁴", 5: "⁵" };

  function fmtFactorMap(map) {
    const entries = Object.entries(map).filter(([, e]) => e > 0);
    if (!entries.length) return "1";
    return entries.map(([p, e]) => `${p}${SUP[e] !== undefined ? SUP[e] : `^${e}`}`).join(" × ");
  }

  function evalMap(map) {
    return Object.entries(map).reduce((acc, [p, e]) => acc * Math.pow(Number(p), e), 1);
  }

  const STD_PRESETS = [
    {
      title: "範例 1｜72 與 120",
      nameA: "72", mapA: { 2: 3, 3: 2, 5: 0 },
      nameB: "120", mapB: { 2: 3, 3: 1, 5: 1 }
    },
    {
      title: "範例 2｜標準分解式直接考",
      nameA: "A = 2⁴ × 3² × 5", mapA: { 2: 4, 3: 2, 5: 1, 7: 0 },
      nameB: "B = 2² × 3³ × 7", mapB: { 2: 2, 3: 3, 5: 0, 7: 1 }
    },
    {
      title: "範例 3｜三個數（24, 36, 60）",
      nameA: "24 與 36（先看 36=2²×3²）", mapA: { 2: 3, 3: 1, 5: 0 },
      nameB: "60 = 2² × 3 × 5", mapB: { 2: 2, 3: 1, 5: 1 }
    }
  ];

  const APP_CASES = [
    {
      title: "情境 1｜切正方形磁磚（無剩餘）",
      story: "有一張長 72 公分、寬 48 公分的長方形色紙，想全部剪成「一樣大且盡可能大」的正方形（不能有剩餘），請問正方形邊長最大是幾公分？共可剪幾塊？",
      kind: "gcd",
      reason: "把大東西「平分／切割」成較小的相同單位（找能同時整除 72 和 48 的最大數）⇒ 求 <strong>最大公因數 (72, 48)</strong>！",
      calc: `(72, 48) = 24 公分；共可剪 (72÷24) × (48÷24) = 3 × 2 = <strong>6 塊</strong>！`
    },
    {
      title: "情境 2｜兩班公車同時發車再相遇",
      story: "甲公車每 12 分鐘發一班，乙公車每 18 分鐘發一班。早上 8:00 兩車同時發車，請問最快經過幾分鐘後，兩車會再次同時發車？",
      kind: "lcm",
      reason: "小間隔不斷「往後累積倍增」直到同時對齊（找 12 和 18 共同的最小倍數）⇒ 求 <strong>最小公倍數 [12, 18]</strong>！",
      calc: `[12, 18] = <strong>36 分鐘</strong>（早上 8:36 再次同時發車）！`
    },
    {
      title: "情境 3｜拼成最小正方形",
      story: "用長 12 公分、寬 8 公分的長方形積木，同方向緊密拼成一個「最小的正方形」，請問這個正方形邊長最小是幾公分？共需幾塊積木？",
      kind: "lcm",
      reason: "用小長方形「往外拼大」成正方形，邊長要同時是 12 和 8 的倍數 ⇒ 求 <strong>最小公倍數 [12, 8]</strong>！",
      calc: `[12, 8] = 24 公分；共需 (24÷12) × (24÷8) = 2 × 3 = <strong>6 塊</strong>！`
    }
  ];

  window.MATH_UNITS["j7-gcd"] = {
    scenarioHTML: `
      <p style="margin:0;">
        國一上第二次段考，給兩個已經分解好的大數 <span class="math-inline">A = 2⁴ × 3² × 5</span>、<span class="math-inline">B = 2² × 3³ × 7</span>，要你求最大公因數與最小公倍數——千萬別把它們乘開！<br>
        直接比對質因數次方只要一句話：<strong>最大公因數「只取共同、次方選小」</strong>；<strong>最小公倍數「全部都取、次方選大」</strong>！
      </p>
    `,
    labSubtitle: "一鍵切換 GCD 與 LCM 看每個質因數怎麼挑次方，再練應用題判別分裝或相遇",

    mountLab(container) {
      let activeTab = "std";
      let preIdx = 1;
      let mode = "gcd"; // "gcd" | "lcm"
      let appIdx = 0;
      let appPicked = null;

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "std" ? "active" : ""}" data-tab="std">🔬 實驗一：標準分解式「指數比大小」</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "app" ? "active" : ""}" data-tab="app">🧭 實驗二：應用題判別（求 GCD 還是 LCM？）</button>
          </div>
          <div class="lab-stage" id="gcd-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((b) => {
          b.addEventListener("click", () => { activeTab = b.getAttribute("data-tab"); render(); });
        });
        const stage = container.querySelector("#gcd-stage");
        if (activeTab === "std") renderStd(stage);
        else renderApp(stage);
      }

      function renderStd(stage) {
        const p = STD_PRESETS[preIdx];
        const primes = Object.keys(p.mapA);
        const resMap = {};
        primes.forEach((pr) => {
          const ea = p.mapA[pr] || 0;
          const eb = p.mapB[pr] || 0;
          resMap[pr] = mode === "gcd" ? Math.min(ea, eb) : Math.max(ea, eb);
        });

        stage.innerHTML = `
          <div class="lab-controls">
            ${STD_PRESETS.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === preIdx ? "active" : ""}" data-pi="${i}">${item.title}</button>
            `).join("")}
            <div class="control-group">
              <label>目標</label>
              <button type="button" class="btn btn-sm ${mode === "gcd" ? "active" : ""}" data-md="gcd">最大公因數 (A, B)</button>
              <button type="button" class="btn btn-sm ${mode === "lcm" ? "active" : ""}" data-md="lcm">最小公倍數 [A, B]</button>
            </div>
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:16px;">
            <div style="display:grid;grid-template-columns:110px repeat(${primes.length}, 1fr);gap:8px;align-items:center;text-align:center;font-family:var(--font-mono);">
              <div style="font-weight:800;font-family:var(--font-sans);text-align:left;font-size:0.88rem;color:var(--ink-soft);">質因數底數</div>
              ${primes.map((pr) => `<div style="font-weight:900;color:var(--accent);font-size:1.05rem;">質數 ${pr}</div>`).join("")}

              <div style="font-weight:800;font-family:var(--font-sans);text-align:left;font-size:0.86rem;">數 A</div>
              ${primes.map((pr) => {
                const e = p.mapA[pr] || 0;
                return `<div style="padding:7px;border-radius:9px;background:var(--surface-alt);font-weight:800;opacity:${e ? 1 : 0.45};">${e ? `${pr}${SUP[e]}` : "無 (0次)"}</div>`;
              }).join("")}

              <div style="font-weight:800;font-family:var(--font-sans);text-align:left;font-size:0.86rem;">數 B</div>
              ${primes.map((pr) => {
                const e = p.mapB[pr] || 0;
                return `<div style="padding:7px;border-radius:9px;background:var(--surface-alt);font-weight:800;opacity:${e ? 1 : 0.45};">${e ? `${pr}${SUP[e]}` : "無 (0次)"}</div>`;
              }).join("")}

              <div style="font-weight:900;font-family:var(--font-sans);text-align:left;font-size:0.88rem;color:${mode === "gcd" ? "var(--good)" : "var(--bad)"};">
                ${mode === "gcd" ? "GCD 挑選" : "LCM 挑選"}
              </div>
              ${primes.map((pr) => {
                const e = resMap[pr];
                const col = mode === "gcd" ? "var(--good)" : "var(--bad)";
                const bg = mode === "gcd" ? "var(--good-bg)" : "var(--bad-bg)";
                return `<div style="padding:8px;border-radius:9px;border:2px solid ${e ? col : "var(--border-soft)"};background:${e ? bg : "transparent"};font-weight:900;color:${e ? col : "var(--ink-muted)"};">${e ? `${pr}${SUP[e]}` : "不取"}</div>`;
              }).join("")}
            </div>
          </div>

          <div class="lab-feedback ${mode === "gcd" ? "good" : ""}" style="margin-top:12px;">
            <strong>${mode === "gcd" ? "🔑 最大公因數口訣：只挑「兩邊都有」的質因數，次方取「較小」的！" : "🔑 最小公倍數口訣：「只要出現過」的質因數全都要，次方取「較大」的！"}</strong><br>
            結果：<span class="math-inline" style="font-size:1.1rem;">${fmtFactorMap(resMap)}</span>（＝ <strong>${evalMap(resMap)}</strong>）
          </div>
        `;

        stage.querySelectorAll("[data-pi]").forEach((b) => {
          b.addEventListener("click", () => { preIdx = Number(b.getAttribute("data-pi")); renderStd(stage); });
        });
        stage.querySelectorAll("[data-md]").forEach((b) => {
          b.addEventListener("click", () => { mode = b.getAttribute("data-md"); renderStd(stage); });
        });
      }

      function renderApp(stage) {
        const c = APP_CASES[appIdx];
        stage.innerHTML = `
          <div class="lab-controls">
            ${APP_CASES.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === appIdx ? "active" : ""}" data-ai="${i}">${item.title}</button>
            `).join("")}
          </div>
          <div style="background:var(--surface);border:2px solid var(--border);border-radius:12px;padding:15px 18px;font-weight:700;margin-bottom:12px;">
            ${c.story}
          </div>
          <div class="quiz-options">
            <button type="button" class="quiz-opt ${appPicked === "gcd" ? (c.kind === "gcd" ? "correct" : "wrong") : ""}" data-ak="gcd">✂️ 大切小、平分分組 ⇒ 求最大公因數 (GCD)</button>
            <button type="button" class="quiz-opt ${appPicked === "lcm" ? (c.kind === "lcm" ? "correct" : "wrong") : ""}" data-ak="lcm">🧱 小拼大、同時相遇 ⇒ 求最小公倍數 (LCM)</button>
          </div>
          ${appPicked ? `
            <div class="lab-feedback ${appPicked === c.kind ? "good" : "bad"}">
              <strong>${appPicked === c.kind ? "🎉 判斷完全正確！" : "❌ 再想一下方向（是大變小，還是小變大）！"}</strong><br>
              ${c.reason}<br>計算：${c.calc}
            </div>
          ` : ""}
        `;
        stage.querySelectorAll("[data-ai]").forEach((b) => {
          b.addEventListener("click", () => { appIdx = Number(b.getAttribute("data-ai")); appPicked = null; renderApp(stage); });
        });
        stage.querySelectorAll("[data-ak]").forEach((b) => {
          b.addEventListener("click", () => { appPicked = b.getAttribute("data-ak"); renderApp(stage); });
        });
      }

      render();
    },

    principles: [
      `<strong>最大公因數 (a, b)</strong>：用標準分解式看，只找<strong>「共同擁有的質因數」</strong>，且每個質因數取<strong>「較小的次方」</strong>。若沒有共同質因數，則 (a, b) = 1，稱為<strong>互質</strong>。`,
      `<strong>最小公倍數 [a, b]</strong>：用標準分解式看，把<strong>「全部出現過的質因數」</strong>通通收進來，且次方取<strong>「較大的次方」</strong>。`,
      `<strong>三個數做短除法的超級大雷</strong>：算三個數的<strong>最大公因數</strong>時，必須「三個數同時都能整除」才能繼續除；算<strong>最小公倍數</strong>時，只要「其中兩個數能整除」就可以繼續除，除不盡的照抄下來！`,
      `<strong>超好用公式</strong>：對任意兩正整數 a、b，永遠滿足 <span class="math-inline">a × b = (a, b) × [a, b]</span>！`
    ],

    keyTakeawayHTML: `
      <strong>最大公因數 (a, b)：</strong>只取共同、次方取<strong>小</strong>（名字有「大」，次方反而選小！）<br>
      <strong>最小公倍數 [a, b]：</strong>全部都取、次方取<strong>大</strong>（名字有「小」，次方反而選大！）
    `,

    quizzes: [
      {
        type: "mcq",
        question: `已知 <span class="math-inline">A = 2³ × 3 × 5²</span>、<span class="math-inline">B = 2² × 3² × 7</span>，則 A 與 B 的<strong>最大公因數</strong>為何？`,
        options: ["2² × 3", "2³ × 3²", "2² × 3 × 5² × 7", "2³ × 3² × 5² × 7"],
        answer: 0,
        hint: "最大公因數只挑「兩邊都有」的質因數（只有 2 和 3），且次方選較小的！",
        explain: "共同質因數為 2、3，取較小次方得 2² × 3！"
      },
      {
        type: "input",
        question: `有 36 顆蘋果與 48 顆橘子，要平分裝成禮盒（每盒蘋果數相同、橘子數相同，且剛好分完），請問<strong>最多</strong>可以裝成幾盒？`,
        placeholder: "輸入整數",
        answer: ["12"],
        hint: "平分分組找最大公因數：(36, 48) = ？",
        explain: "36 = 2² × 3²，48 = 2⁴ × 3 ⇒ (36, 48) = 2² × 3 = 12 盒！"
      }
    ],

    examFocus: [
      "標準分解式直接求 (A, B) 與 [A, B]，或比較因數／倍數關係",
      "應用題：切最大正方形、長方體堆最小正方體、公車相遇與「剩餘／不足同餘問題」",
      "三個數短除法求最小公倍數（兩兩互質才停止！）"
    ],

    traps: [
      "看到「最大」公因數就反射性挑了「較大」的次方（大錯！要選共同且較小次方！）。",
      "把 1 當成質數（1 不是質數也不是合數！最小的質數是 2！）。",
      "算三個數最小公倍數時，短除法只除到「三數沒有公因數」就停手，忘記「兩數有公因數還要繼續除」！"
    ],

    examDrills: [
      {
        isCap: false,
        source: "國中七上段考・標準分解式必考類題",
        trapTag: "GCD 選小次方 vs LCM 選大次方",
        question: `已知 <span class="math-inline">M = 2⁴ × 3² × 5</span>、<span class="math-inline">N = 2² × 3³ × 7</span>，請問 M 與 N 的<strong>最小公倍數 [M, N]</strong> 為何？`,
        options: [
          "2² × 3²",
          "2⁴ × 3³",
          "2² × 3² × 5 × 7",
          "2⁴ × 3³ × 5 × 7"
        ],
        answer: 3,
        optionTraps: {
          0: "💥 算成「最大公因數」了！2² × 3² 是 (M, N)，題目問的是最小公倍數 [M, N]，要全部質因數都取且選最大次方！",
          1: "💥 漏掉沒共同出現的 5 和 7 了！最小公倍數要當兩個數的倍數，所以 5 和 7 一定要收進來！",
          2: "質因數 5、7 都收進來了很棒，但 2 和 3 的次方選成了較小的 2²、3²，最小公倍數次方要選大的 2⁴、3³！"
        },
        correctNote: "「全取＋選大次方」完全沒被文字騙到！",
        solution: `求最小公倍數 [M, N]：出現過的質因數 2, 3, 5, 7 全部保留，各自取最大次方：<br>2 取 4 次、3 取 3 次、5 取 1 次、7 取 1 次 ⇒ <strong>2⁴ × 3³ × 5 × 7</strong>，故選 <strong>(D)</strong>。`
      },
      {
        isCap: false,
        source: "會考高頻應用類題・三個數短除法最小公倍數",
        trapTag: "三數求 LCM 兩數有公因數要繼續除",
        question: `求三個數 <span class="math-inline">12、18、30</span> 的<strong>最小公倍數 [12, 18, 30]</strong> 為何？`,
        options: [
          "6",
          "90",
          "180",
          "360"
        ],
        answer: 2,
        optionTraps: {
          0: "6 是這三個數的「最大公因數 (12, 18, 30)」，題目問的是最小公倍數喔！",
          1: "90 無法被 12 整除（90 ÷ 12 = 7.5），漏乘了一個 2！",
          3: "💥 經典短除法陷阱！除完 6 後剩下 2, 3, 5 兩兩互質，6 × 2 × 3 × 5 = 180（若前面只除以 2 和 3 時忘記把 2 和 6 繼續除，就會多乘 2 變成 360！）。"
        },
        correctNote: "三個數最小公倍數精準算對 180！",
        solution: `標準分解式法最不易錯：<br>12 = 2² × 3、18 = 2 × 3²、30 = 2 × 3 × 5<br>全取最大次方：<span class="math-inline">[12, 18, 30] = 2² × 3² × 5 = 4 × 9 × 5 = 180</span>，故選 <strong>(C)</strong>。`
      }
    ]
  };
})();
