/* ==========================================================================
   國中八年級｜一元二次方程式：配方法與公式解（j8-quad）
   清爽視覺版：配方法「補一半的平方」互動步進板 ＋ 判別式與公式解即時防雷器
   ========================================================================== */

(function () {
  const { fracHTML } = window.MathCore;

  const COMPLETE_PRESETS = [
    {
      title: "題型 1｜x² + 6x − 7 = 0",
      raw: "x² + 6x − 7 = 0",
      step1: `常數移到右邊（<span style="color:var(--bad);font-weight:900;">−7 變 ＋7</span>）：<span class="math-inline">x² + 6x = 7</span>`,
      halfNum: "6 ÷ 2 = 3",
      addSq: 9,
      step2: `兩邊同加「中間係數一半的平方」（3² = <strong style="color:var(--accent);">9</strong>）：<br><span class="math-inline">x² + 6x <strong style="color:var(--accent);">+ 9</strong> = 7 <strong style="color:var(--bad);">+ 9</strong></span> ⇒ <span class="math-inline">(x + 3)² = 16</span>`,
      step3: `兩邊開根號（<strong style="color:var(--bad);">千萬不能漏掉 ±！</strong>）：<span class="math-inline">x + 3 = <strong style="color:var(--bad);">±</strong>4</span>`,
      step4: `移項得兩根：<span class="math-inline">x = −3 + 4 = <strong>1</strong></span> 或 <span class="math-inline">x = −3 − 4 = <strong>−7</strong></span>`
    },
    {
      title: "題型 2｜x² − 8x + 12 = 0",
      raw: "x² − 8x + 12 = 0",
      step1: `常數移到右邊（<span style="color:var(--bad);font-weight:900;">＋12 變 −12</span>）：<span class="math-inline">x² − 8x = −12</span>`,
      halfNum: "−8 ÷ 2 = −4",
      addSq: 16,
      step2: `兩邊同加 (−4)² = <strong style="color:var(--accent);">16</strong>：<br><span class="math-inline">x² − 8x <strong style="color:var(--accent);">+ 16</strong> = −12 <strong style="color:var(--bad);">+ 16</strong></span> ⇒ <span class="math-inline">(x − 4)² = 4</span>`,
      step3: `兩邊開根號（<strong style="color:var(--bad);">必寫 ±！</strong>）：<span class="math-inline">x − 4 = <strong style="color:var(--bad);">±</strong>2</span>`,
      step4: `移項得兩根：<span class="math-inline">x = 4 + 2 = <strong>6</strong></span> 或 <span class="math-inline">x = 4 − 2 = <strong>2</strong></span>`
    },
    {
      title: "題型 3｜帶根號解 x² + 4x − 1 = 0",
      raw: "x² + 4x − 1 = 0",
      step1: `十字交乘拆不出來，立刻用配方法！常數移右：<span class="math-inline">x² + 4x = 1</span>`,
      halfNum: "4 ÷ 2 = 2",
      addSq: 4,
      step2: `兩邊同加 2² = <strong style="color:var(--accent);">4</strong>：<br><span class="math-inline">x² + 4x <strong style="color:var(--accent);">+ 4</strong> = 1 <strong style="color:var(--bad);">+ 4</strong></span> ⇒ <span class="math-inline">(x + 2)² = 5</span>`,
      step3: `兩邊開根號：<span class="math-inline">x + 2 = <strong style="color:var(--bad);">±</strong>√5</span>`,
      step4: `移項得兩根：<span class="math-inline"><strong style="color:var(--good);">x = −2 ± √5</strong></span>（兩個相異無理根！）`
    }
  ];

  function fmtQuadEq(a, b, c) {
    const t2 = a === 1 ? "x²" : `${a}x²`;
    const t1 = b === 0 ? "" : (b > 0 ? ` + ${b === 1 ? "" : b}x` : ` − ${Math.abs(b) === 1 ? "" : Math.abs(b)}x`);
    const t0 = c === 0 ? "" : (c > 0 ? ` + ${c}` : ` − ${Math.abs(c)}`);
    return `${t2}${t1}${t0} = 0`;
  }

  window.MATH_UNITS["j8-quad"] = {
    scenarioHTML: `
      <p style="margin:0;">
        遇到一元二次方程式，十字交乘拆得出來最省時；但如果遇到像 <span class="math-inline">x² + 4x − 1 = 0</span> 拆不出來，就要靠兩大萬用武器：<strong>配方法</strong>與<strong>公式解</strong>。<br>
        這兩招 90% 的失分都集中在三個地方：<strong>① 右邊忘記一起加 (b/2)²</strong>、<strong>② 開根號漏掉 ±</strong>、<strong>③ 判別式 b² − 4ac 代負數算錯號</strong>！
      </p>
    `,
    labSubtitle: "一步步操作配方法「補一半的平方」，再玩判別式與公式解即時防雷器",

    mountLab(container) {
      let activeTab = "complete";
      // Tab 1
      let cpIdx = 0;
      let cpStep = 1;
      // Tab 2
      let a = 1, b = -5, c = 6;

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "complete" ? "active" : ""}" data-tab="complete">🧩 實驗一：配方法「補一半的平方」</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "formula" ? "active" : ""}" data-tab="formula">🎯 實驗二：判別式 D 與公式解代入板</button>
          </div>
          <div class="lab-stage" id="quad-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((btn) => {
          btn.addEventListener("click", () => { activeTab = btn.getAttribute("data-tab"); render(); });
        });
        const stage = container.querySelector("#quad-stage");
        if (activeTab === "complete") renderComplete(stage);
        else renderFormula(stage);
      }

      function renderComplete(stage) {
        const p = COMPLETE_PRESETS[cpIdx];
        const rows = [
          { title: "步驟 1｜常數移到等號右邊", html: p.step1 },
          { title: `步驟 2｜左右同加「一半的平方」(${p.halfNum} → +${p.addSq})`, html: p.step2 },
          { title: "步驟 3｜兩邊開根號（必加 ±！）", html: p.step3 },
          { title: "步驟 4｜移項求出兩個根", html: p.step4 }
        ];

        stage.innerHTML = `
          <div class="lab-controls">
            ${COMPLETE_PRESETS.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === cpIdx ? "active" : ""}" data-cpi="${i}">${item.title}</button>
            `).join("")}
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:14px 18px;margin-bottom:12px;font-family:var(--font-mono);font-size:1.3rem;font-weight:900;">
            原式：${p.raw}
          </div>

          <div style="display:grid;gap:9px;">
            ${rows.slice(0, cpStep).map((r, i) => `
              <div style="background:var(--surface);border:1.8px solid ${i === cpStep - 1 ? "var(--accent)" : "var(--border-soft)"};border-radius:11px;padding:11px 14px;">
                <div style="font-size:0.84rem;font-weight:800;color:var(--accent);margin-bottom:4px;">${r.title}</div>
                <div>${r.html}</div>
              </div>
            `).join("")}
          </div>

          <div style="margin-top:12px;">
            ${cpStep < 4
              ? `<button type="button" class="btn btn-primary btn-sm" id="btn-cp-next">顯示下一步（${cpStep + 1} / 4）→</button>`
              : `<button type="button" class="btn btn-soft btn-sm" id="btn-cp-reset">重新走一次步驟</button>`
            }
          </div>
        `;

        stage.querySelectorAll("[data-cpi]").forEach((btn) => {
          btn.addEventListener("click", () => { cpIdx = Number(btn.getAttribute("data-cpi")); cpStep = 1; renderComplete(stage); });
        });
        const nxt = stage.querySelector("#btn-cp-next");
        if (nxt) nxt.addEventListener("click", () => { cpStep++; renderComplete(stage); });
        const rst = stage.querySelector("#btn-cp-reset");
        if (rst) rst.addEventListener("click", () => { cpStep = 1; renderComplete(stage); });
      }

      function renderFormula(stage) {
        const b2 = b * b;
        const fourAC = 4 * a * c;
        const D = b2 - fourAC;
        const negB = -b;
        const twoA = 2 * a;

        let rootHTML = "";
        let statusClass = "good";
        if (D > 0) {
          const sq = Math.sqrt(D);
          const isIntSq = Number.isInteger(sq);
          const r1 = (negB + sq) / twoA;
          const r2 = (negB - sq) / twoA;
          const exactStr = isIntSq
            ? `x = ${Number.isInteger(r1) ? r1 : r1.toFixed(2)} 或 ${Number.isInteger(r2) ? r2 : r2.toFixed(2)}`
            : `x = ${fracHTML(`${negB} ± √${D}`, twoA)}（約 ${r1.toFixed(2)} 或 ${r2.toFixed(2)}）`;
          rootHTML = `<strong>D = ${D} > 0 ⇒ 有兩個相異實數解！</strong><div style="margin-top:6px;font-family:var(--font-mono);font-size:1.15rem;">${exactStr}</div>`;
        } else if (D === 0) {
          statusClass = "warn";
          const r = negB / twoA;
          rootHTML = `<strong>D = 0 ⇒ 重根（兩相等實根）！</strong><div style="margin-top:6px;font-family:var(--font-mono);font-size:1.15rem;">x = ${fracHTML(negB, twoA)} = ${Number.isInteger(r) ? r : r.toFixed(2)}（重根）</div>`;
        } else {
          statusClass = "bad";
          rootHTML = `<strong>D = ${D} < 0 ⇒ 根號裡面是負數，無實數解！</strong>`;
        }

        stage.innerHTML = `
          <div class="lab-controls">
            <button type="button" class="btn btn-sm btn-soft" data-qpre="1,-5,6">範例：兩相異根 (D&gt;0)</button>
            <button type="button" class="btn btn-sm btn-soft" data-qpre="1,-6,9">範例：重根 (D=0)</button>
            <button type="button" class="btn btn-sm btn-soft" data-qpre="1,2,5">範例：無解 (D&lt;0)</button>
            <button type="button" class="btn btn-sm btn-soft" data-qpre="2,-3,-2">範例：b、c 皆負防雷</button>
          </div>

          <div class="lab-controls">
            <div class="control-group"><label>a：<strong>${a}</strong></label><input id="q-a" type="range" min="1" max="4" value="${a}"></div>
            <div class="control-group"><label>b：<strong>${b}</strong></label><input id="q-b" type="range" min="-8" max="8" value="${b}"></div>
            <div class="control-group"><label>c：<strong>${c}</strong></label><input id="q-c" type="range" min="-8" max="8" value="${c}"></div>
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:16px;text-align:center;">
            <div style="font-family:var(--font-mono);font-size:1.35rem;font-weight:900;margin-bottom:10px;">${fmtQuadEq(a, b, c)}</div>
            <div style="font-size:0.95rem;margin-bottom:8px;">
              <strong>判別式 D = b² − 4ac</strong>（負數一定要加括號！）<br>
              <span class="math-inline">D = (${b})² − 4(${a})(${c}) = ${b2} ${fourAC < 0 ? `<span style="color:var(--bad);">+ ${Math.abs(fourAC)}</span>` : `− ${fourAC}`} = <strong>${D}</strong></span>
            </div>
            <div style="font-size:1rem;">
              代入公式解：x = ${fracHTML(`−(${b}) ± √(${D})`, `2(${a})`)} ＝ ${fracHTML(`${negB} ± √(${D})`, twoA)}
            </div>
          </div>

          <div class="lab-feedback ${statusClass}">${rootHTML}</div>
        `;

        stage.querySelectorAll("[data-qpre]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const [na, nb, nc] = btn.getAttribute("data-qpre").split(",").map(Number);
            a = na; b = nb; c = nc;
            renderFormula(stage);
          });
        });
        stage.querySelector("#q-a").addEventListener("input", (e) => { a = Number(e.target.value); renderFormula(stage); });
        stage.querySelector("#q-b").addEventListener("input", (e) => { b = Number(e.target.value); renderFormula(stage); });
        stage.querySelector("#q-c").addEventListener("input", (e) => { c = Number(e.target.value); renderFormula(stage); });
      }

      render();
    },

    principles: [
      `<strong>配方法四步曲（x² 係數不是 1 時，要先全式同除以 a！）</strong>：① 常數移到右邊 → ② 左右兩邊同加「x 係數一半的平方」→ ③ 兩邊開根號（<strong>必寫 ±</strong>）→ ④ 移項解出兩根。`,
      `<strong>一元二次方程式公式解</strong>：<span class="math-inline">x = [ −b ± √(b² − 4ac) ] / 2a</span>（必先整理成標準式 ax² + bx + c = 0 才找 a、b、c！）。`,
      `<strong>判別式 D = b² − 4ac 直接預言解的個數</strong>：<strong>D > 0</strong>（兩相異實根）、<strong>D = 0</strong>（重根／兩相等實根）、<strong>D < 0</strong>（無實數解）。`
    ],

    keyTakeawayHTML: `
      <strong>配方法：</strong>右邊也要一起加 (b/2)²，開根號絕不漏 <strong>±</strong>！<br>
      <strong>公式解：</strong>先整理成「＝ 0」，代入負的 b、c 一律先<strong>加括號</strong>防算錯號！
    `,

    quizzes: [
      {
        type: "mcq",
        question: `用配方法解 <span class="math-inline">x² − 10x + 1 = 0</span> 時，移項後兩邊應同時加上哪一個數，才能讓左邊配成完全平方式？`,
        options: ["5", "10", "25", "100"],
        answer: 2,
        hint: "加上「x 係數一半的平方」：(−10 ÷ 2)² = (−5)² = ？",
        explain: "(−10 ÷ 2)² = (−5)² = 25，左邊就會變成 (x − 5)²！"
      },
      {
        type: "mcq",
        question: `不用解出來，請用判別式判斷 <span class="math-inline">x² + 3x + 5 = 0</span> 有幾個實數解？`,
        options: ["兩個相異實數解", "重根（1 個解）", "無實數解", "無限多組解"],
        answer: 2,
        hint: "算判別式 D = b² − 4ac = 3² − 4(1)(5) = 9 − 20！",
        explain: "D = 9 − 20 = −11 < 0，所以無實數解！"
      }
    ],

    examFocus: [
      "利用配方法將方程式改寫成 (x + m)² = n 形式並求 m + n",
      "由「重根（D = 0）」、「有解（D ≥ 0）」反推未知常數 k 的值或範圍",
      "公式解化簡（分母 2a 與分子記得「每一項同時約分」！）"
    ],

    traps: [
      "配方法左邊加了 (b/2)²，等號右邊卻忘記一起加！",
      "開根號時忘記寫「±」，漏掉負的那一個根。",
      "題目沒整理成「＝ 0」就直接抓 c 代入公式解（例如 x² + 5x = 6 的 c 是 −6，不是 +6！）。"
    ],

    examDrills: [
      {
        isCap: false,
        source: "國中八上段考・配方法必考類題",
        trapTag: "開根號漏 ± ／ 右邊忘記同加 9",
        question: `以配方法解一元二次方程式 <span class="math-inline">x² − 6x − 7 = 0</span>，則 <strong>x</strong> 之值為何？`,
        options: [
          "x = 7",
          "x = 7 或 −1",
          "x = −7 或 1",
          "x = 3 ± √7"
        ],
        answer: 1,
        optionTraps: {
          0: "💥 踩到「開根號漏寫 ±」大雷！(x − 3)² = 16 開根號是 x − 3 = ±4，除了 3 + 4 = 7，還有 3 − 4 = −1 喔！",
          2: "💥 移項沒變號！x − 3 = ±4，把 −3 移到右邊要變 +3，所以是 3 ± 4（得 7 或 −1），不是 −3 ± 4！",
          3: "💥 踩到「右邊忘記同加 9」的經典大雷！左邊加了 3² = 9 配成 (x − 3)²，右邊 7 也要加 9 變成 16（不是留著 7）！"
        },
        correctNote: "配方法三顆雷（同加 9、開根號 ±、移項變號）全部安全通過！",
        solution: `① 常數移右：<span class="math-inline">x² − 6x = 7</span><br>② 兩邊同加 (−6÷2)² = 9：<span class="math-inline">x² − 6x + 9 = 7 + 9</span> ⇒ <span class="math-inline">(x − 3)² = 16</span><br>③ 兩邊開根號：<span class="math-inline">x − 3 = ±4</span> ⇒ <strong>x = 7 或 −1</strong>，故選 <strong>(B)</strong>。`
      },
      {
        isCap: false,
        source: "會考高頻題型・判別式重根類題",
        trapTag: "判別式代入負 b：(−4)² = +16",
        question: `若一元二次方程式 <span class="math-inline">x² − 4x + k = 0</span> 有<strong>重根</strong>，則常數 <strong>k</strong> 之值為何？`,
        options: [
          "−4",
          "2",
          "4",
          "16"
        ],
        answer: 2,
        optionTraps: {
          0: "💥 踩到前面學過的乘方陷阱！b = −4，所以 b² = (−4)² = +16（不是 −16！），16 − 4k = 0 ⇒ k = +4！",
          1: "中間係數一半是 −2，但常數項要補的是「一半的平方」(−2)² = 4，不是 2！",
          3: "算式 16 − 4k = 0 忘記把 16 除以 4 了！4k = 16 ⇒ k = 4！"
        },
        correctNote: "判別式 D = 0 與 (−4)² = +16 雙重觀念超穩！",
        solution: `方程式有重根 ⇒ 判別式 <span class="math-inline">D = b² − 4ac = 0</span><br>代入 a = 1, b = −4, c = k：<br><span class="math-inline">(−4)² − 4(1)(k) = 0</span> ⇒ <span class="math-inline">16 − 4k = 0</span> ⇒ <strong>k = 4</strong>，故選 <strong>(C)</strong>。`
      }
    ]
  };
})();
