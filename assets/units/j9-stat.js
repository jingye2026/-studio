/* ==========================================================================
   國中九年級｜統計四分位數、盒狀圖與機率計算（j9-stat）
   清爽視覺版：108課綱 Q1/Q2/Q3 盒狀圖 SVG 切割板 ＋ 兩顆骰子 6×6 機率點陣圖
   ========================================================================== */

(function () {
  const { fracHTML } = window.MathCore;

  function calcQuartile(sorted, p) {
    const n = sorted.length;
    const pos = n * p;
    if (Number.isInteger(pos)) {
      return {
        val: (sorted[pos - 1] + sorted[pos]) / 2,
        rule: `${n} × ${p} = ${pos}（整數 ⇒ 取第 ${pos}、${pos + 1} 筆平均）`,
        indices: [pos - 1, pos]
      };
    }
    const idx = Math.ceil(pos) - 1;
    return {
      val: sorted[idx],
      rule: `${n} × ${p} = ${pos}（非整數 ⇒ 進位取第 ${idx + 1} 筆）`,
      indices: [idx]
    };
  }

  const DATASETS = [
    {
      title: "8 筆（整除 4，全取兩數平均）",
      data: [50, 58, 62, 70, 74, 80, 86, 94]
    },
    {
      title: "10 筆（Q1/Q3 非整數進位、Q2 平均）",
      data: [45, 52, 60, 64, 68, 72, 76, 84, 90, 98]
    },
    {
      title: "9 筆（奇數，全進位取單筆）",
      data: [40, 50, 55, 65, 70, 75, 85, 90, 100]
    }
  ];

  function renderBoxPlotSVG(minV, q1, q2, q3, maxV) {
    const W = 460, H = 112, pad = 34;
    const lo = 35, hi = 105;
    const toX = (v) => pad + ((v - lo) / (hi - lo)) * (W - pad * 2);
    const y = 50;
    const xMin = toX(minV), xQ1 = toX(q1), xQ2 = toX(q2), xQ3 = toX(q3), xMax = toX(maxV);

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:480px;height:auto;display:block;margin:0 auto;" role="img" aria-label="盒狀圖 SVG">
        <!-- 鬍鬚線 -->
        <line x1="${xMin.toFixed(1)}" y1="${y}" x2="${xQ1.toFixed(1)}" y2="${y}" stroke="var(--border)" stroke-width="2.4"/>
        <line x1="${xQ3.toFixed(1)}" y1="${y}" x2="${xMax.toFixed(1)}" y2="${y}" stroke="var(--border)" stroke-width="2.4"/>
        <line x1="${xMin.toFixed(1)}" y1="${y - 14}" x2="${xMin.toFixed(1)}" y2="${y + 14}" stroke="var(--border)" stroke-width="2.4"/>
        <line x1="${xMax.toFixed(1)}" y1="${y - 14}" x2="${xMax.toFixed(1)}" y2="${y + 14}" stroke="var(--border)" stroke-width="2.4"/>

        <!-- 中間盒子 Q1 ~ Q3（佔中間 50% 資料！） -->
        <rect x="${xQ1.toFixed(1)}" y="${y - 20}" width="${(xQ3 - xQ1).toFixed(1)}" height="40" rx="4"
              fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.6"/>
        <!-- 中位數 Q2 紅線 -->
        <line x1="${xQ2.toFixed(1)}" y1="${y - 20}" x2="${xQ2.toFixed(1)}" y2="${y + 20}" stroke="var(--bad)" stroke-width="3.2"/>

        <!-- 標籤 -->
        <text x="${xMin.toFixed(1)}" y="${y + 34}" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ink-soft)">最小 ${minV}</text>
        <text x="${xQ1.toFixed(1)}" y="${y - 26}" text-anchor="middle" font-size="11.5" font-weight="900" fill="var(--accent)">Q1=${q1}</text>
        <text x="${xQ2.toFixed(1)}" y="${y + 38}" text-anchor="middle" font-size="12" font-weight="900" fill="var(--bad)">Q2=${q2}</text>
        <text x="${xQ3.toFixed(1)}" y="${y - 26}" text-anchor="middle" font-size="11.5" font-weight="900" fill="var(--accent)">Q3=${q3}</text>
        <text x="${xMax.toFixed(1)}" y="${y + 34}" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ink-soft)">最大 ${maxV}</text>

        <text x="${((xQ1 + xQ3) / 2).toFixed(1)}" y="106" text-anchor="middle" font-size="11.5" font-weight="900" fill="var(--good)">
          盒子寬度 = 四分位距 IQR = Q3 − Q1 = ${q3 - q1}（佔中間 50% 資料）
        </text>
      </svg>
    `;
  }

  function gcd(a, b) {
    return b === 0 ? a : gcd(b, a % b);
  }

  const DICE_EVENTS = [
    { id: "sum7", label: "點數和 ＝ 7", test: (r, c) => r + c === 7 },
    { id: "sum8", label: "點數和 ＝ 8（必考！）", test: (r, c) => r + c === 8 },
    { id: "same", label: "兩顆點數相同", test: (r, c) => r === c },
    { id: "sum10", label: "點數和 ≥ 10", test: (r, c) => r + c >= 10 },
    { id: "evenProd", label: "點數乘積為偶數", test: (r, c) => (r * c) % 2 === 0 }
  ];

  window.MATH_UNITS["j9-stat"] = {
    scenarioHTML: `
      <p style="margin:0;">
        會考統計與機率是「CP 值最高的搶分單元」，但粗心一步就全盤皆輸：<br>
        ① 算中位數或四分位數前<strong>忘記先「由小到大排序」</strong>；<br>
        ② 擲兩顆骰子時，忘記 (2, 6) 和 (6, 2) 是<strong>兩種不同結果</strong>（總樣本空間永遠是 <strong>6 × 6 = 36</strong>）！
      </p>
    `,
    labSubtitle: "切換不同筆數看 108 課綱 Q1/Q2/Q3 切法與盒狀圖，再點 6×6 骰子點陣算機率",

    mountLab(container) {
      let activeTab = "box";
      let dsIdx = 0;
      let evId = "sum8";

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "box" ? "active" : ""}" data-tab="box">📊 實驗一：四分位數與盒狀圖（Q1 / Q2 / Q3）</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "dice" ? "active" : ""}" data-tab="dice">🎲 實驗二：兩顆骰子 6×6 機率點陣圖</button>
          </div>
          <div class="lab-stage" id="stat-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((b) => {
          b.addEventListener("click", () => { activeTab = b.getAttribute("data-tab"); render(); });
        });
        const stage = container.querySelector("#stat-stage");
        if (activeTab === "box") renderBox(stage);
        else renderDice(stage);
      }

      function renderBox(stage) {
        const ds = DATASETS[dsIdx];
        const sorted = ds.data;
        const q1 = calcQuartile(sorted, 0.25);
        const q2 = calcQuartile(sorted, 0.5);
        const q3 = calcQuartile(sorted, 0.75);
        const minV = sorted[0], maxV = sorted[sorted.length - 1];

        stage.innerHTML = `
          <div class="lab-controls">
            ${DATASETS.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === dsIdx ? "active" : ""}" data-di="${i}">${item.title}</button>
            `).join("")}
          </div>

          <div style="background:var(--surface);border:1.8px solid var(--border-soft);border-radius:12px;padding:12px;margin-bottom:12px;">
            <div style="font-size:0.84rem;color:var(--ink-soft);margin-bottom:6px;">第一步一定先<strong>由小到大排序</strong>（共 ${sorted.length} 筆）：</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;font-family:var(--font-mono);">
              ${sorted.map((v, i) => {
                const inQ2 = q2.indices.includes(i);
                const inQ13 = q1.indices.includes(i) || q3.indices.includes(i);
                const border = inQ2 ? "var(--bad)" : (inQ13 ? "var(--accent)" : "var(--border-soft)");
                const bg = inQ2 ? "var(--bad-bg)" : (inQ13 ? "var(--accent-soft)" : "var(--surface-alt)");
                return `<span style="padding:5px 9px;border-radius:8px;border:1.8px solid ${border};background:${bg};font-weight:900;">
                  <small style="font-size:0.7rem;color:var(--ink-muted);display:block;text-align:center;">#${i + 1}</small>${v}
                </span>`;
              }).join("")}
            </div>
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:12px;">
            ${renderBoxPlotSVG(minV, q1.val, q2.val, q3.val, maxV)}
          </div>

          <div class="lab-feedback good" style="font-size:0.92rem;">
            <div>● <strong>Q1 = ${q1.val}</strong>（${q1.rule}）</div>
            <div>● <strong>Q2（中位數）= ${q2.val}</strong>（${q2.rule}）</div>
            <div>● <strong>Q3 = ${q3.val}</strong>（${q3.rule}）</div>
            <div style="margin-top:4px;">● <strong>全距 = ${maxV} − ${minV} = ${maxV - minV}</strong>；<strong>四分位距 IQR = Q3 − Q1 = ${q3.val - q1.val}</strong></div>
          </div>
        `;

        stage.querySelectorAll("[data-di]").forEach((b) => {
          b.addEventListener("click", () => { dsIdx = Number(b.getAttribute("data-di")); renderBox(stage); });
        });
      }

      function renderDice(stage) {
        const ev = DICE_EVENTS.find((e) => e.id === evId);
        let hits = 0;
        const cells = [];
        for (let r = 1; r <= 6; r++) {
          for (let c = 1; c <= 6; c++) {
            const ok = ev.test(r, c);
            if (ok) hits++;
            cells.push(`
              <div style="padding:6px 2px;border-radius:7px;text-align:center;font-family:var(--font-mono);font-size:0.82rem;font-weight:${ok ? 900 : 600};border:1.5px solid ${ok ? "var(--good)" : "var(--border-soft)"};background:${ok ? "var(--good-bg)" : "var(--surface-alt)"};color:${ok ? "var(--good)" : "var(--ink-muted)"};">
                (${r},${c})
              </div>
            `);
          }
        }
        const g = gcd(hits, 36);
        const simpNum = hits / g, simpDen = 36 / g;

        stage.innerHTML = `
          <div class="lab-controls">
            ${DICE_EVENTS.map((e) => `
              <button type="button" class="btn btn-sm ${e.id === evId ? "active" : ""}" data-ev="${e.id}">${e.label}</button>
            `).join("")}
          </div>

          <div style="display:grid;grid-template-columns:repeat(6, 1fr);gap:5px;max-width:420px;margin:0 auto 12px;background:var(--surface);padding:12px;border:2px solid var(--border);border-radius:14px;">
            ${cells.join("")}
          </div>

          <div class="lab-feedback good" style="text-align:center;">
            <strong>事件「${ev.label}」共有 ${hits} 格亮綠燈（總格子數永遠是 6 × 6 = 36）</strong><br>
            機率 ＝ ${fracHTML(hits, 36)} ${g > 1 ? `＝ <strong style="font-size:1.15rem;color:var(--good);">${fracHTML(simpNum, simpDen)}</strong>` : ""}
          </div>
        `;

        stage.querySelectorAll("[data-ev]").forEach((b) => {
          b.addEventListener("click", () => { evId = b.getAttribute("data-ev"); renderDice(stage); });
        });
      }

      render();
    },

    principles: [
      `<strong>算中位數與四分位數第 0 步：一定要先「由小到大排序」！</strong>`,
      `<strong>四分位數精準位置法</strong>（共 n 筆，乘以 1/4、2/4、3/4）：若乘出來是<strong>整數 k</strong> → 取第 k 筆與第 k+1 筆的<strong>平均</strong>；若<strong>非整數</strong> → 無條件進位取下一筆！`,
      `<strong>盒狀圖核心觀念</strong>：盒狀圖把資料切成 4 段，<strong>每一段都剛好佔 25% 人數</strong>（盒子較窄只代表分數集中，不代表人數少！）；<strong>全距 = 最大 − 最小</strong>、<strong>四分位距 IQR = Q3 − Q1</strong>。`,
      `<strong>古典機率防漏法</strong>：兩顆骰子畫 <strong>6 × 6 表格（分母 36）</strong>、三枚硬幣畫<strong>樹狀圖（分母 8）</strong>，遇到「至少出現一個…」用<strong>反面算法（1 − 全不出現）</strong>最快！`
    ],

    keyTakeawayHTML: `
      <strong>先排序再找 Q1、Q2、Q3（整數取平均、小數就進位）！</strong><br>
      <strong>兩顆骰子分母永遠是 36</strong>，(2, 6) 與 (6, 2) 算兩種，但 (4, 4) 只算一種！
    `,

    quizzes: [
      {
        type: "input",
        question: `同時丟兩枚公正的硬幣，請問「至少出現一次正面」的機率是多少？（請輸入最簡分數，如 3/4）`,
        placeholder: "例如 3/4",
        answer: ["3/4"],
        hint: "所有結果有 (正,正)、(正,反)、(反,正)、(反,反) 共 4 種，只有 (反,反) 不符合！",
        explain: "符合的有 3 種（或用反面 1 − 1/4 = 3/4）！"
      },
      {
        type: "input",
        question: `某班數學成績盒狀圖顯示：最小值 42、Q1 = 64、Q2 = 75、Q3 = 88、最大值 96，請問這班成績的<strong>四分位距（IQR）</strong>是多少？`,
        placeholder: "輸入整數",
        answer: ["24"],
        hint: "四分位距 IQR = Q3 − Q1（盒子的寬度）！",
        explain: "IQR = Q3 − Q1 = 88 − 64 = 24！"
      }
    ],

    examFocus: [
      "由未排序資料求中位數 Q2、四分位距 IQR 與全距",
      "比較兩班盒狀圖（看中位數高低、看 IQR 判斷成績分散程度、判斷及格人數是否超過 50% / 75%）",
      "兩顆骰子點數和／積、抽籤不放回 vs 放回機率計算"
    ],

    traps: [
      "拿到題目忘記先「由小到大排序」，直接抓中間那兩個數算中位數！",
      "把「全距（最大 − 最小）」跟「四分位距（Q3 − Q1）」搞混。",
      "兩顆骰子算點數和為 8 時，忘記 (2,6) 和 (6,2) 是兩種，或把 (4,4) 多算成兩種！"
    ],

    examDrills: [
      {
        isCap: false,
        source: "國中九下段考・未排序資料陷阱類題",
        trapTag: "沒先由小到大排序 ＆ 全距誤當四分位距",
        question: `8 位同學的數學分數為 <span class="math-inline">80, 60, 90, 70, 50, 86, 64, 76</span>，請問這組資料的<strong>中位數 Q2</strong> 與<strong>四分位距 IQR</strong> 各為何？`,
        options: [
          "Q2 = 60，IQR = 21",
          "Q2 = 73，IQR = 21",
          "Q2 = 73，IQR = 40",
          "Q2 = 70，IQR = 20"
        ],
        answer: 1,
        optionTraps: {
          0: "💥 踩到「沒先排序」頭號大雷！你直接拿原本第 4、5 個數字 70 和 50 平均成 60！一定要先排成 50, 60, 64, 70, 76, 80, 86, 90 再算！",
          2: "💥 把「全距（90 − 50 = 40）」當成四分位距了！四分位距是 Q3 − Q1 = 83 − 62 = 21！",
          3: "8 筆是偶數筆，中位數要取第 4 筆（70）與第 5 筆（76）的平均 = 73！"
        },
        correctNote: "先排序、偶數取平均、分清 IQR 與全距，三關全過！",
        solution: `① 由小到大排序：<span class="math-inline">50, 60, 64, 70, 76, 80, 86, 90</span><br>② Q1 = (60+64)÷2 = 62；<strong>Q2 = (70+76)÷2 = 73</strong>；Q3 = (80+86)÷2 = 83<br>③ <strong>IQR = Q3 − Q1 = 83 − 62 = 21</strong>，故選 <strong>(B)</strong>。`
      },
      {
        isCap: false,
        source: "會考高頻機率類題・同時擲兩顆骰子",
        trapTag: "(2,6) 與 (6,2) 是兩種，(4,4) 只有一種",
        question: `同時擲兩顆公正骰子，請問出現「<strong>兩顆點數和為 8</strong>」的機率為何？`,
        options: [
          "3/36",
          "5/36",
          "6/36",
          "1/11"
        ],
        answer: 1,
        optionTraps: {
          0: "💥 你把 (2,6) 跟 (6,2) 合併成同一種只數了 3 種！兩顆骰子要區分順序，總樣本 36 種裡符合的有 (2,6),(3,5),(4,4),(5,3),(6,2) 共 5 種！",
          2: "💥 把 (4,4) 多算成兩種變 6 種了！兩顆都是 4 在 6×6 表格裡只有正中間 1 格，所以是 5/36！",
          3: "💥 古典機率陷阱！點數和 2～12 雖然有 11 種數字，但每種出現的機率「不相等」（和為 7 最容易出現，和為 2 最難），不能直接寫 1/11！"
        },
        correctNote: "6×6 點陣思維超清楚，5/36 穩穩拿分！",
        solution: `兩顆骰子共有 6 × 6 = 36 種等機率結果。<br>點數和為 8 有：<span class="math-inline">(2,6)、(3,5)、(4,4)、(5,3)、(6,2)</span> 共 <strong>5 種</strong>。<br>故機率為 <strong>5/36</strong>，選 <strong>(B)</strong>。`
      }
    ]
  };
})();
