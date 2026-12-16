/* ==========================================================================
   國中七年級｜比、比例式、連比與正反比（j7-ratio）
   清爽視覺版：連比「共同項對齊配最小公倍數」互動板 ＋ 內項積＝外項積＆正反比實驗
   ========================================================================== */

(function () {
  const CHAIN_PRESETS = [
    {
      title: "基本連比｜a:b = 2:3，b:c = 4:5",
      a1: 2, b1: 3, b2: 4, c2: 5,
      lcm: 12, k1: 4, k2: 3,
      ans: "8 : 12 : 15",
      tip: "橋樑是共同項 b（3 和 4 的最小公倍數 = 12）：第一組同乘 4，第二組同乘 3！"
    },
    {
      title: "已成倍數｜a:b = 3:2，b:c = 6:5",
      a1: 3, b1: 2, b2: 6, c2: 5,
      lcm: 6, k1: 3, k2: 1,
      ans: "9 : 6 : 5",
      tip: "b 是 2 和 6，最小公倍數直接是 6！只要把第一組同乘 3，第二組維持不動就行！"
    },
    {
      title: "反轉位置｜a:b = 5:6，a:c = 2:3",
      commonIsA: true,
      a1: 5, b1: 6, a2: 2, c2: 3,
      lcm: 10, k1: 2, k2: 5,
      ans: "10 : 12 : 15",
      tip: "⚠️ 這次的共同項是「a」（5 和 2 的最小公倍數 = 10）！第一組同乘 2、第二組同乘 5！"
    }
  ];

  window.MATH_UNITS["j7-ratio"] = {
    scenarioHTML: `
      <p style="margin:0;">
        比與比例式一路從國一考到國三相似形與理化濃度！最核心的三招計算：<br>
        ① 比例式解 x：<strong>內項乘積 ＝ 外項乘積</strong>；<br>
        ② 求連比 <span class="math-inline">a : b : c</span>：抓出<strong>共同出現的橋樑項</strong>，配成最小公倍數就能合體；<br>
        ③ 分清<strong>正比（商固定 y/x = k）</strong>與<strong>反比（積固定 x × y = k）</strong>！
      </p>
    `,
    labSubtitle: "一鍵對齊連比共同項、操作正反比數值表直覺看懂 y=kx 與 xy=k 的差別",

    mountLab(container) {
      let activeTab = "chain";
      let chIdx = 0;
      let aligned = false;

      // Tab 2（正反比）
      let prMode = "direct"; // "direct" | "inverse"
      let xVal = 2;

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "chain" ? "active" : ""}" data-tab="chain">🔗 實驗一：連比「共同項對齊」合體板</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "prop" ? "active" : ""}" data-tab="prop">⚖️ 實驗二：正比 (y=kx) vs 反比 (xy=k)</button>
          </div>
          <div class="lab-stage" id="rat-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((b) => {
          b.addEventListener("click", () => { activeTab = b.getAttribute("data-tab"); render(); });
        });
        const stage = container.querySelector("#rat-stage");
        if (activeTab === "chain") renderChain(stage);
        else renderProp(stage);
      }

      function renderChain(stage) {
        const p = CHAIN_PRESETS[chIdx];
        const r1a = p.a1 * (aligned ? p.k1 : 1);
        const r1b = p.b1 * (aligned ? p.k1 : 1);
        const r2a = p.commonIsA ? p.a2 * (aligned ? p.k2 : 1) : null;
        const r2b = !p.commonIsA ? p.b2 * (aligned ? p.k2 : 1) : null;
        const r2c = p.c2 * (aligned ? p.k2 : 1);

        stage.innerHTML = `
          <div class="lab-controls">
            ${CHAIN_PRESETS.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === chIdx ? "active" : ""}" data-chi="${i}">${item.title}</button>
            `).join("")}
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:16px;">
            <div style="display:grid;grid-template-columns:86px 1fr 1fr 1fr;gap:8px;text-align:center;align-items:center;font-family:var(--font-mono);">
              <div></div>
              <div style="font-weight:900;color:${p.commonIsA ? "var(--bad)" : "var(--ink-soft)"};">a ${p.commonIsA ? "(共同橋樑!)" : ""}</div>
              <div style="font-weight:900;color:${!p.commonIsA ? "var(--bad)" : "var(--ink-soft)"};">b ${!p.commonIsA ? "(共同橋樑!)" : ""}</div>
              <div style="font-weight:900;color:var(--ink-soft);">c</div>

              <div style="font-size:0.84rem;font-family:var(--font-sans);font-weight:800;">第一組 ${aligned ? `<span style="color:var(--accent);">(×${p.k1})</span>` : ""}</div>
              <div style="padding:8px;border-radius:9px;background:${p.commonIsA ? "var(--bad-bg)" : "var(--surface-alt)"};border:1.8px solid ${p.commonIsA ? "var(--bad)" : "var(--border-soft)"};font-size:1.2rem;font-weight:900;">${r1a}</div>
              <div style="padding:8px;border-radius:9px;background:${!p.commonIsA ? "var(--bad-bg)" : "var(--surface-alt)"};border:1.8px solid ${!p.commonIsA ? "var(--bad)" : "var(--border-soft)"};font-size:1.2rem;font-weight:900;">${r1b}</div>
              <div style="color:var(--ink-muted);">—</div>

              <div style="font-size:0.84rem;font-family:var(--font-sans);font-weight:800;">第二組 ${aligned ? `<span style="color:var(--accent);">(×${p.k2})</span>` : ""}</div>
              <div style="padding:8px;border-radius:9px;background:${p.commonIsA ? "var(--bad-bg)" : "transparent"};border:${p.commonIsA ? "1.8px solid var(--bad)" : "none"};font-size:1.2rem;font-weight:900;color:${p.commonIsA ? "var(--ink)" : "var(--ink-muted)"};">${p.commonIsA ? r2a : "—"}</div>
              <div style="padding:8px;border-radius:9px;background:${!p.commonIsA ? "var(--bad-bg)" : "transparent"};border:${!p.commonIsA ? "1.8px solid var(--bad)" : "none"};font-size:1.2rem;font-weight:900;color:${!p.commonIsA ? "var(--ink)" : "var(--ink-muted)"};">${!p.commonIsA ? r2b : "—"}</div>
              <div style="padding:8px;border-radius:9px;background:var(--surface-alt);border:1.8px solid var(--border-soft);font-size:1.2rem;font-weight:900;">${r2c}</div>
            </div>

            <div style="text-align:center;margin-top:14px;">
              ${!aligned
                ? `<button type="button" class="btn btn-primary" id="btn-align">⚡ 把紅色共同項配成最小公倍數 ${p.lcm} 合體！</button>`
                : `<div class="lab-feedback good" style="margin-top:0;">
                    🎉 <strong>共同項已經對齊成 ${p.lcm}，直接合體！</strong><br>
                    <span class="math-inline" style="font-size:1.2rem;color:var(--good);">a : b : c ＝ ${p.ans}</span><br>
                    <small>${p.tip}</small>
                  </div>`
              }
            </div>
          </div>
        `;

        stage.querySelectorAll("[data-chi]").forEach((b) => {
          b.addEventListener("click", () => { chIdx = Number(b.getAttribute("data-chi")); aligned = false; renderChain(stage); });
        });
        const al = stage.querySelector("#btn-align");
        if (al) al.addEventListener("click", () => { aligned = true; renderChain(stage); });
      }

      function renderProp(stage) {
        const isDir = prMode === "direct";
        // 正比 y = 3x（商固定 3）；反比 xy = 24（積固定 24）
        const xs = [1, 2, 3, 4, 6, 8];
        const yVal = isDir ? 3 * xVal : 24 / xVal;

        stage.innerHTML = `
          <div class="lab-controls">
            <div class="control-group">
              <label>關係切換</label>
              <button type="button" class="btn btn-sm ${isDir ? "active" : ""}" data-pm="direct">📈 正比：y = 3x（y ÷ x 永遠等於 3）</button>
              <button type="button" class="btn btn-sm ${!isDir ? "active" : ""}" data-pm="inverse">📉 反比：x × y = 24（乘積永遠等於 24）</button>
            </div>
            <div class="control-group">
              <label>挑選 x：</label>
              ${xs.map((v) => `<button type="button" class="btn btn-sm ${v === xVal ? "active" : ""}" data-xv="${v}">${v}</button>`).join("")}
            </div>
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:16px;text-align:center;">
            <div style="font-family:var(--font-mono);font-size:1.35rem;font-weight:900;margin-bottom:10px;">
              當 <span style="color:var(--accent);">x = ${xVal}</span> 時，<span style="color:var(--good);">y = ${yVal}</span>
              <span style="margin-left:10px;padding:3px 10px;border-radius:8px;background:var(--hl-yellow);font-size:1rem;">
                ${isDir ? `y ÷ x = ${yVal} ÷ ${xVal} = 3（定值）` : `x × y = ${xVal} × ${yVal} = 24（定值）`}
              </span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(6, 1fr);gap:6px;font-family:var(--font-mono);font-size:0.88rem;">
              ${xs.map((v) => {
                const yy = isDir ? 3 * v : 24 / v;
                const active = v === xVal;
                return `
                  <div style="padding:8px 4px;border-radius:9px;border:1.8px solid ${active ? "var(--accent)" : "var(--border-soft)"};background:${active ? "var(--accent-soft)" : "var(--surface-alt)"};">
                    <div>x = <strong>${v}</strong></div>
                    <div style="color:var(--good);font-weight:900;">y = ${yy}</div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>

          <div class="lab-feedback warn">
            <strong>⚠️ 國中頭號觀念陷阱：</strong>「x 變大、y 跟著變大」<strong>不一定</strong>是正比！（例如 y = x + 5，x 變大 y 也變大，但 y ÷ x 不是定值，所以<strong>不是正比</strong>！必須嚴格符合 <strong>y = kx</strong> 才是正比，<strong>xy = k</strong> 才是反比！）
          </div>
        `;

        stage.querySelectorAll("[data-pm]").forEach((b) => {
          b.addEventListener("click", () => { prMode = b.getAttribute("data-pm"); renderProp(stage); });
        });
        stage.querySelectorAll("[data-xv]").forEach((b) => {
          b.addEventListener("click", () => { xVal = Number(b.getAttribute("data-xv")); renderProp(stage); });
        });
      }

      render();
    },

    principles: [
      `<strong>比例式必殺技：內項乘積 ＝ 外項乘積</strong>：若 <span class="math-inline">a : b = c : d</span>，則 <span class="math-inline">a × d = b × c</span>；另外由 <span class="math-inline">x : y = 3 : 5</span> 可直接設參數 <strong>x = 3r、y = 5r</strong>（r ≠ 0）代入任何算式！`,
      `<strong>連比合體口訣</strong>：先圈出兩組都出現的「共同項」，各自乘倍數把共同項配成最小公倍數，三者就能直接合寫成 <span class="math-inline">a : b : c</span>。`,
      `<strong>等式改寫成連比（段考最愛考！）</strong>：例如 <span class="math-inline">2x = 3y = 4z</span>，把三個係數 2, 3, 4 取最小公倍數 12，同除以 12 就秒出 <strong>x : y : z = 6 : 4 : 3</strong>（倒數比）！`,
      `<strong>正比 vs 反比判定</strong>：正比 ⇔ <span class="math-inline">y = kx</span>（過原點直線，k ≠ 0）；反比 ⇔ <span class="math-inline">xy = k</span>（兩數乘積固定，k ≠ 0）。`
    ],

    keyTakeawayHTML: `
      <strong>內項積＝外項積</strong>；遇到 <span class="math-inline">a : b = 3 : 5</span> 就設 <strong>a = 3r、b = 5r</strong>；<br>
      遇到 <span class="math-inline">2x = 3y = 4z</span> 記得是<strong>倒數比</strong>（最小公倍數 ÷ 係數 = 6 : 4 : 3，不是 2 : 3 : 4！）。
    `,

    quizzes: [
      {
        type: "input",
        question: `解比例式：<span class="math-inline">(x + 2) : 5 = 6 : 3</span>，請問 <strong>x</strong> 等於多少？`,
        placeholder: "輸入整數",
        answer: ["8"],
        hint: "內項積＝外項積：3(x + 2) = 5 × 6 = 30 ⇒ x + 2 = 10！",
        explain: "3(x + 2) = 30 ⇒ x + 2 = 10 ⇒ x = 8！"
      },
      {
        type: "mcq",
        question: `若 <span class="math-inline">2x = 3y = 5z</span>（x, y, z 皆不為 0），則 <span class="math-inline">x : y : z</span> 為何？`,
        options: ["2 : 3 : 5", "5 : 3 : 2", "15 : 10 : 6", "6 : 10 : 15"],
        answer: 2,
        hint: "2, 3, 5 的最小公倍數是 30，設 2x = 3y = 5z = 30，分別求出 x, y, z！",
        wrongExplain: "千萬不能直接抄係數 2 : 3 : 5！係數越大的未知數反而越小，30÷2 = 15、30÷3 = 10、30÷5 = 6！",
        explain: "令 2x = 3y = 5z = 30 ⇒ x = 15, y = 10, z = 6 ⇒ 15 : 10 : 6！"
      }
    ],

    examFocus: [
      "設參數 r（x = 3r, y = 5r）代入求 (2x + y) : (x + 3y) 或求 x, y 實際值",
      "連比合併與「2x = 3y = 4z 轉連比」倒數比計算",
      "正反比判斷（辨識 y = x + 3 既非正比也非反比）與反比計算（如齒輪齒數×轉速＝定值）"
    ],

    traps: [
      "把 2x = 3y 錯寫成 x : y = 2 : 3（正確是 x : y = 3 : 2，交叉互換才對！）。",
      "以為「x 增加、y 增加」就一定是正比（漏檢查 y = kx 必須不能有常數項 + b！）。",
      "連比同乘倍數時，只乘了共同項卻忘記把旁邊另一個數一起乘！"
    ],

    examDrills: [
      {
        isCap: false,
        source: "國中七下段考・參數設 r 必考類題",
        trapTag: "2x = 3y 交叉成反比（x:y = 3:2）",
        question: `已知 <span class="math-inline">3x = 4y</span> 且 <span class="math-inline">x + y = 21</span>，請問 <strong>x − y</strong> 之值為何？`,
        options: [
          "−3",
          "3",
          "7",
          "9"
        ],
        answer: 1,
        optionTraps: {
          0: "💥 踩到「3x = 4y 錯寫成 x : y = 3 : 4」的頭號大雷！這樣會算出 x = 9、y = 12 ⇒ x − y = −3！但 3x = 4y 代表 x : y = 4 : 3（x 比較大）！",
          2: "忘記把 21 除以總份數 (4 + 3 = 7) 乘上份數差了！r = 21 ÷ 7 = 3，x − y = 4r − 3r = r = 3！",
          3: "x = 12、y = 9，兩數相減 12 − 9 = 3，不是 9 喔！"
        },
        correctNote: "一眼看出 x : y = 4 : 3 並設參數 r 秒解！",
        solution: `由 <span class="math-inline">3x = 4y</span> 得 <span class="math-inline">x : y = 4 : 3</span>，設 x = 4r、y = 3r：<br>代入 <span class="math-inline">4r + 3r = 21</span> ⇒ <span class="math-inline">7r = 21</span> ⇒ r = 3<br>所求 <span class="math-inline">x − y = 4r − 3r = r = 3</span>，故選 <strong>(B)</strong>。`
      },
      {
        isCap: false,
        source: "會考常見概念類題・正反比精準判斷",
        trapTag: "區分「增減趨勢」與「嚴格正反比定義」",
        question: `下列敘述中，哪一組 x 與 y 的關係是<strong>正比</strong>？`,
        options: [
          "面積固定為 24 的長方形，長為 x、寬為 y",
          "周長固定為 20 的長方形，長為 x、寬為 y",
          "一本筆記本 35 元，買 x 本共花 y 元",
          "小華比妹妹大 4 歲，妹妹 x 歲時小華 y 歲"
        ],
        answer: 2,
        optionTraps: {
          0: "長 × 寬 = 24 ⇒ xy = 24，乘積固定是「反比」，不是正比！",
          1: "x + y = 10 ⇒ y = 10 − x，兩數和固定，既非正比也非反比！",
          3: "💥 超級大陷阱！y = x + 4 雖然妹妹長大、小華也長大，但多了一個常數 +4（y ÷ x 不是固定倍數），所以「不是正比」！"
        },
        correctNote: "抓死 y = kx（無常數項）定義，完全不被直覺陷阱騙到！",
        solution: `(A) xy = 24（反比）；(B) x + y = 10（皆非）；(C) <span class="math-inline">y = 35x</span>（完全符合 y = kx ⇒ <strong>正比</strong>！）；(D) y = x + 4（皆非）。故選 <strong>(C)</strong>。`
      }
    ]
  };
})();
