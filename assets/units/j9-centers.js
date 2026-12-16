/* ==========================================================================
   國中九年級｜三角形的外心、內心與重心計算（j9-centers）
   清爽視覺版：三心 SVG 一鍵切換比較板 ＋ 直角三角形三心公式速算台
   ========================================================================== */

(function () {
  function renderCenterSVG(mode) {
    // 漂亮銳角三角形 A(165, 28), B(52, 198), C(278, 198)
    const Ax = 165, Ay = 28, Bx = 52, By = 198, Cx = 278, Cy = 198;
    // 外心 O(165, 134.5), R≈106.5；內心 I(165, 142.3), r≈55.7；重心 G(165, 141.3)
    const Ox = 165, Oy = 135, R = 107;
    const Ix = 165, Iy = 142, r = 56;
    const Gx = 165, Gy = 141;

    let overlay = "";
    if (mode === "O") {
      overlay = `
        <circle cx="${Ox}" cy="${Oy}" r="${R}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-dasharray="6 4"/>
        <line x1="${Ox}" y1="${Oy}" x2="${Ax}" y2="${Ay}" stroke="var(--accent)" stroke-width="2.2"/>
        <line x1="${Ox}" y1="${Oy}" x2="${Bx}" y2="${By}" stroke="var(--accent)" stroke-width="2.2"/>
        <line x1="${Ox}" y1="${Oy}" x2="${Cx}" y2="${Cy}" stroke="var(--accent)" stroke-width="2.2"/>
        <circle cx="${Ox}" cy="${Oy}" r="6" fill="var(--accent)"/>
        <text x="${Ox + 12}" y="${Oy - 6}" font-size="13" font-weight="900" fill="var(--accent)">外心 O（OA=OB=OC=R）</text>
      `;
    } else if (mode === "I") {
      overlay = `
        <circle cx="${Ix}" cy="${Iy}" r="${r}" fill="var(--good-bg)" stroke="var(--good)" stroke-width="2.4"/>
        <line x1="${Ix}" y1="${Iy}" x2="${Ix}" y2="${By}" stroke="var(--good)" stroke-width="2.2" stroke-dasharray="4 3"/>
        <line x1="${Ix}" y1="${Iy}" x2="${Bx}" y2="${By}" stroke="var(--border-soft)" stroke-width="1.6"/>
        <line x1="${Ix}" y1="${Iy}" x2="${Cx}" y2="${Cy}" stroke="var(--border-soft)" stroke-width="1.6"/>
        <circle cx="${Ix}" cy="${Iy}" r="6" fill="var(--good)"/>
        <text x="${Ix + 10}" y="${Iy - 6}" font-size="13" font-weight="900" fill="var(--good)">內心 I（到三邊等距 r）</text>
        <text x="${Ix + 10}" y="${Iy + 32}" font-size="12" font-weight="900" fill="var(--good)">r</text>
      `;
    } else {
      const Mx = (Bx + Cx) / 2, My = By;
      const MabX = (Ax + Bx) / 2, MabY = (Ay + By) / 2;
      const MacX = (Ax + Cx) / 2, MacY = (Ay + Cy) / 2;
      overlay = `
        <line x1="${Ax}" y1="${Ay}" x2="${Mx}" y2="${My}" stroke="var(--bad)" stroke-width="2.5"/>
        <line x1="${Bx}" y1="${By}" x2="${MacX}" y2="${MacY}" stroke="var(--elem-color)" stroke-width="2" stroke-dasharray="5 3"/>
        <line x1="${Cx}" y1="${Cy}" x2="${MabX}" y2="${MabY}" stroke="var(--elem-color)" stroke-width="2" stroke-dasharray="5 3"/>
        <circle cx="${Gx}" cy="${Gy}" r="6" fill="var(--bad)"/>
        <text x="${Gx + 10}" y="${(Ay + Gy) / 2}" font-size="12.5" font-weight="900" fill="var(--bad)">2 份 (AG)</text>
        <text x="${Gx + 10}" y="${(Gy + My) / 2 + 4}" font-size="12.5" font-weight="900" fill="var(--bad)">1 份 (GM)</text>
        <text x="${Gx - 16}" y="${Gy - 8}" text-anchor="end" font-size="13" font-weight="900" fill="var(--bad)">重心 G</text>
      `;
    }

    return `
      <svg viewBox="0 0 330 232" style="width:100%;max-width:340px;height:auto;display:block;margin:0 auto;" role="img" aria-label="三角形三心圖解">
        <polygon points="${Ax},${Ay} ${Bx},${By} ${Cx},${Cy}" fill="var(--surface-alt)" stroke="var(--border)" stroke-width="2.2"/>
        ${overlay}
        <text x="${Ax}" y="${Ay - 8}" text-anchor="middle" font-size="13" font-weight="900" fill="var(--ink)">A</text>
        <text x="${Bx - 12}" y="${By + 12}" text-anchor="middle" font-size="13" font-weight="900" fill="var(--ink)">B</text>
        <text x="${Cx + 12}" y="${Cy + 12}" text-anchor="middle" font-size="13" font-weight="900" fill="var(--ink)">C</text>
      </svg>
    `;
  }

  const RIGHT_CASES = [
    { a: 3, b: 4, c: 5 },
    { a: 6, b: 8, c: 10 },
    { a: 5, b: 12, c: 13 },
    { a: 8, b: 15, c: 17 }
  ];

  window.MATH_UNITS["j9-centers"] = {
    scenarioHTML: `
      <p style="margin:0;">
        國三幾何最常讓人背到混亂的就是<strong>外心 O、內心 I、重心 G</strong>！<br>
        別死背一整頁表格，只要把三個「字面意思」跟核心公式綁在一起：<strong>外心畫外接圓（到頂點等距）</strong>、<strong>內心畫內切圓（到三邊等距）</strong>、<strong>重心切中線（2 : 1、六塊等面積）</strong>！
      </p>
    `,
    labSubtitle: "一鍵切換外心／內心／重心 SVG 對照公式，再演練直角三角形三心速算神器",

    mountLab(container) {
      let activeTab = "compare";
      let centerMode = "O"; // "O" | "I" | "G"
      let rtIdx = 1; // 預設 6-8-10

      const INFO = {
        O: {
          title: "🔵 外心 O（三邊「中垂線」交點）",
          lines: [
            "<strong>到三頂點等距：</strong>OA = OB = OC = 外接圓半徑 R",
            "<strong>角度公式：</strong>銳角三角形 <span class=\"math-inline\">∠BOC = 2∠A</span>；鈍角 <span class=\"math-inline\">∠BOC = 360° − 2∠A</span>",
            "<strong>★ 直角三角形特技：</strong>外心就在<strong>斜邊中點</strong>，且 <strong>R = 斜邊 ÷ 2</strong>！"
          ]
        },
        I: {
          title: "🟢 內心 I（三「角平分線」交點）",
          lines: [
            "<strong>到三邊等距：</strong>到 AB、BC、AC 的垂直距離皆為內切圓半徑 r",
            "<strong>必考角度公式：</strong><span class=\"math-inline\">∠BIC = 90° + ½∠A</span>（永遠是鈍角！）",
            "<strong>★ 必考面積公式：</strong><span class=\"math-inline\">△面積 = ½ × 周長 × r</span>；直角專用 <span class=\"math-inline\">r = (兩股和 − 斜邊) ÷ 2</span>！"
          ]
        },
        G: {
          title: "🔴 重心 G（三「中線」交點）",
          lines: [
            "<strong>2 : 1 分割中線：</strong>頂點到重心（AG）佔 2 份、重心到對邊中點（GM）佔 1 份！",
            "<strong>面積平分：</strong>三中線把 △ABC 切成 <strong>6 塊面積完全相等</strong>的小三角形（連三頂點則是 3 塊相等）！",
            "<strong>★ 永遠在三角形內部</strong>，不會跑出三角形外。"
          ]
        }
      };

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "compare" ? "active" : ""}" data-tab="compare">🔺 實驗一：三心（外／內／重）切換比較板</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "right" ? "active" : ""}" data-tab="right">⚡ 實驗二：直角三角形「三心一次算完」</button>
          </div>
          <div class="lab-stage" id="cen-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((b) => {
          b.addEventListener("click", () => { activeTab = b.getAttribute("data-tab"); render(); });
        });
        const stage = container.querySelector("#cen-stage");
        if (activeTab === "compare") renderCompare(stage);
        else renderRight(stage);
      }

      function renderCompare(stage) {
        const info = INFO[centerMode];
        stage.innerHTML = `
          <div class="lab-controls">
            <button type="button" class="btn btn-sm ${centerMode === "O" ? "active" : ""}" data-cm="O">🔵 外心 O（中垂線）</button>
            <button type="button" class="btn btn-sm ${centerMode === "I" ? "active" : ""}" data-cm="I">🟢 內心 I（角平分線）</button>
            <button type="button" class="btn btn-sm ${centerMode === "G" ? "active" : ""}" data-cm="G">🔴 重心 G（中線 2:1）</button>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px;align-items:center;">
            <div style="background:var(--surface);border:1.8px solid var(--border);border-radius:12px;padding:10px;">
              ${renderCenterSVG(centerMode)}
            </div>
            <div style="background:var(--surface);border:1.8px solid var(--border-soft);border-radius:12px;padding:14px 16px;">
              <h4 style="margin:0 0 10px;">${info.title}</h4>
              <ul style="margin:0;padding-left:18px;display:grid;gap:8px;font-size:0.93rem;">
                ${info.lines.map((l) => `<li>${l}</li>`).join("")}
              </ul>
            </div>
          </div>
        `;

        stage.querySelectorAll("[data-cm]").forEach((b) => {
          b.addEventListener("click", () => { centerMode = b.getAttribute("data-cm"); renderCompare(stage); });
        });
      }

      function renderRight(stage) {
        const t = RIGHT_CASES[rtIdx];
        const R = t.c / 2;
        const r = (t.a + t.b - t.c) / 2;
        const area = (t.a * t.b) / 2;
        const perim = t.a + t.b + t.c;

        stage.innerHTML = `
          <div class="lab-controls">
            <label style="font-weight:800;">挑選直角三角形（兩股 a, b，斜邊 c）：</label>
            ${RIGHT_CASES.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === rtIdx ? "active" : ""}" data-ri="${i}">${item.a}-${item.b}-${item.c}</button>
            `).join("")}
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;">
            <div style="background:var(--surface);border:2px solid var(--accent);border-radius:12px;padding:14px;">
              <div style="font-weight:900;color:var(--accent);margin-bottom:6px;">🔵 外心 O（在斜邊中點！）</div>
              <div>外接圓半徑 R ＝ 斜邊 ÷ 2</div>
              <div style="font-family:var(--font-mono);font-size:1.25rem;font-weight:900;margin-top:6px;">R = ${t.c} ÷ 2 = ${R}</div>
            </div>

            <div style="background:var(--surface);border:2px solid var(--good);border-radius:12px;padding:14px;">
              <div style="font-weight:900;color:var(--good);margin-bottom:6px;">🟢 內心 I（內切圓半徑 r）</div>
              <div>直角速算：(a + b − c) ÷ 2</div>
              <div style="font-family:var(--font-mono);font-size:1.25rem;font-weight:900;margin-top:6px;">r = (${t.a}+${t.b}−${t.c})÷2 = ${r}</div>
              <div style="font-size:0.8rem;color:var(--ink-soft);margin-top:4px;">驗算 ½ × 周長(${perim}) × ${r} = ${area} ✓</div>
            </div>

            <div style="background:var(--surface);border:2px solid var(--bad);border-radius:12px;padding:14px;">
              <div style="font-weight:900;color:var(--bad);margin-bottom:6px;">🔴 重心 G（切斜邊中線 2:1）</div>
              <div>直角頂點到斜邊中點 ＝ R = ${R}</div>
              <div style="font-family:var(--font-mono);font-size:1.08rem;font-weight:900;margin-top:6px;">
                頂點到 G ＝ ${t.c}/3；G 到斜邊中點 ＝ ${t.c}/6
              </div>
            </div>
          </div>
        `;

        stage.querySelectorAll("[data-ri]").forEach((b) => {
          b.addEventListener("click", () => { rtIdx = Number(b.getAttribute("data-ri")); renderRight(stage); });
        });
      }

      render();
    },

    principles: [
      `<strong>記住口訣不搞混</strong>：<strong>外中垂（到頂點）</strong>、<strong>內角平（到三邊）</strong>、<strong>重中線（2 : 1）</strong>。`,
      `<strong>兩組角度公式別顛倒</strong>：銳角外心 <span class="math-inline">∠BOC = 2∠A</span>；內心 <span class="math-inline">∠BIC = 90° + ½∠A</span>。`,
      `<strong>直角三角形三大考場必殺技</strong>：① 外接圓半徑 <strong>R = c ÷ 2</strong>；② 內切圓半徑 <strong>r = (a + b − c) ÷ 2</strong>；③ 頂點到外心與重心共線（同一條斜邊中線），故 <strong>OG = c ÷ 6</strong>！`
    ],

    keyTakeawayHTML: `
      <strong>外心：R = c/2、∠BOC = 2∠A</strong> ｜ <strong>內心：r = (a+b−c)/2、∠BIC = 90° + ½∠A</strong> ｜ <strong>重心：2 : 1、6 塊等面積！</strong>
    `,

    quizzes: [
      {
        type: "input",
        question: `△ABC 的重心為 G，若中線 AD 的全長為 18 公分，請問頂點 A 到重心 G 的距離 <strong>AG</strong> 是幾公分？`,
        placeholder: "輸入整數",
        answer: ["12"],
        hint: "重心把中線分成 AG : GD = 2 : 1，所以 AG 佔全長的 2/3！",
        explain: "AG = 18 × (2/3) = 12 公分（GD = 6 公分）！"
      },
      {
        type: "input",
        question: `已知 △ABC 的面積為 30、周長為 20，請問它的<strong>內切圓半徑 r</strong> 等於多少？`,
        placeholder: "輸入整數",
        answer: ["3"],
        hint: "套內心面積公式：面積 = ½ × 周長 × r ⇒ 30 = ½ × 20 × r！",
        explain: "30 = 10 × r ⇒ r = 3！"
      }
    ],

    examFocus: [
      "直角三角形同時考外接圓半徑 R、內切圓半徑 r 與 OG 距離（幾乎年年段考必出！）",
      "內心角度 ∠BIC = 90° + ½∠A 與外心角度 ∠BOC = 2∠A（或鈍角 360° − 2∠A）",
      "重心 2 : 1 與 6 塊等面積分割（常結合中點連線定理一起考）"
    ],

    traps: [
      "把內心角度 ∠BIC 錯套成外心的 2∠A（看到 ∠A = 70° 錯答 140°，其實是 90° + 35° = 125°！）。",
      "算直角內切圓 r = (a + b − c) ÷ 2 時忘記除以 2。",
      "重心 2 : 1 寫反（把靠頂點的長段當成 1/3，靠底邊的短段當成 2/3）。"
    ],

    examDrills: [
      {
        isCap: false,
        source: "國中九上段考・直角三角形外心內心合考類題",
        trapTag: "R = c/2 ＆ r = (a + b − c)/2",
        question: `直角三角形 △ABC 中，∠C = 90°，兩股 <span class="math-inline">AC = 6</span>、<span class="math-inline">BC = 8</span>，請問此三角形的<strong>外接圓半徑 R 與內切圓半徑 r 的和（R + r）</strong>為何？`,
        options: [
          "6",
          "7",
          "9",
          "12"
        ],
        answer: 1,
        optionTraps: {
          0: "檢查一下 r = (6 + 8 − 10) ÷ 2 = 2，R = 10 ÷ 2 = 5，合起來是 5 + 2 = 7！",
          2: "💥 踩到「r 忘記除以 2」的陷阱！你算成 r = 6 + 8 − 10 = 4，加上 R = 5 變 9；記得公式是 (a + b − c) ÷ 2 = 2！",
          3: "💥 把外接圓「直徑 10」當成半徑 R 了！斜邊 10 是直徑，半徑 R = 10 ÷ 2 = 5！"
        },
        correctNote: "直角外心與內心兩大必殺公式一次拿下！",
        solution: `① 斜邊 AB = √(6² + 8²) = 10<br>② 外接圓半徑 <span class="math-inline">R = 10 ÷ 2 = 5</span><br>③ 內切圓半徑 <span class="math-inline">r = (6 + 8 − 10) ÷ 2 = 2</span><br>⇒ <strong>R + r = 5 + 2 = 7</strong>，故選 <strong>(B)</strong>。`
      },
      {
        isCap: false,
        source: "會考高頻概念類題・內心 vs 外心角度陷阱",
        trapTag: "內心 ∠BIC = 90° + ½∠A（別跟外心 2∠A 搞混！）",
        question: `若點 I 為 △ABC 的<strong>內心</strong>，且已知 <span class="math-inline">∠A = 70°</span>，請問 <strong>∠BIC</strong> 為幾度？`,
        options: [
          "110°",
          "125°",
          "140°",
          "160°"
        ],
        answer: 1,
        optionTraps: {
          0: "180° − 70° = 110° 是「∠B + ∠C」的總和，但內心是角平分線交點，∠IBC + ∠ICB 只有一半（55°），所以 ∠BIC = 180° − 55° = 125°！",
          2: "💥 頭號大雷！你把「內心」當成「外心」套了 2∠A = 140°！外心才是 2∠A，內心是 90° + ½∠A = 125°！",
          3: "公式是 90° + (70° ÷ 2) = 90° + 35° = 125°，不是 90° + 70° = 160°！"
        },
        correctNote: "清楚區分內心 90° + ½∠A 與外心 2∠A，完全不被混淆！",
        solution: `內心角度公式：<span class="math-inline">∠BIC = 90° + ½∠A = 90° + ½(70°) = 90° + 35° = 125°</span>，故選 <strong>(B)</strong>。`
      }
    ]
  };
})();
