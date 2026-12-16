/* ==========================================================================
   國小三年級｜認識分數與同分母加減（e3-frac）
   ========================================================================== */

(function () {
  const CN_NUM = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
  const { fracHTML } = window.MathCore;

  function cnNum(n) {
    return CN_NUM[n] || String(n);
  }

  function renderPieSVG(den, selectedSet, equalSplit) {
    const cx = 120, cy = 120, r = 98;
    // 沒平分時使用明顯不等的角度比例
    let angles = [];
    if (equalSplit) {
      const step = (Math.PI * 2) / den;
      for (let i = 0; i < den; i++) angles.push([i * step - Math.PI / 2, (i + 1) * step - Math.PI / 2]);
    } else {
      const weights = [];
      for (let i = 0; i < den; i++) weights.push(i % 2 === 0 ? 1.65 : 0.55);
      const sum = weights.reduce((a, b) => a + b, 0);
      let acc = -Math.PI / 2;
      for (let i = 0; i < den; i++) {
        const span = (weights[i] / sum) * Math.PI * 2;
        angles.push([acc, acc + span]);
        acc += span;
      }
    }

    const slices = angles.map(([a0, a1], idx) => {
      const x1 = cx + r * Math.cos(a0);
      const y1 = cy + r * Math.sin(a0);
      const x2 = cx + r * Math.cos(a1);
      const y2 = cy + r * Math.sin(a1);
      const largeArc = a1 - a0 > Math.PI ? 1 : 0;
      const mid = (a0 + a1) / 2;
      const lx = cx + r * 0.62 * Math.cos(mid);
      const ly = cy + r * 0.62 * Math.sin(mid);
      const active = selectedSet.has(idx);
      const fill = !equalSplit
        ? (active ? "rgba(220, 38, 38, 0.35)" : "var(--surface)")
        : (active ? "#f59e0b" : "var(--surface)");
      const textFill = active && equalSplit ? "#fff" : "var(--ink-soft)";
      return `
        <g data-slice="${idx}" style="cursor:pointer;">
          <path d="M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z"
                fill="${fill}" stroke="var(--border)" stroke-width="2.2" />
          <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" dominant-baseline="central"
                font-size="${den > 8 ? 11 : 13}" font-weight="800" fill="${textFill}">
            ${equalSplit ? `1/${den}` : "?"}
          </text>
        </g>
      `;
    }).join("");

    return `
      <svg viewBox="0 0 240 240" width="220" height="220" role="img" aria-label="披薩平分圖解">
        <circle cx="${cx}" cy="${cy}" r="${r + 7}" fill="none" stroke="var(--border-soft)" stroke-width="2" stroke-dasharray="5 5"/>
        ${slices}
        <circle cx="${cx}" cy="${cy}" r="4" fill="var(--border)"/>
      </svg>
    `;
  }

  function renderBarSVG(den, selectedSet, equalSplit) {
    const W = 320, H = 92, pad = 16, innerW = W - pad * 2;
    let widths = [];
    if (equalSplit) {
      for (let i = 0; i < den; i++) widths.push(innerW / den);
    } else {
      const raw = [];
      for (let i = 0; i < den; i++) raw.push(i % 2 === 0 ? 1.6 : 0.6);
      const sum = raw.reduce((a, b) => a + b, 0);
      widths = raw.map((w) => (w / sum) * innerW);
    }

    let x = pad;
    const rects = widths.map((w, idx) => {
      const active = selectedSet.has(idx);
      const fill = !equalSplit
        ? (active ? "rgba(220, 38, 38, 0.35)" : "var(--surface)")
        : (active ? "#f59e0b" : "var(--surface)");
      const textFill = active && equalSplit ? "#fff" : "var(--ink-soft)";
      const rx = x;
      x += w;
      return `
        <g data-slice="${idx}" style="cursor:pointer;">
          <rect x="${rx.toFixed(1)}" y="18" width="${w.toFixed(1)}" height="56"
                fill="${fill}" stroke="var(--border)" stroke-width="2"/>
          <text x="${(rx + w / 2).toFixed(1)}" y="46" text-anchor="middle" dominant-baseline="central"
                font-size="${den > 8 ? 11 : 13}" font-weight="800" fill="${textFill}">
            ${equalSplit ? `1/${den}` : "?"}
          </text>
        </g>
      `;
    }).join("");

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:340px;height:auto;" role="img" aria-label="長條蛋糕平分圖解">
        ${rects}
      </svg>
    `;
  }

  function renderAddSubBars(den, a, b, op) {
    const W = 380, pad = 12, barW = W - pad * 2;
    const cellW = barW / den;

    function singleBar(y, title, cells) {
      const boxes = [];
      for (let i = 0; i < den; i++) {
        const type = cells[i] || "empty";
        let fill = "var(--surface)";
        let extra = "";
        if (type === "a") fill = "#3b82f6";
        else if (type === "b") fill = "#f59e0b";
        else if (type === "removed") {
          fill = "rgba(220, 38, 38, 0.18)";
          const x0 = pad + i * cellW;
          extra = `<line x1="${x0 + 4}" y1="${y + 4}" x2="${x0 + cellW - 4}" y2="${y + 38}" stroke="#dc2626" stroke-width="2.5"/>`;
        }
        boxes.push(`
          <rect x="${(pad + i * cellW).toFixed(1)}" y="${y}" width="${cellW.toFixed(1)}" height="42"
                fill="${fill}" stroke="var(--border)" stroke-width="1.8"/>
          ${extra}
          <text x="${(pad + (i + 0.5) * cellW).toFixed(1)}" y="${y + 21}" text-anchor="middle" dominant-baseline="central"
                font-size="11" font-weight="700" fill="${type === "a" || type === "b" ? "#fff" : "var(--ink-muted)"}">
            1/${den}
          </text>
        `);
      }
      return `
        <text x="${pad}" y="${y - 6}" font-size="12" font-weight="700" fill="var(--ink-soft)">${title}</text>
        ${boxes.join("")}
      `;
    }

    if (op === "add") {
      const total = a + b;
      const bar1 = [];
      const bar2 = [];
      for (let i = 0; i < total; i++) {
        const kind = i < a ? "a" : "b";
        if (i < den) bar1[i] = kind;
        else bar2[i - den] = kind;
      }
      const needTwo = total > den;
      const H = needTwo ? 136 : 76;
      return `
        <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:440px;height:auto;" role="img" aria-label="同分母加法長條圖">
          ${singleBar(20, `第 1 條（1 整條分成 ${den} 格）`, bar1)}
          ${needTwo ? singleBar(82, `超過 1 條，多出來的放進第 2 條（每格一樣是 1/${den}）`, bar2) : ""}
        </svg>
      `;
    } else {
      const keep = a - b;
      const bar1 = [];
      for (let i = 0; i < a; i++) {
        bar1[i] = i < keep ? "a" : "removed";
      }
      return `
        <svg viewBox="0 0 ${W} 76" style="width:100%;max-width:440px;height:auto;" role="img" aria-label="同分母減法長條圖">
          ${singleBar(20, `原本有 ${a} 格（藍色），劃掉拿走的 ${b} 格（紅色斜線）`, bar1)}
        </svg>
      `;
    }
  }

  window.MATH_UNITS["e3-frac"] = {
    scenarioHTML: `
      <p style="margin:0;">
        生日派對上有一塊披薩，小明切成 4 塊——可是其中一塊超級大、另外三塊小小塊。
        小明拿走 1 塊後說：「我吃了 ${fracHTML(1, 4)} 個披薩！」<br>
        <strong>這樣說對嗎？</strong>而且當我們算 ${fracHTML(2, 5)} ＋ ${fracHTML(1, 5)} 時，為什麼答案是 ${fracHTML(3, 5)}，而<strong>不是</strong> ${fracHTML(3, 10)} 呢？
      </p>
    `,
    labSubtitle: "親手切披薩、點選著色，直覺看懂「平分」與「同分母加減」",

    mountLab(container) {
      let activeTab = "split";

      // Tab 1 狀態
      let shape = "pie";
      let equalSplit = true;
      let den = 4;
      let selected = new Set([0, 1, 2]);

      // Tab 2 狀態
      let op = "add";
      let opDen = 5;
      let numA = 2;
      let numB = 1;

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "split" ? "active" : ""}" data-tab="split">🍕 實驗一：平分與分子分母</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "calc" ? "active" : ""}" data-tab="calc">🧱 實驗二：同分母分數加減</button>
          </div>
          <div class="lab-stage" id="frac-stage"></div>
        `;

        container.querySelectorAll("[data-tab]").forEach((btn) => {
          btn.addEventListener("click", () => {
            activeTab = btn.getAttribute("data-tab");
            render();
          });
        });

        const stage = container.querySelector("#frac-stage");
        if (activeTab === "split") renderSplitTab(stage);
        else renderCalcTab(stage);
      }

      function renderSplitTab(stage) {
        const count = selected.size;
        const unitSum = count === 0
          ? "還沒點選任何一份（點一下左邊的切片試試！）"
          : Array.from({ length: count }, () => fracHTML(1, den)).join(" ＋ ");

        stage.innerHTML = `
          <div class="lab-controls">
            <div class="control-group">
              <label>形狀</label>
              <button type="button" class="btn btn-sm ${shape === "pie" ? "active" : ""}" data-shape="pie">披薩圓形</button>
              <button type="button" class="btn btn-sm ${shape === "bar" ? "active" : ""}" data-shape="bar">長條蛋糕</button>
            </div>
            <div class="control-group">
              <label>切法</label>
              <button type="button" class="btn btn-sm ${equalSplit ? "active" : ""}" data-eq="1">✓ 平分（一樣大）</button>
              <button type="button" class="btn btn-sm ${!equalSplit ? "active" : ""}" data-eq="0">✕ 沒平分（大小不一）</button>
            </div>
            <div class="control-group">
              <label for="frac-den">切成幾份（分母）：<strong>${den}</strong></label>
              <input id="frac-den" type="range" min="2" max="10" value="${den}">
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px;align-items:center;">
            <div style="text-align:center;">
              <div id="frac-svg-wrap">${shape === "pie" ? renderPieSVG(den, selected, equalSplit) : renderBarSVG(den, selected, equalSplit)}</div>
              <div style="margin-top:8px;display:flex;justify-content:center;gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm" id="btn-add-one">＋ 多拿 1 份</button>
                <button type="button" class="btn btn-sm" id="btn-sub-one">－ 少拿 1 份</button>
                <button type="button" class="btn btn-sm btn-soft" id="btn-clear">全部清空</button>
              </div>
              <div style="font-size:0.82rem;color:var(--ink-muted);margin-top:6px;">也可以直接點擊圖上的每一片來著色！</div>
            </div>

            <div>
              ${equalSplit ? `
                <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;background:var(--surface);padding:16px;border-radius:14px;border:1.8px solid var(--border-soft);">
                  <div style="font-size:2.1rem;">${fracHTML(`<span style="color:#d97706;">${count}</span>`, `<span style="color:#2563eb;">${den}</span>`)}</div>
                  <div>
                    <div style="font-weight:800;font-size:1.08rem;">讀作：${cnNum(den)}分之${cnNum(count)}</div>
                    <div style="font-size:0.9rem;color:#d97706;font-weight:700;">● 分子 ${count}：拿了（塗色）幾份</div>
                    <div style="font-size:0.9rem;color:#2563eb;font-weight:700;">● 分母 ${den}：1 整個平分成幾等分</div>
                  </div>
                </div>
                <div class="lab-feedback ${count === den ? "good" : ""}">
                  <strong>單位分數累加：</strong>${count} 個 ${fracHTML(1, den)} 合起來 ＝ ${unitSum}
                  ${count === den ? `<div style="margin-top:6px;color:var(--good);font-weight:800;">★ 分子和分母一樣大（${count}/${den}），剛好合起來是「1 整個」！</div>` : ""}
                </div>
              ` : `
                <div class="lab-feedback bad">
                  <strong>⚠️ 警告：這不是分數！</strong><br>
                  因為每一塊<strong>大小不一樣</strong>（沒有平分），所以就算塗了 ${count} 塊，也<strong>不能</strong>說這是 ${fracHTML(count, den)}！<br>
                  👉 請切回「✓ 平分（一樣大）」比較看看。
                </div>
              `}
            </div>
          </div>
        `;

        stage.querySelectorAll("[data-shape]").forEach((b) => {
          b.addEventListener("click", () => {
            shape = b.getAttribute("data-shape");
            renderSplitTab(stage);
          });
        });
        stage.querySelectorAll("[data-eq]").forEach((b) => {
          b.addEventListener("click", () => {
            equalSplit = b.getAttribute("data-eq") === "1";
            renderSplitTab(stage);
          });
        });
        stage.querySelector("#frac-den").addEventListener("input", (e) => {
          den = Number(e.target.value);
          selected = new Set([...selected].filter((i) => i < den));
          if (selected.size === 0) selected.add(0);
          renderSplitTab(stage);
        });
        stage.querySelectorAll("[data-slice]").forEach((g) => {
          g.addEventListener("click", () => {
            const idx = Number(g.getAttribute("data-slice"));
            if (selected.has(idx)) selected.delete(idx);
            else selected.add(idx);
            renderSplitTab(stage);
          });
        });
        stage.querySelector("#btn-add-one").addEventListener("click", () => {
          for (let i = 0; i < den; i++) {
            if (!selected.has(i)) { selected.add(i); break; }
          }
          renderSplitTab(stage);
        });
        stage.querySelector("#btn-sub-one").addEventListener("click", () => {
          const arr = [...selected];
          if (arr.length > 0) selected.delete(arr[arr.length - 1]);
          renderSplitTab(stage);
        });
        stage.querySelector("#btn-clear").addEventListener("click", () => {
          selected.clear();
          renderSplitTab(stage);
        });
      }

      function renderCalcTab(stage) {
        if (op === "sub" && numB > numA) numB = numA;
        const ansNum = op === "add" ? numA + numB : numA - numB;

        stage.innerHTML = `
          <div class="lab-controls">
            <div class="control-group">
              <label>運算</label>
              <button type="button" class="btn btn-sm ${op === "add" ? "active" : ""}" data-op="add">＋ 加法</button>
              <button type="button" class="btn btn-sm ${op === "sub" ? "active" : ""}" data-op="sub">－ 減法</button>
            </div>
            <div class="control-group">
              <label>相同分母：<strong>${opDen}</strong></label>
              <input id="op-den" type="range" min="3" max="8" value="${opDen}">
            </div>
            <div class="control-group">
              <label style="color:#2563eb;">第一個分子：<strong>${numA}</strong></label>
              <input id="op-a" type="range" min="1" max="${opDen}" value="${numA}">
            </div>
            <div class="control-group">
              <label style="color:#d97706;">第二個分子：<strong>${numB}</strong></label>
              <input id="op-b" type="range" min="1" max="${op === "sub" ? numA : opDen}" value="${numB}">
            </div>
          </div>

          <div style="text-align:center;font-size:1.35rem;margin:10px 0 14px;background:var(--surface);padding:12px;border-radius:12px;border:1.6px solid var(--border-soft);">
            <span style="color:#2563eb;">${fracHTML(numA, opDen)}</span>
            <strong> ${op === "add" ? "＋" : "－"} </strong>
            <span style="color:#d97706;">${fracHTML(numB, opDen)}</span>
            <strong> ＝ </strong>
            ${fracHTML(`${numA} ${op === "add" ? "＋" : "－"} ${numB}`, opDen)}
            <strong> ＝ </strong>
            <span style="color:var(--good);">${fracHTML(ansNum, opDen)}</span>
            ${ansNum === opDen ? `<span style="font-size:1rem;color:var(--good);">（＝ 1）</span>` : ""}
          </div>

          <div style="text-align:center;">
            ${renderAddSubBars(opDen, numA, numB, op)}
          </div>

          <div class="lab-feedback good">
            <strong>👀 看圖就懂為什麼「分母不相加」：</strong><br>
            每一小格代表的大小都是 <strong>${fracHTML(1, opDen)}</strong>（就像「顆」或「塊」的單位）。
            ${op === "add"
              ? `${numA} 個 ${fracHTML(1, opDen)} 加上 ${numB} 個 ${fracHTML(1, opDen)}，合起來就是 <strong>${ansNum} 個 ${fracHTML(1, opDen)}</strong>，格子大小沒有變小成 ${fracHTML(1, opDen * 2)} 喔！`
              : `${numA} 個 ${fracHTML(1, opDen)} 拿走 ${numB} 個 ${fracHTML(1, opDen)}，剩下 <strong>${ansNum} 個 ${fracHTML(1, opDen)}</strong>！`
            }
          </div>
        `;

        stage.querySelectorAll("[data-op]").forEach((b) => {
          b.addEventListener("click", () => {
            op = b.getAttribute("data-op");
            if (op === "sub" && numB > numA) numB = Math.max(1, numA);
            renderCalcTab(stage);
          });
        });
        stage.querySelector("#op-den").addEventListener("input", (e) => {
          opDen = Number(e.target.value);
          if (numA > opDen) numA = opDen;
          if (numB > opDen) numB = opDen;
          renderCalcTab(stage);
        });
        stage.querySelector("#op-a").addEventListener("input", (e) => {
          numA = Number(e.target.value);
          if (op === "sub" && numB > numA) numB = numA;
          renderCalcTab(stage);
        });
        stage.querySelector("#op-b").addEventListener("input", (e) => {
          numB = Number(e.target.value);
          renderCalcTab(stage);
        });
      }

      render();
    },

    principles: [
      `<strong>前提一定是「平分」</strong>：把 1 個完整的東西「平均分成一樣大的幾份」，才能用分數表示。大小不一的切法不能寫成分數。`,
      `<strong>分母在下、分子在上</strong>：分母表示「全部平分成幾等分」（就像媽媽背著小孩在下面），分子表示「其中拿了幾份」。`,
      `<strong>分數就是單位分數的累加</strong>：例如 ${fracHTML(3, 7)} 就是「3 個 ${fracHTML(1, 7)}」合起來；當分子＝分母（例如 ${fracHTML(7, 7)}），就等於 1。`,
      `<strong>同分母分數加減</strong>：分母代表單位大小，<strong>分母保持不變，只把分子相加或相減</strong>！`
    ],

    keyTakeawayHTML: `
      先確認有沒有<strong>平分</strong> → 底下<strong>分母</strong>看總共平分幾份、上面<strong>分子</strong>看拿幾份；同分母加減時，<strong>分母永遠不變，只算分子！</strong>
    `,

    quizzes: [
      {
        type: "mcq",
        question: `把一條吐司<strong>平分</strong>成 8 片，小華吃了 3 片，他吃了幾條吐司？`,
        options: ["3/8 條", "8/3 條", "3/5 條", "1/3 條"],
        answer: 0,
        hint: "分母是「全部平分成幾片」（8），分子是「吃了幾片」（3）。",
        explain: "全部平分成 8 片（分母 8），吃了 3 片（分子 3），所以是 3/8 條！"
      },
      {
        type: "mcq",
        question: `計算：${fracHTML(2, 7)} ＋ ${fracHTML(4, 7)} ＝ ？`,
        options: ["6/14", "6/7", "8/7", "2/7"],
        answer: 1,
        hint: "想成「2 個 1/7 加上 4 個 1/7」，總共是幾個 1/7？",
        wrongExplain: "小心別把分母 7 + 7 變成 14 了！格子大小還是 1/7，只要把分子 2 + 4 = 6。",
        explain: "分母 7 不變，分子 2 + 4 = 6，答案是 6/7！"
      },
      {
        type: "input",
        question: `1 盒布丁有 6 個（平分成 6 份）。桌上有 1 盒完整布丁，吃掉 ${fracHTML(2, 6)} 盒後，還剩下幾盒？（請輸入分數，例如 3/6）`,
        placeholder: "例如 4/6",
        answer: ["4/6"],
        hint: "先把 1 盒想成 6/6 盒，再減掉 2/6 盒！",
        explain: "1 ＝ 6/6，6/6 － 2/6 ＝ 4/6 盒（就是 4 個 1/6 盒）！"
      }
    ],

    examFocus: [
      "判斷圖形塗色部分能不能用指定分數表示（必考「沒有平分」的陷阱圖）",
      "單位分數換算：例如「5 個 1/9 是幾分之幾？」、「1 裡面有幾個 1/6？」",
      "1 減去分數的計算：把 1 改寫成 6/6、8/8 再做同分母減法"
    ],

    traps: [
      "看到分成 4 塊塗 1 塊就直接寫 1/4，忘記檢查 4 塊是不是一樣大！",
      "同分母加法把分母也加起來（錯寫成 2/5 + 1/5 = 3/10）。",
      "分子與分母寫反（把「五分之二」錯寫成 5/2）。"
    ]
  };
})();
