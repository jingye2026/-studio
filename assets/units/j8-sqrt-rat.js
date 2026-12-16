/* ==========================================================================
   國中八年級｜根號分母有理化（j8-sqrt-rat）
   清爽視覺版：單項分母同乘 √a ＋ 兩項加減分母套平方差共軛項
   ========================================================================== */

(function () {
  const { fracHTML } = window.MathCore;

  const SINGLE_CASES = [
    {
      title: "入門 1｜1 / √2",
      rawHTML: fracHTML("1", "√2"),
      mult: "√2",
      step1HTML: `${fracHTML("1 × √2", "√2 × √2")}`,
      finalHTML: fracHTML("√2", "2"),
      note: "分母是 √2，上下同乘 √2 ⇒ 分母變成 √2 × √2 = 2（整數！）。"
    },
    {
      title: "必會 2｜6 / √3（記得約分！）",
      rawHTML: fracHTML("6", "√3"),
      mult: "√3",
      step1HTML: `${fracHTML("6 × √3", "√3 × √3")} ＝ ${fracHTML("6√3", "3")}`,
      finalHTML: `<strong style="color:var(--good);font-size:1.3rem;">2√3</strong>`,
      note: "有理化完變成 6√3 / 3，記得把外面的整數 6 和 3 約分變成 2√3！"
    },
    {
      title: "進階 3｜10 / (2√5)",
      rawHTML: fracHTML("10", "2√5"),
      mult: "√5（不用乘 2√5，先約掉 2 更省事！）",
      step1HTML: `先約掉 2 得 ${fracHTML("5", "√5")}，再上下同乘 √5 ⇒ ${fracHTML("5√5", "5")}`,
      finalHTML: `<strong style="color:var(--good);font-size:1.3rem;">√5</strong>`,
      note: "小秘訣：分母是 2√5 時，只要上下同乘 √5（不用乘 2），數字更小不易算錯！"
    }
  ];

  const CONJ_CASES = [
    {
      title: "型 1｜1 / (√3 − √2)",
      rawHTML: fracHTML("1", "√3 − √2"),
      conj: "(√3 + √2)",
      step1HTML: `${fracHTML("1 × (√3 + √2)", "(√3 − √2)(√3 + √2)")} ＝ ${fracHTML("√3 + √2", "(√3)² − (√2)²")} ＝ ${fracHTML("√3 + √2", "3 − 2")}`,
      finalHTML: `<strong style="color:var(--good);font-size:1.25rem;">√3 + √2</strong>`,
      note: "分母是「減」就同乘「加」，套平方差 (√3)² − (√2)² = 3 − 2 = 1，超乾淨！"
    },
    {
      title: "型 2｜4 / (√5 − √3)",
      rawHTML: fracHTML("4", "√5 − √3"),
      conj: "(√5 + √3)",
      step1HTML: `${fracHTML("4(√5 + √3)", "(√5)² − (√3)²")} ＝ ${fracHTML("4(√5 + √3)", "5 − 3")} ＝ ${fracHTML("4(√5 + √3)", "2")}`,
      finalHTML: `<strong style="color:var(--good);font-size:1.25rem;">2(√5 + √3) ＝ 2√5 + 2√3</strong>`,
      note: "分子先保持 4(√5 + √3) 不要急著展開，等分母算出 2 後直接約分最快！"
    },
    {
      title: "會考原題 3｜9 / (4 − √7)",
      rawHTML: fracHTML("9", "4 − √7"),
      conj: "(4 + √7)",
      step1HTML: `${fracHTML("9(4 + √7)", "4² − (√7)²")} ＝ ${fracHTML("9(4 + √7)", "16 − 7")} ＝ ${fracHTML("9(4 + √7)", "9")}`,
      finalHTML: `<strong style="color:var(--good);font-size:1.25rem;">4 + √7</strong>`,
      note: "🚨 <strong>113 會考第 11 題！</strong>注意整數 4 也要平方成 <strong>4² = 16</strong>（千萬別算成 4 − 7 = −3！）。"
    }
  ];

  window.MATH_UNITS["j8-sqrt-rat"] = {
    scenarioHTML: `
      <p style="margin:0;">
        數學上規定：最終答案的<strong>分母不能留著根號</strong>（例如 ${fracHTML("6", "√3")} 或 ${fracHTML("9", "4 − √7")} 都還沒寫完！）。<br>
        把分母的根號消滅掉變成整數的動作，就叫<strong>「分母有理化」</strong>——只要分清「單項分母」跟「加減兩項分母」兩招就能全部搞定！
      </p>
    `,
    labSubtitle: "先熟練單項分母同乘 √a，再進階到兩項加減分母套用平方差公式",

    mountLab(container) {
      let activeTab = "single";
      let sIdx = 1;
      let sStep = 0;
      let cIdx = 2;
      let cStep = 0;

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "single" ? "active" : ""}" data-tab="single">✨ 實驗一：單項根號分母（上下同乘 √a）</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "conj" ? "active" : ""}" data-tab="conj">⚡ 實驗二：加減兩項分母（平方差共軛項）</button>
          </div>
          <div class="lab-stage" id="rat-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((b) => {
          b.addEventListener("click", () => { activeTab = b.getAttribute("data-tab"); render(); });
        });
        const stage = container.querySelector("#rat-stage");
        if (activeTab === "single") renderSingle(stage);
        else renderConj(stage);
      }

      function renderSingle(stage) {
        const c = SINGLE_CASES[sIdx];
        stage.innerHTML = `
          <div class="lab-controls">
            ${SINGLE_CASES.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === sIdx ? "active" : ""}" data-si="${i}">${item.title}</button>
            `).join("")}
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:18px;text-align:center;">
            <div style="font-size:1.45rem;font-weight:900;margin-bottom:14px;">原式：${c.rawHTML}</div>
            ${sStep === 0 ? `
              <button type="button" class="btn btn-primary" id="btn-s-next">步驟 1：分子分母同乘 ${c.mult} →</button>
            ` : `
              <div style="padding:12px;border-radius:10px;background:var(--surface-alt);font-size:1.15rem;margin-bottom:12px;">
                ${c.step1HTML}
              </div>
              ${sStep === 1 ? `
                <button type="button" class="btn btn-accent btn-sm" id="btn-s-next">步驟 2：約分化簡得最終結果 →</button>
              ` : `
                <div class="lab-feedback good" style="margin-top:0;">
                  <div style="margin-bottom:6px;">🎉 有理化完成：${c.finalHTML}</div>
                  <div style="font-size:0.9rem;">💡 ${c.note}</div>
                </div>
              `}
            `}
          </div>
        `;
        stage.querySelectorAll("[data-si]").forEach((b) => {
          b.addEventListener("click", () => { sIdx = Number(b.getAttribute("data-si")); sStep = 0; renderSingle(stage); });
        });
        const nxt = stage.querySelector("#btn-s-next");
        if (nxt) nxt.addEventListener("click", () => { sStep++; renderSingle(stage); });
      }

      function renderConj(stage) {
        const c = CONJ_CASES[cIdx];
        stage.innerHTML = `
          <div class="lab-controls">
            ${CONJ_CASES.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === cIdx ? "active" : ""}" data-ci="${i}">${item.title}</button>
            `).join("")}
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:18px;text-align:center;">
            <div style="font-size:1.45rem;font-weight:900;margin-bottom:14px;">原式：${c.rawHTML}</div>
            ${cStep === 0 ? `
              <button type="button" class="btn btn-primary" id="btn-c-next">步驟 1：上下同乘共軛項 ${c.conj}（中間變號！）→</button>
            ` : `
              <div style="padding:12px;border-radius:10px;background:var(--surface-alt);font-size:1.1rem;margin-bottom:12px;">
                ${c.step1HTML}
              </div>
              ${cStep === 1 ? `
                <button type="button" class="btn btn-accent btn-sm" id="btn-c-next">步驟 2：約分化簡得最終答案 →</button>
              ` : `
                <div class="lab-feedback good" style="margin-top:0;">
                  <div style="margin-bottom:6px;">🎉 有理化完成：${c.finalHTML}</div>
                  <div style="font-size:0.9rem;">💡 ${c.note}</div>
                </div>
              `}
            `}
          </div>
        `;
        stage.querySelectorAll("[data-ci]").forEach((b) => {
          b.addEventListener("click", () => { cIdx = Number(b.getAttribute("data-ci")); cStep = 0; renderConj(stage); });
        });
        const nxt = stage.querySelector("#btn-c-next");
        if (nxt) nxt.addEventListener("click", () => { cStep++; renderConj(stage); });
      }

      render();
    },

    principles: [
      `<strong>單項根號分母（如 6 / √3）</strong>：分子分母同乘分母的根號 <strong>√3</strong>，利用 <span class="math-inline">√a × √a = a</span> 讓分母變整數，最後記得把整數約分！`,
      `<strong>加減兩項分母（如 9 / (4 − √7)）</strong>：利用平方差公式 <span class="math-inline">(a − b)(a + b) = a² − b²</span>！分母是「−」就上下同乘「+」、分母是「+」就上下同乘「−」。`,
      `<strong>分子先別急著展開！</strong>分子保持因式相乘的樣子（如 9(4 + √7)），等分母算出整數後常常可以直接整組約分！`,
      `<strong>有理化完做加減要加括號</strong>：例如遇到減號在有理化分數前面，化簡完一定要先加括號再變號！`
    ],

    keyTakeawayHTML: `
      <strong>單項分母同乘 √a；兩項分母同乘「中間反號」套平方差 a² − b²！</strong><br>
      遇到整數加根號（如 4 − √7），整數一定要平方（<strong>4² = 16</strong>）！
    `,

    quizzes: [
      {
        type: "mcq",
        question: `將 ${fracHTML("8", "√2")} 分母有理化並化簡後的結果為何？`,
        options: ["8√2", "4√2", "2√2", "4"],
        answer: 1,
        hint: "上下同乘 √2 得 8√2 / 2，再把 8 和 2 約分！",
        explain: "8√2 / (√2 × √2) = 8√2 / 2 = 4√2！"
      },
      {
        type: "mcq",
        question: `將 ${fracHTML("1", "√6 + √5")} 分母有理化的結果為何？`,
        options: ["√6 + √5", "√6 − √5", "(√6 − √5) / 11", "√6 − √5 / 6"],
        answer: 1,
        hint: "上下同乘 (√6 − √5)，分母變 (√6)² − (√5)² = 6 − 5 = 1！",
        explain: "分母 6 − 5 = 1，分子是 √6 − √5，答案為 √6 − √5！"
      }
    ],

    examFocus: [
      "分母為 a ± √b 或 √a ± √b 的平方差有理化（如 113 會考第 11 題！）",
      "多個有理化分數相加減（特別常考相減去括號變號與連鎖對消題）",
      "利用有理化比較兩個根號分數的大小"
    ],

    traps: [
      "算 (4 − √7)(4 + √7) 時忘記把整數 4 平方，錯算成 4 − 7 = −3（正確是 16 − 7 = 9！）。",
      "分母是 √5 − √3 時，忘記把中間變號、錯同乘 (√5 − √3)（越乘越複雜消不掉根號！）。",
      "減去有理化後的兩項結果（如 − (√3 + 1)）時，忘記加括號導致第二項沒變號。"
    ],

    examDrills: [
      {
        isCap: true,
        source: "113 年國中教育會考 第 11 題（正式原題）",
        trapTag: "平方差分母有理化（別忘記 4² = 16！）",
        question: `將 ${fracHTML("9", "4 − √7")} 化簡為 <span class="math-inline">a + b√7</span> 的形式（其中 a、b 為整數），則 <strong>a + b</strong> 之值為何？`,
        options: [
          "5",
          "3",
          "−9",
          "−15"
        ],
        answer: 0,
        optionTraps: {
          1: "💥 上下要同乘 (4 + √7)，得到 4 + 1√7，所以 a = 4、b = +1（不是 −1），a + b = 5！",
          2: "💥 踩到「整數忘記平方」大雷！分母是 4² − (√7)² = 16 − 7 = +9，不是 4 − 7 = −3！",
          3: "別忘記 4 要平方成 16，(4 − √7)(4 + √7) = 16 − 7 = 9！"
        },
        correctNote: "113 會考第 11 題穩穩拿下！",
        solution: `① 上下同乘 (4 + √7)：${fracHTML("9(4 + √7)", "4² − (√7)²")} ＝ ${fracHTML("9(4 + √7)", "16 − 7")} ＝ ${fracHTML("9(4 + √7)", "9")}<br>② 約分得 <span class="math-inline">4 + √7</span> ⇒ a = 4, b = 1 ⇒ <strong>a + b = 5</strong>，故選 <strong>(A)</strong>。`
      },
      {
        isCap: false,
        source: "國中八上段考・有理化＋減法去括號類題",
        trapTag: "有理化後相減要「加括號變號」",
        question: `計算 ${fracHTML("6", "√3")} − ${fracHTML("2", "√3 − 1")} 化簡後的結果為何？`,
        options: [
          "√3 + 1",
          "√3 − 1",
          "3√3 − 1",
          "2√3 − 1"
        ],
        answer: 1,
        optionTraps: {
          0: "💥 踩到「相減沒加括號變號」大雷！前面是 2√3，後面是 (√3 + 1)，相減要寫 2√3 − (√3 + 1) = 2√3 − √3 − 1 = √3 − 1，不是 + 1！",
          2: "中間是減號（2√3 − √3 = √3），不是加號變 3√3！",
          3: "漏減了後面的 √3！2√3 − √3 − 1 = √3 − 1！"
        },
        correctNote: "單項有理化＋共軛有理化＋減法加括號變號，三關全過！",
        solution: `① ${fracHTML("6", "√3")} = ${fracHTML("6√3", "3")} = 2√3<br>② ${fracHTML("2", "√3 − 1")} = ${fracHTML("2(√3 + 1)", "3 − 1")} = √3 + 1<br>③ 相減（加括號！）：<span class="math-inline">2√3 − (√3 + 1) = 2√3 − √3 − 1 = √3 − 1</span>，故選 <strong>(B)</strong>。`
      }
    ]
  };
})();
