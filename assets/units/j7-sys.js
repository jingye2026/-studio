/* ==========================================================================
   國中七年級｜解二元一次聯立方程式（j7-sys）
   重點：加減消去法（配係數、防相減變號陷阱）＋ 代入消去法（整包加括號）
   ========================================================================== */

(function () {
  function fmtTerm(coef, variable, isFirst) {
    if (coef === 0) return "";
    const abs = Math.abs(coef);
    const numStr = abs === 1 ? "" : String(abs);
    if (isFirst) {
      return `${coef < 0 ? "-" : ""}${numStr}${variable}`;
    }
    return ` ${coef < 0 ? "−" : "+"} ${numStr}${variable}`;
  }

  function fmtEq(a, b, c) {
    const lhs = `${fmtTerm(a, "x", true)}${fmtTerm(b, "y", a === 0)}`;
    return `${lhs} = ${c}`;
  }

  const ELIM_PROBLEMS = [
    {
      title: "題型 1｜直接相加消 y",
      badge: "入門",
      tip: "觀察 y 的係數是 +1 和 -1（互為相反數），不用乘倍數，直接按「①' ＋ ②'」就能消掉 y！",
      a1: 1, b1: 1, c1: 9,
      a2: 1, b2: -1, c2: 3
    },
    {
      title: "題型 2｜直接相減消 y",
      badge: "基礎",
      tip: "兩式都有 +2y（同號且係數相同），按「①' － ②'」就能把 y 消掉！",
      a1: 3, b1: 2, c1: 16,
      a2: 1, b2: 2, c2: 8
    },
    {
      title: "題型 3｜單式乘倍數",
      badge: "段考必考",
      tip: "第 ① 式是 +1y、第 ② 式是 -2y。把第 ① 式同乘 2 倍變成 +2y（別忘記右邊的 7 也要乘 2！），再兩式相加！",
      a1: 2, b1: 1, c1: 7,
      a2: 3, b2: -2, c2: 7
    },
    {
      title: "題型 4｜兩式配係數＋相減負號陷阱",
      badge: "進階大魔王",
      tip: "想消 x 可把 ①×3、②×2 都變成 6x；或想消 y 可把 ①×2、②×3 都變成 -6y。相減時請特別留意「減負數＝加正數」！",
      a1: 2, b1: -3, c1: 13,
      a2: 3, b2: -2, c2: 12
    }
  ];

  const SUB_PROBLEMS = [
    {
      title: "題型 A｜標準代入（y = ...）",
      eq1: "y = 2x − 1",
      eq2: "3x + 2y = 12",
      targetVar: "y",
      pack: "2x − 1",
      steps: [
        {
          label: "步驟 1｜把第 ① 式右邊「打包」",
          html: `因為 <span class="math-inline">y = <span style="background:var(--hl-yellow);padding:0 4px;border-radius:4px;">2x − 1</span></span>，代表後面看到 <strong>y</strong> 都可以換成這整包！`
        },
        {
          label: "步驟 2｜整包「加括號」塞進第 ② 式的 y",
          html: `第 ② 式：<span class="math-inline">3x + 2<span style="color:var(--accent);font-weight:900;">(2x − 1)</span> = 12</span><br><small style="color:var(--warn);font-weight:700;">★ 一定要加括號！不然 2 只會乘到 2x，漏乘了 -1！</small>`
        },
        {
          label: "步驟 3｜分配律展開、合併同類項解出 x",
          html: `<span class="math-inline">3x + 4x − 2 = 12</span> → <span class="math-inline">7x = 14</span> → <strong style="color:var(--good);">x = 2</strong>`
        },
        {
          label: "步驟 4｜代回第 ① 式求 y 並驗算",
          html: `把 x = 2 代回 ①：<span class="math-inline">y = 2(2) − 1 = 3</span>。<br>驗算第 ② 式：<span class="math-inline">3(2) + 2(3) = 6 + 6 = 12 ✓</span>，所以解為 <strong style="color:var(--good);">(x, y) = (2, 3)</strong>！`
        }
      ]
    },
    {
      title: "題型 B｜負號分配陷阱（超容易錯！）",
      eq1: "y = x − 3",
      eq2: "2x − 3y = 13",
      targetVar: "y",
      pack: "x − 3",
      steps: [
        {
          label: "步驟 1｜打包 y = (x − 3)",
          html: `第 ① 式已經整理成 <span class="math-inline">y = <span style="background:var(--hl-yellow);padding:0 4px;border-radius:4px;">x − 3</span></span>，準備把第 ② 式裡的 y 換掉。`
        },
        {
          label: "步驟 2｜加括號代入第 ② 式（注意前面是 −3！）",
          html: `<span class="math-inline">2x <span style="color:var(--bad);font-weight:900;">− 3</span><span style="color:var(--accent);font-weight:900;">(x − 3)</span> = 13</span>`
        },
        {
          label: "步驟 3｜分配律展開：小心 −3 × (−3) = +9！",
          html: `<span class="math-inline">2x − 3x <span style="color:var(--bad);font-weight:900;text-decoration:underline;">+ 9</span> = 13</span> → <span class="math-inline">−x = 4</span> → <strong style="color:var(--good);">x = −4</strong><br><small style="color:var(--bad);font-weight:700;">⚠️ 80% 同學會錯寫成 2x − 3x − 9 = 13，忘記 −3 乘上 −3 要變 +9！</small>`
        },
        {
          label: "步驟 4｜代回第 ① 式求 y 並驗算",
          html: `代回 ①：<span class="math-inline">y = (−4) − 3 = −7</span>。<br>驗算 ②：<span class="math-inline">2(−4) − 3(−7) = −8 + 21 = 13 ✓</span>，解為 <strong style="color:var(--good);">(x, y) = (−4, −7)</strong>！`
        }
      ]
    },
    {
      title: "題型 C｜代入 x（x = ...）",
      eq1: "x = 3y + 2",
      eq2: "2x − 5y = 7",
      targetVar: "x",
      pack: "3y + 2",
      steps: [
        {
          label: "步驟 1｜誰的係數是 1，就打包誰！",
          html: `這題第 ① 式已經寫好 <span class="math-inline">x = <span style="background:var(--hl-yellow);padding:0 4px;border-radius:4px;">3y + 2</span></span>，直接替換第 ② 式裡的 <strong>x</strong>！`
        },
        {
          label: "步驟 2｜整包加括號代入第 ② 式",
          html: `<span class="math-inline">2<span style="color:var(--accent);font-weight:900;">(3y + 2)</span> − 5y = 7</span>`
        },
        {
          label: "步驟 3｜展開化簡，直接解出 y",
          html: `<span class="math-inline">6y + 4 − 5y = 7</span> → <span class="math-inline">y + 4 = 7</span> → <strong style="color:var(--good);">y = 3</strong>`
        },
        {
          label: "步驟 4｜代回第 ① 式求 x 並驗算",
          html: `代回 ①：<span class="math-inline">x = 3(3) + 2 = 11</span>。<br>驗算 ②：<span class="math-inline">2(11) − 5(3) = 22 − 15 = 7 ✓</span>，解為 <strong style="color:var(--good);">(x, y) = (11, 3)</strong>！`
        }
      ]
    }
  ];

  window.MATH_UNITS["j7-sys"] = {
    scenarioHTML: `
      <p style="margin:0;">
        一個方程式裡有兩個未知數（x 和 y），就像兩條線同時打結，單看一條算不出答案。<br>
        國中解聯立方程式的核心只有一個目標：<strong>「想辦法先把其中一個未知數消掉，變回國一上學過的一元一次方程式！」</strong><br>
        下面我們直接動手演練最常用的兩大絕招：<strong>加減消去法</strong>與<strong>代入消去法</strong>。
      </p>
    `,
    labSubtitle: "親手配係數、決定兩式相加或相減，看清楚每一步消元與變號過程",

    mountLab(container) {
      let activeTab = "elim";

      // Tab 1（加減消去法）狀態
      let probIdx = 0;
      let k1 = 1;
      let k2 = 1;
      let chosenOp = null; // "add" | "sub" | null
      let solvedStage = 0; // 0: 未合併, 1: 已消元, 2: 解出第一未知數, 3: 代回並驗算

      // Tab 2（代入消去法）狀態
      let subIdx = 0;
      let subStep = 1;

      function resetElim(newIdx) {
        probIdx = newIdx;
        k1 = 1;
        k2 = 1;
        chosenOp = null;
        solvedStage = 0;
      }

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "elim" ? "active" : ""}" data-tab="elim">⚖️ 絕招一：加減消去法（配係數）</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "sub" ? "active" : ""}" data-tab="sub">📦 絕招二：代入消去法（加括號）</button>
          </div>
          <div class="lab-stage" id="sys-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((btn) => {
          btn.addEventListener("click", () => {
            activeTab = btn.getAttribute("data-tab");
            render();
          });
        });

        const stage = container.querySelector("#sys-stage");
        if (activeTab === "elim") renderElimTab(stage);
        else renderSubTab(stage);
      }

      function renderElimTab(stage) {
        const p = ELIM_PROBLEMS[probIdx];
        const A1 = p.a1 * k1, B1 = p.b1 * k1, C1 = p.c1 * k1;
        const A2 = p.a2 * k2, B2 = p.b2 * k2, C2 = p.c2 * k2;

        // 檢查相加或相減結果
        let combineHTML = "";
        if (chosenOp) {
          const isAdd = chosenOp === "add";
          const resA = isAdd ? A1 + A2 : A1 - A2;
          const resB = isAdd ? B1 + B2 : B1 - B2;
          const resC = isAdd ? C1 + C2 : C1 - C2;
          const opSym = isAdd ? "＋" : "－";

          if (resA !== 0 && resB !== 0) {
            combineHTML = `
              <div class="lab-feedback warn">
                <strong>🤔 目前還消不掉喔！</strong><br>
                ①' ${opSym} ②' 得到 <span class="math-inline">${fmtEq(resA, resB, resC)}</span>，x 和 y 都還在！<br>
                👉 請先調整上方「同乘倍數」，讓 <strong>x 的數字一樣</strong>，或讓 <strong>y 的數字一樣（或互為相反數）</strong>，再按相加／相減！
              </div>
            `;
          } else {
            const elimVar = resA === 0 ? "x" : "y";
            const remVar = resA === 0 ? "y" : "x";
            const remCoef = resA === 0 ? resB : resA;
            const remVal = resC / remCoef;

            // 反推另一個未知數
            let otherVal;
            if (remVar === "x") {
              otherVal = (p.c1 - p.a1 * remVal) / p.b1;
            } else {
              otherVal = (p.c1 - p.b1 * remVal) / p.a1;
            }
            const xVal = remVar === "x" ? remVal : otherVal;
            const yVal = remVar === "y" ? remVal : otherVal;

            // 相減且第二式有負係數時，顯示變號警示
            const hasNegSubTrap = !isAdd && (A2 < 0 || B2 < 0 || C2 < 0);

            combineHTML = `
              <div class="lab-feedback good">
                <div style="font-weight:800;margin-bottom:6px;">🎯 成功消掉 ${elimVar}！（①' ${opSym} ②'）</div>
                ${hasNegSubTrap ? `
                  <div style="background:var(--bad-bg);color:var(--bad);border:1.4px solid var(--bad);border-radius:8px;padding:8px 10px;margin-bottom:8px;font-size:0.9rem;">
                    <strong>⚠️ 變號雷區檢查：</strong>做減法時，減掉一個負數要變成「加正數」！<br>
                    x 項：(${A1}) − (${A2}) = <strong>${resA}</strong>；
                    y 項：(${B1}) − (${B2}) = <strong>${resB}</strong>；
                    常數：(${C1}) − (${C2}) = <strong>${resC}</strong>
                  </div>
                ` : ""}
                <div style="font-family:var(--font-mono);font-size:1.1rem;font-weight:800;margin-bottom:10px;">
                  剩下一元一次方程式：${remCoef}${remVar} = ${resC}
                </div>

                ${solvedStage < 2 ? `
                  <button type="button" class="btn btn-primary btn-sm" id="btn-solve-1">下一步：解出 ${remVar} →</button>
                ` : `
                  <div style="margin-bottom:8px;">
                    <strong>▶ 解出 ${remVar}：</strong>
                    <span class="math-inline">${remVar} = ${resC} ÷ (${remCoef}) = ${remVal}</span>
                  </div>
                  ${solvedStage < 3 ? `
                    <button type="button" class="btn btn-accent btn-sm" id="btn-solve-2">下一步：代回原式求 ${elimVar} 並驗算 →</button>
                  ` : `
                    <div style="padding-top:8px;border-top:1.4px dashed var(--good);">
                      <div><strong>▶ 代回原第 ① 式（${fmtEq(p.a1, p.b1, p.c1)}）：</strong>求出 <span class="math-inline">${elimVar} = ${otherVal}</span></div>
                      <div style="margin-top:6px;">
                        <strong>▶ 驗算（強烈養成習慣！）：</strong><br>
                        ① ${p.a1}(${xVal}) ${p.b1 >= 0 ? "+" : "−"} ${Math.abs(p.b1)}(${yVal}) = ${p.a1 * xVal + p.b1 * yVal} ＝ ${p.c1} ✓<br>
                        ② ${p.a2}(${xVal}) ${p.b2 >= 0 ? "+" : "−"} ${Math.abs(p.b2)}(${yVal}) = ${p.a2 * xVal + p.b2 * yVal} ＝ ${p.c2} ✓
                      </div>
                      <div style="margin-top:8px;font-size:1.08rem;font-weight:900;color:var(--good);">
                        🎉 完成！聯立方程式的解為 x = ${xVal}，y = ${yVal}
                      </div>
                    </div>
                  `}
                `}
              </div>
            `;
          }
        }

        stage.innerHTML = `
          <div class="lab-controls">
            ${ELIM_PROBLEMS.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === probIdx ? "active" : ""}" data-prob="${i}">
                ${item.title}
              </button>
            `).join("")}
          </div>

          <div style="font-size:0.9rem;color:var(--ink-soft);margin-bottom:12px;">
            💡 <strong>思考引導：</strong>${p.tip}
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;">
            <!-- 左：原式與調整倍數 -->
            <div style="background:var(--surface);border:1.6px solid var(--border-soft);border-radius:12px;padding:14px;">
              <div style="font-weight:800;margin-bottom:10px;">步驟 1：選擇兩式各要「同乘幾倍」</div>

              <div style="margin-bottom:12px;padding:10px;border-radius:10px;background:var(--surface-alt);">
                <div style="font-family:var(--font-mono);font-size:1.05rem;font-weight:800;">① ${fmtEq(p.a1, p.b1, p.c1)}</div>
                <div style="margin-top:6px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <span style="font-size:0.84rem;color:var(--ink-soft);">① 同乘：</span>
                  ${[1, 2, 3, 4].map((m) => `
                    <button type="button" class="btn btn-sm ${k1 === m ? "active" : ""}" data-k1="${m}">×${m}</button>
                  `).join("")}
                </div>
              </div>

              <div style="padding:10px;border-radius:10px;background:var(--surface-alt);">
                <div style="font-family:var(--font-mono);font-size:1.05rem;font-weight:800;">② ${fmtEq(p.a2, p.b2, p.c2)}</div>
                <div style="margin-top:6px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <span style="font-size:0.84rem;color:var(--ink-soft);">② 同乘：</span>
                  ${[1, 2, 3, 4].map((m) => `
                    <button type="button" class="btn btn-sm ${k2 === m ? "active" : ""}" data-k2="${m}">×${m}</button>
                  `).join("")}
                </div>
              </div>
            </div>

            <!-- 右：倍數展開後的對齊式 + 相加相減按鈕 -->
            <div style="background:var(--surface);border:1.6px solid var(--border-soft);border-radius:12px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <div style="font-weight:800;margin-bottom:10px;">步驟 2：檢查對齊後，決定相加或相減</div>
                <div style="font-family:var(--font-mono);font-size:1.12rem;line-height:2;padding:10px 14px;border-radius:10px;background:var(--surface-tint);border:1.5px solid var(--border-soft);">
                  <div>①' ${fmtEq(A1, B1, C1)} ${k1 > 1 ? `<span style="font-size:0.8rem;color:var(--accent);">(①×${k1})</span>` : ""}</div>
                  <div style="border-bottom:2px solid var(--border);padding-bottom:4px;">②' ${fmtEq(A2, B2, C2)} ${k2 > 1 ? `<span style="font-size:0.8rem;color:var(--accent);">(②×${k2})</span>` : ""}</div>
                </div>
                <div style="font-size:0.82rem;color:var(--ink-muted);margin-top:6px;">
                  口訣：係數<strong>同號用相減</strong>（例如 +2y 和 +2y）、<strong>異號用相加</strong>（例如 +2y 和 -2y）！
                </div>
              </div>

              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
                <button type="button" class="btn btn-primary ${chosenOp === "add" ? "active" : ""}" id="btn-op-add">①' ＋ ②'（相加）</button>
                <button type="button" class="btn btn-primary ${chosenOp === "sub" ? "active" : ""}" id="btn-op-sub">①' － ②'（相減）</button>
              </div>
            </div>
          </div>

          ${combineHTML}
        `;

        stage.querySelectorAll("[data-prob]").forEach((b) => {
          b.addEventListener("click", () => {
            resetElim(Number(b.getAttribute("data-prob")));
            renderElimTab(stage);
          });
        });
        stage.querySelectorAll("[data-k1]").forEach((b) => {
          b.addEventListener("click", () => {
            k1 = Number(b.getAttribute("data-k1"));
            chosenOp = null;
            solvedStage = 0;
            renderElimTab(stage);
          });
        });
        stage.querySelectorAll("[data-k2]").forEach((b) => {
          b.addEventListener("click", () => {
            k2 = Number(b.getAttribute("data-k2"));
            chosenOp = null;
            solvedStage = 0;
            renderElimTab(stage);
          });
        });
        stage.querySelector("#btn-op-add").addEventListener("click", () => {
          chosenOp = "add";
          solvedStage = 1;
          renderElimTab(stage);
        });
        stage.querySelector("#btn-op-sub").addEventListener("click", () => {
          chosenOp = "sub";
          solvedStage = 1;
          renderElimTab(stage);
        });
        const s1 = stage.querySelector("#btn-solve-1");
        if (s1) s1.addEventListener("click", () => { solvedStage = 2; renderElimTab(stage); });
        const s2 = stage.querySelector("#btn-solve-2");
        if (s2) s2.addEventListener("click", () => { solvedStage = 3; renderElimTab(stage); });
      }

      function renderSubTab(stage) {
        const p = SUB_PROBLEMS[subIdx];
        stage.innerHTML = `
          <div class="lab-controls">
            ${SUB_PROBLEMS.map((item, i) => `
              <button type="button" class="btn btn-sm ${i === subIdx ? "active" : ""}" data-sub="${i}">${item.title}</button>
            `).join("")}
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:12px;padding:14px 18px;margin-bottom:14px;font-family:var(--font-mono);font-size:1.15rem;font-weight:800;">
            <div>① ${p.eq1}</div>
            <div>② ${p.eq2}</div>
          </div>

          <div style="display:grid;gap:10px;">
            ${p.steps.slice(0, subStep).map((st, idx) => `
              <div style="background:var(--surface);border:1.6px solid ${idx === subStep - 1 ? "var(--accent)" : "var(--border-soft)"};border-radius:11px;padding:12px 14px;">
                <div style="font-weight:800;color:var(--accent);margin-bottom:4px;">${st.label}</div>
                <div>${st.html}</div>
              </div>
            `).join("")}
          </div>

          <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;">
            ${subStep < p.steps.length
              ? `<button type="button" class="btn btn-primary" id="sub-next">顯示下一步（${subStep + 1} / ${p.steps.length}）→</button>`
              : `<button type="button" class="btn btn-soft" id="sub-reset">從步驟 1 再看一次</button>`
            }
          </div>
        `;

        stage.querySelectorAll("[data-sub]").forEach((b) => {
          b.addEventListener("click", () => {
            subIdx = Number(b.getAttribute("data-sub"));
            subStep = 1;
            renderSubTab(stage);
          });
        });
        const nextBtn = stage.querySelector("#sub-next");
        if (nextBtn) nextBtn.addEventListener("click", () => { subStep++; renderSubTab(stage); });
        const resetBtn = stage.querySelector("#sub-reset");
        if (resetBtn) resetBtn.addEventListener("click", () => { subStep = 1; renderSubTab(stage); });
      }

      render();
    },

    principles: [
      `<strong>先挑方法，事半功倍</strong>：有一式已寫成「x = ...」或「y = ...」（或某未知數係數是 1）→ 優先用<strong>代入消去法</strong>；兩式 x、y 都排在左邊對齊 → 優先用<strong>加減消去法</strong>。`,
      `<strong>加減消去法三部曲</strong>：① 把想消掉的未知數配成最小公倍數（<strong>等號左右每一項都要同乘！</strong>）→ ② <strong>同號相減、異號相加</strong> → ③ 解出一個未知數後代回原式求另一個。`,
      `<strong>代入消去法防雷重點</strong>：整包代入時<strong>一定要加括號</strong>，遇到括號外面是負數（例如 −3(x − 3)），分配進去時每一項都要變號！`,
      `<strong>考場必勝習慣：花 5 秒驗算</strong>：把算出來的 x、y 代回原本的 ① 式和 ② 式，兩條都成立就代表 100% 滿分！`
    ],

    keyTakeawayHTML: `
      核心目標就是<strong>「二元變一元」</strong>：<br>
      加減消去法 → <strong>每一項都要乘、同號相減、異號相加</strong><br>
      代入消去法 → <strong>整包加括號、負號分配全變號</strong>
    `,

    quizzes: [
      {
        type: "input",
        question: `解聯立方程式：<span class="math-inline">x + y = 10</span> 且 <span class="math-inline">x − y = 4</span>，請問 <strong>x</strong> 等於多少？`,
        placeholder: "輸入 x 的值",
        answer: ["7"],
        hint: "兩式直接相加：(x + y) + (x − y) = 10 + 4 → 2x = 14！",
        explain: "兩式相加消掉 y，得到 2x = 14，所以 x = 7（代回得 y = 3）。"
      },
      {
        type: "input",
        question: `解聯立方程式：<span class="math-inline">2x + y = 11</span> 且 <span class="math-inline">3x − 2y = 6</span>，請問 <strong>x</strong> 等於多少？`,
        placeholder: "輸入 x 的值",
        answer: ["4"],
        hint: "把第 ① 式整條同乘 2 倍變成 4x + 2y = 22，再跟第 ② 式相加消掉 y！",
        wrongExplain: "檢查一下第 ① 式同乘 2 時，右邊的 11 有沒有一起乘 2 變成 22？",
        explain: "①×2 得 4x + 2y = 22，與 ② 相加得 7x = 28 → x = 4（代回得 y = 3）。"
      },
      {
        type: "mcq",
        question: `用代入消去法解 <span class="math-inline">y = x − 2</span> 與 <span class="math-inline">5x − 2y = 10</span>，代入後正確的展開式是哪一個？`,
        options: [
          "5x − 2x − 4 = 10",
          "5x − 2x + 4 = 10",
          "5x − 2x − 2 = 10",
          "5x + 2x − 4 = 10"
        ],
        answer: 1,
        hint: "先加括號寫成 5x − 2(x − 2) = 10，再把 −2 分配乘進括號裡的每一項！",
        wrongExplain: "小心分配律！−2 × (−2) 是 +4，不是 −4 也不是 −2 喔！",
        explain: "5x − 2(x − 2) = 5x − 2x + 4 = 10，負負得正變成 +4！"
      }
    ],

    examFocus: [
      "基本計算題：係數為整數的加減消去法與代入消去法（幾乎每次段考必出 3～5 題）",
      "先化簡再聯立：含分數或小數係數（先通分去分母，再配係數消元）",
      "應用問題列式求解：雞兔同籠、買東西找錢、年齡與順逆流問題"
    ],

    traps: [
      "同乘倍數時「只乘了左邊的 x、y，忘記乘等號右邊的常數項」！（頭號粗心錯法）",
      "兩式相減時遇到負號忘記變號（例如 3y − (−2y) 錯算成 y，其實是 5y！）",
      "代入消去法忘記加括號，導致前面係數或負號沒有分配到第二項。"
    ],

    examDrills: [
      {
        isCap: true,
        source: "113 年國中教育會考 第 3 題（正式原題）",
        trapTag: "代入負數加括號：−3(−3x) = +9x",
        question: `若二元一次聯立方程式 <span class="math-inline">5x − 3y = 28</span> 且 <span class="math-inline">y = −3x</span> 的解為 <span class="math-inline">x = a</span>、<span class="math-inline">y = b</span>，則 <strong>a + b</strong> 之值為何？`,
        options: [
          "−28",
          "−14",
          "−4",
          "14"
        ],
        answer: 2,
        optionTraps: {
          0: "算錯符號囉！把 y = (−3x) 加括號代進第 ① 式：5x − 3(−3x) = 28 → 5x + 9x = 28，先解出 x = 2 再求 y！",
          1: "計算或正負號有誤！記得算出 x = 2、y = −6 後，題目問的是 a + b = 2 + (−6) = −4。",
          3: "💥 完美命中 113 會考官方設計的誘答選項！你把 5x − 3(−3x) = 28 漏掉負負得正、錯寫成 5x − 9x = 28 → x = −7、y = 21 → a + b = 14！一定要記住 −3 × (−3x) = +9x！"
        },
        correctNote: "避開 113 會考官方負號誘答選項，考場穩拿第 3 題！",
        solution: `① 將 <span class="math-inline">y = (−3x)</span> 加括號代入第 ① 式：<br><span class="math-inline">5x − 3(−3x) = 28</span> ⇒ <span class="math-inline">5x + 9x = 28</span>（負負得正！）<br>② <span class="math-inline">14x = 28</span> ⇒ <strong>a = x = 2</strong><br>③ 代回求 b：<span class="math-inline">b = y = −3(2) = −6</span><br>④ 所求 <span class="math-inline">a + b = 2 + (−6) = −4</span>，故選 <strong>(C)</strong>。`
      },
      {
        isCap: true,
        source: "110 年國中教育會考 第 3 題（正式原題）",
        trapTag: "看清楚最後問的是「a + b」而非單一解",
        question: `若二元一次聯立方程式 <span class="math-inline">x = 4y</span> 且 <span class="math-inline">6y − x = 10</span> 的解為 <span class="math-inline">x = a</span>、<span class="math-inline">y = b</span>，則 <strong>a + b</strong> 之值為何？`,
        options: [
          "−15",
          "−3",
          "5",
          "25"
        ],
        answer: 3,
        optionTraps: {
          0: "正負號或減法順序弄反囉！6y − 4y = 2y = 10 ⇒ y = 5，x = 4(5) = 20，兩者都是正數！",
          1: "代入消去時把 x = 4y 放錯位置了！把第 ② 式的 x 換成 4y：6y − 4y = 10 ⇒ y = 5！",
          2: "💥 考場最痛的粗心雷！你正確算出 y = 5 就急著選 (C)，但題目問的是「a + b」（x + y = 20 + 5 = 25），不是只問 y！"
        },
        correctNote: "不只算對聯立解，也仔細看完題目最後問的 a + b！",
        solution: `① 將 <span class="math-inline">x = 4y</span> 代入 <span class="math-inline">6y − x = 10</span>：<br><span class="math-inline">6y − 4y = 10</span> ⇒ <span class="math-inline">2y = 10</span> ⇒ <strong>b = y = 5</strong><br>② 代回求 a：<span class="math-inline">a = x = 4 × 5 = 20</span><br>③ 題目求 <span class="math-inline">a + b = 20 + 5 = 25</span>，故選 <strong>(D)</strong>。`
      }
    ]
  };
})();
