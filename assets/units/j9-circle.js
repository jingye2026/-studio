/* ==========================================================================
   國中九年級｜圓心角、圓周角與切線段計算（j9-circle）
   清爽視覺版：可拉動弧度圓盤 SVG（圓心角/圓周角/直徑直角/圓內接四邊形）
             ＋ 弦心距＆切線直角三角形畢氏定理板
   ========================================================================== */

(function () {
  function renderCircleAngleSVG(arcDeg, showQuad) {
    const cx = 165, cy = 132, r = 96;
    // 弧 AB 放在圓的下方（以 90° 為中心對稱展開）
    const halfRad = (arcDeg / 2) * (Math.PI / 180);
    const aAng = Math.PI / 2 + halfRad;
    const bAng = Math.PI / 2 - halfRad;
    const Ax = cx + r * Math.cos(aAng), Ay = cy + r * Math.sin(aAng);
    const Bx = cx + r * Math.cos(bAng), By = cy + r * Math.sin(bAng);

    // 圓周點 P 在上方偏左（固定 -72°）
    const pAng = -72 * (Math.PI / 180);
    const Px = cx + r * Math.cos(pAng), Py = cy + r * Math.sin(pAng);

    // 圓內接四邊形點 Q 在劣弧 AB 中點（90°）
    const Qx = cx, Qy = cy + r;
    const largeArc = arcDeg > 180 ? 1 : 0;

    const inscribed = arcDeg / 2;
    const oppAngle = 180 - inscribed;

    return `
      <svg viewBox="0 0 330 264" style="width:100%;max-width:340px;height:auto;display:block;margin:0 auto;" role="img" aria-label="圓心角與圓周角互動圓盤">
        <!-- 圓周 -->
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--surface-alt)" stroke="var(--border)" stroke-width="2.2"/>

        <!-- 高亮弧 AB -->
        <path d="M ${Bx.toFixed(1)} ${By.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${Ax.toFixed(1)} ${Ay.toFixed(1)}"
              fill="none" stroke="var(--elem-color)" stroke-width="5.5" stroke-linecap="round"/>

        <!-- 圓心角 ∠AOB -->
        <line x1="${cx}" y1="${cy}" x2="${Ax.toFixed(1)}" y2="${Ay.toFixed(1)}" stroke="var(--accent)" stroke-width="2.4"/>
        <line x1="${cx}" y1="${cy}" x2="${Bx.toFixed(1)}" y2="${By.toFixed(1)}" stroke="var(--accent)" stroke-width="2.4"/>

        <!-- 圓周角 ∠APB -->
        <line x1="${Px.toFixed(1)}" y1="${Py.toFixed(1)}" x2="${Ax.toFixed(1)}" y2="${Ay.toFixed(1)}" stroke="var(--good)" stroke-width="2.4"/>
        <line x1="${Px.toFixed(1)}" y1="${Py.toFixed(1)}" x2="${Bx.toFixed(1)}" y2="${By.toFixed(1)}" stroke="var(--good)" stroke-width="2.4"/>

        ${showQuad ? `
          <!-- 圓內接四邊形對角 Q -->
          <line x1="${Qx}" y1="${Qy}" x2="${Ax.toFixed(1)}" y2="${Ay.toFixed(1)}" stroke="var(--purple)" stroke-width="2.4" stroke-dasharray="5 3"/>
          <line x1="${Qx}" y1="${Qy}" x2="${Bx.toFixed(1)}" y2="${By.toFixed(1)}" stroke="var(--purple)" stroke-width="2.4" stroke-dasharray="5 3"/>
          <circle cx="${Qx}" cy="${Qy}" r="5.5" fill="var(--purple)"/>
          <text x="${Qx}" y="${Qy + 18}" text-anchor="middle" font-size="12.5" font-weight="900" fill="var(--purple)">Q (∠Q = ${oppAngle}°)</text>
        ` : `
          <text x="${cx}" y="${cy + r + 20}" text-anchor="middle" font-size="13" font-weight="900" fill="var(--elem-color)">弧 AB = ${arcDeg}°</text>
        `}

        <!-- 點 O, A, B, P -->
        <circle cx="${cx}" cy="${cy}" r="5" fill="var(--accent)"/>
        <text x="${cx + 10}" y="${cy - 8}" font-size="12.5" font-weight="900" fill="var(--accent)">O (${arcDeg}°)</text>

        <circle cx="${Px.toFixed(1)}" cy="${Py.toFixed(1)}" r="5.5" fill="var(--good)"/>
        <text x="${(Px + 12).toFixed(1)}" y="${(Py - 10).toFixed(1)}" font-size="12.5" font-weight="900" fill="var(--good)">P (${inscribed}°${inscribed === 90 ? " 直角！" : ""})</text>

        <circle cx="${Ax.toFixed(1)}" cy="${Ay.toFixed(1)}" r="4.5" fill="var(--border)"/>
        <text x="${(Ax - 14).toFixed(1)}" y="${(Ay + 10).toFixed(1)}" font-size="13" font-weight="900" fill="var(--ink)">A</text>

        <circle cx="${Bx.toFixed(1)}" cy="${By.toFixed(1)}" r="4.5" fill="var(--border)"/>
        <text x="${(Bx + 14).toFixed(1)}" y="${(By + 10).toFixed(1)}" font-size="13" font-weight="900" fill="var(--ink)">B</text>
      </svg>
    `;
  }

  function renderChordSVG(r, d, half) {
    const cx = 155, cy = 116, R = 84;
    const dy = (d / r) * R;
    const dx = Math.sqrt(R * R - dy * dy);
    const my = cy + dy;
    return `
      <svg viewBox="0 0 310 232" style="width:100%;max-width:320px;height:auto;display:block;margin:0 auto;" role="img" aria-label="弦心距與半弦直角三角形圖">
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="var(--surface-alt)" stroke="var(--border)" stroke-width="2.2"/>
        <!-- 直角三角形 O-M-B 高亮 -->
        <polygon points="${cx},${cy} ${cx},${my.toFixed(1)} ${(cx + dx).toFixed(1)},${my.toFixed(1)}" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.2"/>
        <!-- 整條弦 AB -->
        <line x1="${(cx - dx).toFixed(1)}" y1="${my.toFixed(1)}" x2="${(cx + dx).toFixed(1)}" y2="${my.toFixed(1)}" stroke="var(--bad)" stroke-width="3.2"/>
        <!-- 直角記號 -->
        <rect x="${cx}" y="${(my - 11).toFixed(1)}" width="11" height="11" fill="none" stroke="var(--accent)" stroke-width="1.8"/>

        <circle cx="${cx}" cy="${cy}" r="4.5" fill="var(--accent)"/>
        <text x="${cx}" y="${cy - 10}" text-anchor="middle" font-size="13" font-weight="900" fill="var(--ink)">O</text>
        <text x="${(cx - 22).toFixed(1)}" y="${((cy + my) / 2 + 4).toFixed(1)}" font-size="12" font-weight="900" fill="var(--accent)">d=${d}</text>
        <text x="${(cx + dx / 2 + 16).toFixed(1)}" y="${((cy + my) / 2 - 4).toFixed(1)}" font-size="12" font-weight="900" fill="var(--accent)">r=${r}</text>
        <text x="${(cx + dx / 2).toFixed(1)}" y="${(my + 18).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="900" fill="var(--bad)">半弦=${half}</text>
        <text x="${(cx - dx / 2).toFixed(1)}" y="${(my + 18).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="900" fill="var(--bad)">半弦=${half}</text>
        <text x="${cx}" y="220" text-anchor="middle" font-size="13" font-weight="900" fill="var(--good)">整條弦 AB = ${half} × 2 = ${half * 2}！</text>
      </svg>
    `;
  }

  function renderTangentSVG(r, op, tan) {
    return `
      <svg viewBox="0 0 340 210" style="width:100%;max-width:350px;height:auto;display:block;margin:0 auto;" role="img" aria-label="圓外一點作兩切線段直角三角形圖">
        <circle cx="104" cy="105" r="64" fill="var(--surface-alt)" stroke="var(--border)" stroke-width="2.2"/>
        <!-- 直角三角形 O-A-P 高亮 -->
        <polygon points="104,105 136,49 286,105" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.2"/>
        <!-- 兩條等長切線段 PA, PB -->
        <line x1="136" y1="49" x2="286" y2="105" stroke="var(--good)" stroke-width="3.2"/>
        <line x1="136" y1="161" x2="286" y2="105" stroke="var(--good)" stroke-width="3.2"/>
        <line x1="104" y1="105" x2="136" y2="161" stroke="var(--border-soft)" stroke-width="1.8" stroke-dasharray="4 3"/>

        <circle cx="104" cy="105" r="4.5" fill="var(--accent)"/>
        <circle cx="136" cy="49" r="4.5" fill="var(--bad)"/>
        <circle cx="136" cy="161" r="4.5" fill="var(--bad)"/>
        <circle cx="286" cy="105" r="5" fill="var(--good)"/>

        <text x="90" y="109" font-size="13" font-weight="900" fill="var(--ink)">O</text>
        <text x="132" y="38" text-anchor="middle" font-size="12.5" font-weight="900" fill="var(--bad)">A (90°)</text>
        <text x="132" y="180" text-anchor="middle" font-size="12.5" font-weight="900" fill="var(--bad)">B (90°)</text>
        <text x="298" y="109" font-size="13.5" font-weight="900" fill="var(--good)">P</text>

        <text x="108" y="75" font-size="12" font-weight="900" fill="var(--accent)">r=${r}</text>
        <text x="195" y="122" text-anchor="middle" font-size="12" font-weight="900" fill="var(--accent)">斜邊 OP=${op}</text>
        <text x="220" y="68" text-anchor="middle" font-size="12.5" font-weight="900" fill="var(--good)">PA = ${tan}</text>
        <text x="220" y="152" text-anchor="middle" font-size="12.5" font-weight="900" fill="var(--good)">PB = ${tan}</text>
      </svg>
    `;
  }

  window.MATH_UNITS["j9-circle"] = {
    scenarioHTML: `
      <p style="margin:0;">
        國三「圓形」單元的計算其實都圍繞在兩個超強核心：<br>
        ① <strong>算角度</strong>：盯緊「圓心角＝弧度、圓周角＝弧度的一半、圓內接四邊形對角加起來 180°」；<br>
        ② <strong>算長度</strong>：看到<strong>弦心距</strong>或<strong>切線</strong>，立刻畫出直角三角形套<strong>畢氏定理</strong>（弦心距別忘了最後 × 2！）。
      </p>
    `,
    labSubtitle: "拖動弧度觀察圓心角與圓周角變化，再演練弦心距與切線的直角三角形計算",

    mountLab(container) {
      let activeTab = "angles";
      // Tab 1
      let arcDeg = 100;
      let showQuad = false;
      // Tab 2
      let segMode = "chord"; // "chord" | "tangent"
      let chordIdx = 2; // 預設 5-12-13
      let tanIdx = 0;

      const CHORDS = [
        { r: 5, d: 3, half: 4 },
        { r: 10, d: 6, half: 8 },
        { r: 13, d: 5, half: 12 }
      ];
      const TANGENTS = [
        { r: 5, op: 13, tan: 12 },
        { r: 6, op: 10, tan: 8 },
        { r: 8, op: 17, tan: 15 }
      ];

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "angles" ? "active" : ""}" data-tab="angles">⭕ 實驗一：圓心角・圓周角・內接四邊形</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "segments" ? "active" : ""}" data-tab="segments">📐 實驗二：弦心距＆切線（畢氏定理）</button>
          </div>
          <div class="lab-stage" id="cir-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((b) => {
          b.addEventListener("click", () => { activeTab = b.getAttribute("data-tab"); render(); });
        });
        const stage = container.querySelector("#cir-stage");
        if (activeTab === "angles") renderAngles(stage);
        else renderSegments(stage);
      }

      function renderAngles(stage) {
        const pDeg = arcDeg / 2;
        const qDeg = 180 - pDeg;

        stage.innerHTML = `
          <div class="lab-controls">
            <div class="control-group">
              <label style="color:var(--elem-color);">弧 AB 度數：<strong>${arcDeg}°</strong></label>
              <input id="cir-arc" type="range" min="40" max="200" step="10" value="${arcDeg}">
            </div>
            <button type="button" class="btn btn-sm ${arcDeg === 180 ? "active" : ""}" id="btn-diam">⭐ 設為 180°（直徑對直角！）</button>
            <button type="button" class="btn btn-sm ${showQuad ? "active" : ""}" id="btn-quad">
              ${showQuad ? "✓ 已顯示內接四邊形" : "＋ 加上對角 Q（內接四邊形）"}
            </button>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px;align-items:center;">
            <div style="background:var(--surface);border:1.8px solid var(--border);border-radius:12px;padding:10px;">
              ${renderCircleAngleSVG(arcDeg, showQuad)}
            </div>
            <div style="display:grid;gap:10px;">
              <div style="background:var(--surface);border:1.6px solid var(--border-soft);border-radius:11px;padding:12px 14px;">
                <div style="color:var(--elem-color);font-weight:900;">● 所對弧 AB ＝ ${arcDeg}°</div>
                <div style="color:var(--accent);font-weight:900;">● 圓心角 ∠AOB ＝ 弧 AB ＝ ${arcDeg}°</div>
                <div style="color:var(--good);font-weight:900;">● 圓周角 ∠APB ＝ 弧 AB ÷ 2 ＝ ${pDeg}°</div>
                ${showQuad ? `<div style="color:var(--purple);font-weight:900;margin-top:4px;padding-top:4px;border-top:1px dashed var(--border-soft);">● 對角 ∠AQB ＝ 180° − ${pDeg}° ＝ ${qDeg}°（對角互補！）</div>` : ""}
              </div>
              <div class="lab-feedback ${arcDeg === 180 ? "good" : ""}" style="margin-top:0;">
                ${arcDeg === 180
                  ? `🌟 <strong>會考神級必背性質：</strong>當 AB 是直徑（半圓弧 = 180°）時，所對圓周角 ∠APB 永遠等於 <strong>90° 直角</strong>！`
                  : `💡 記住口訣：<strong>圓心角 ＝ 弧度、圓周角 ＝ 一半弧度</strong>；切到「180°」可秒看直徑對直角！`
                }
              </div>
            </div>
          </div>
        `;

        stage.querySelector("#cir-arc").addEventListener("input", (e) => { arcDeg = Number(e.target.value); renderAngles(stage); });
        stage.querySelector("#btn-diam").addEventListener("click", () => { arcDeg = 180; renderAngles(stage); });
        stage.querySelector("#btn-quad").addEventListener("click", () => { showQuad = !showQuad; renderAngles(stage); });
      }

      function renderSegments(stage) {
        const ch = CHORDS[chordIdx];
        const tn = TANGENTS[tanIdx];

        stage.innerHTML = `
          <div class="lab-controls">
            <div class="control-group">
              <label>模式</label>
              <button type="button" class="btn btn-sm ${segMode === "chord" ? "active" : ""}" data-sm="chord">弦心距求弦長（記得 × 2！）</button>
              <button type="button" class="btn btn-sm ${segMode === "tangent" ? "active" : ""}" data-sm="tangent">圓外切線段長（半徑 ⊥ 切線）</button>
            </div>
            ${segMode === "chord"
              ? CHORDS.map((c, i) => `<button type="button" class="btn btn-sm ${i === chordIdx ? "active" : ""}" data-ci="${i}">r=${c.r}, d=${c.d}</button>`).join("")
              : TANGENTS.map((t, i) => `<button type="button" class="btn btn-sm ${i === tanIdx ? "active" : ""}" data-ti="${i}">r=${t.r}, OP=${t.op}</button>`).join("")
            }
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;align-items:center;">
            <div style="background:var(--surface);border:1.8px solid var(--border);border-radius:12px;padding:10px;">
              ${segMode === "chord" ? renderChordSVG(ch.r, ch.d, ch.half) : renderTangentSVG(tn.r, tn.op, tn.tan)}
            </div>
            <div>
              ${segMode === "chord" ? `
                <div class="lab-feedback good" style="margin-top:0;">
                  <strong>步驟 1｜弦心距垂直平分弦 → 找直角三角形</strong><br>
                  斜邊 = 半徑 ${ch.r}，一股 = 弦心距 ${ch.d}<br>
                  半弦 = √(${ch.r}² − ${ch.d}²) = √${ch.r * ch.r - ch.d * ch.d} = <strong>${ch.half}</strong><br><br>
                  <strong style="color:var(--bad);">步驟 2｜🚨 千萬別忘記乘以 2！</strong><br>
                  整條弦 AB = ${ch.half} × 2 = <strong style="font-size:1.15rem;">${ch.half * 2}</strong>！
                </div>
              ` : `
                <div class="lab-feedback good" style="margin-top:0;">
                  <strong>關鍵性質：① 半徑 ⊥ 切線（∠OAP = 90°）；② 兩切線等長（PA = PB）</strong><br><br>
                  斜邊 = OP = ${tn.op}，一股 = 半徑 r = ${tn.r}<br>
                  切線段長 PA = PB = √(${tn.op}² − ${tn.r}²) = √${tn.op * tn.op - tn.r * tn.r} = <strong style="font-size:1.15rem;">${tn.tan}</strong>！
                </div>
              `}
            </div>
          </div>
        `;

        stage.querySelectorAll("[data-sm]").forEach((b) => {
          b.addEventListener("click", () => { segMode = b.getAttribute("data-sm"); renderSegments(stage); });
        });
        stage.querySelectorAll("[data-ci]").forEach((b) => {
          b.addEventListener("click", () => { chordIdx = Number(b.getAttribute("data-ci")); renderSegments(stage); });
        });
        stage.querySelectorAll("[data-ti]").forEach((b) => {
          b.addEventListener("click", () => { tanIdx = Number(b.getAttribute("data-ti")); renderSegments(stage); });
        });
      }

      render();
    },

    principles: [
      `<strong>角度三大核心</strong>：① 圓心角 ＝ 所對弧度；② 圓周角 ＝ 所對弧度的一半；③ <strong>半圓（直徑）所對的圓周角必為 90°</strong>。`,
      `<strong>圓內接四邊形</strong>：兩組對角永遠互補（<span class="math-inline">∠A + ∠C = 180°</span>、<span class="math-inline">∠B + ∠D = 180°</span>）。`,
      `<strong>弦心距求弦長</strong>：圓心到弦的垂線會<strong>平分這條弦</strong>，套畢氏定理 <span class="math-inline">半弦 = √(r² − d²)</span>，算完一定要 <strong>× 2</strong> 才是整條弦長！`,
      `<strong>切線兩大性質</strong>：① 圓心連切點的半徑<strong>垂直切線（90°）</strong>；② 從圓外一點 P 畫出的兩條切線段<strong>PA = PB</strong>，且 <span class="math-inline">∠P + ∠AOB = 180°</span>。`
    ],

    keyTakeawayHTML: `
      <strong>圓周角 ＝ 弧 ÷ 2、直徑對 90°、內接四邊形對角和 180°！</strong><br>
      弦心距與切線一律找<strong>直角三角形套畢氏定理</strong>（弦心距求全弦記得 <strong>× 2</strong>！）。
    `,

    quizzes: [
      {
        type: "input",
        question: `圓 O 上有三點 A、B、C，若圓心角 <span class="math-inline">∠AOB = 116°</span>，且 C 點在優弧 AB 上，則圓周角 <strong>∠ACB</strong> 是幾度？`,
        placeholder: "輸入度數",
        answer: ["58", "58°"],
        hint: "圓周角 ∠ACB 對到同一個劣弧 AB（116°），所以是圓心角的一半！",
        explain: "∠ACB = 116° ÷ 2 = 58°！"
      },
      {
        type: "input",
        question: `圓 O 的半徑為 6 公分，圓外一點 P 到圓心 O 的距離 <span class="math-inline">OP = 10</span> 公分，從 P 點作圓 O 的切線段 PA，請問切線段 <strong>PA</strong> 長多少公分？`,
        placeholder: "輸入整數",
        answer: ["8"],
        hint: "半徑 OA 垂直切線 PA，所以 △OAP 是直角三角形（斜邊 OP = 10，一股 OA = 6）！",
        explain: "PA = √(10² − 6²) = √(100 − 36) = √64 = 8 公分！"
      }
    ],

    examFocus: [
      "圓心角、圓周角與圓內接四邊形對角互補綜合角度計算",
      "弦心距求弦長、半徑或圓心距離（常考 3-4-5、5-12-13、8-15-17 畢氏數）",
      "圓外切四邊形性質（對邊和相等：AB + CD = AD + BC）與切線段等長"
    ],

    traps: [
      "弦心距套畢氏定理算出「半條弦」就當答案，忘記 × 2！",
      "沒看清圓周角的頂點在「優弧」還是「劣弧」，把對角 180° − θ 跟 θ 搞反！",
      "算切線段長時把半徑 r 當成斜邊（斜邊永遠是「圓心到圓外點的距離 OP」才是最長邊！）。"
    ],

    examDrills: [
      {
        isCap: false,
        source: "國中九上段考・弦心距求弦長必考類題",
        trapTag: "畢氏定理算出的是「半弦」，忘記 × 2",
        question: `圓 O 的半徑為 13 公分，圓心 O 到弦 AB 的距離（弦心距）為 5 公分，請問<strong>弦 AB 的長度</strong>為多少公分？`,
        options: [
          "12",
          "18",
          "24",
          "26"
        ],
        answer: 2,
        optionTraps: {
          0: "💥 踩到九上段考頭號大雷！12 只是用畢氏定理算出的「半條弦長」！因為弦心距垂直平分弦，整條弦 AB 一定要乘以 2 ⇒ 12 × 2 = 24！",
          1: "不是直接把 13 + 5 = 18 喔！半徑 13 是斜邊、弦心距 5 是一股，要先用畢氏定理算半弦！",
          3: "26 是圓的直徑（13 × 2），不是弦 AB 的長度喔！"
        },
        correctNote: "穩穩算出半弦 12 再乘以 2 得 24，完美避雷！",
        solution: `① 由弦心距垂直平分弦得直角三角形：<br><span class="math-inline">半弦 = √(13² − 5²) = √(169 − 25) = √144 = 12</span><br>② 整條弦長：<span class="math-inline">AB = 12 × 2 = 24</span> 公分，故選 <strong>(C)</strong>。`
      },
      {
        isCap: false,
        source: "會考高頻題型・優劣弧與圓內接四邊形類題",
        trapTag: "看清頂點在劣弧還是優弧（對角互補 180°）",
        question: `圓內接四邊形 ABCD 中，已知圓心角 <span class="math-inline">∠AOC = 130°</span>（對應較小的劣弧 AC），且 <strong>B 點在劣弧 AC 上</strong>、D 點在優弧 AC 上，請問 <strong>∠ABC</strong> 的度數為何？`,
        options: [
          "65°",
          "115°",
          "130°",
          "230°"
        ],
        answer: 1,
        optionTraps: {
          0: "💥 踩到「看錯對應弧」頭號大雷！65° 是優弧上 ∠ADC 的度數（對到劣弧 130°）；B 點在劣弧上，所以 ∠ABC 對到的是「優弧 230°」（或用對角互補 180° − 65° = 115°）！",
          2: "130° 是圓心角 ∠AOC，圓周角不能直接等於圓心角喔！",
          3: "230° 是優弧 AC 的弧度（360° − 130°），圓周角要再除以 2 才是 115°！"
        },
        correctNote: "看清 B 點在劣弧上、靈活運用對角互補 180° − 65° = 115°！",
        solution: `方法一（對角互補）：<br>優弧上圓周角 <span class="math-inline">∠ADC = 130° ÷ 2 = 65°</span>，由圓內接四邊形對角互補得 <span class="math-inline">∠ABC = 180° − 65° = 115°</span>。<br>方法二（直接看優弧）：<br>優弧 AC = 360° − 130° = 230° ⇒ <span class="math-inline">∠ABC = 230° ÷ 2 = 115°</span>，故選 <strong>(B)</strong>。`
      }
    ]
  };
})();
