/* ==========================================================================
   國中九年級｜相似三角形與對應邊比例計算（j9-sim）
   清爽視覺版：A 字型「上:下 vs 上:全」防雷 SVG ＋ 邊長比 vs 面積平方比拼圖
   ========================================================================== */

(function () {
  function fmtDec(v) {
    return Number.isInteger(v) ? String(v) : Number(v.toFixed(2)).toString();
  }

  function renderAShapeSVG(ad, db, bc) {
    const ab = ad + db;
    const ratio = ad / ab;
    const de = (bc * ad) / ab;

    // 頂點 A(180, 26), B(52, 224), C(308, 224)
    const Ax = 180, Ay = 26;
    const Bx = 52, By = 224;
    const Cx = 308, Cy = 224;
    const Dx = Ax + (Bx - Ax) * ratio;
    const Dy = Ay + (By - Ay) * ratio;
    const Ex = Ax + (Cx - Ax) * ratio;
    const Ey = Ay + (Cy - Ay) * ratio;

    return `
      <svg viewBox="0 0 360 256" style="width:100%;max-width:360px;height:auto;display:block;margin:0 auto;" role="img" aria-label="A字型平行線截比例線段圖">
        <!-- 大三角形底色 -->
        <polygon points="${Ax},${Ay} ${Bx},${By} ${Cx},${Cy}" fill="var(--surface-alt)" stroke="var(--border)" stroke-width="2.2"/>
        <!-- 小三角形 △ADE 高亮 -->
        <polygon points="${Ax},${Ay} ${Dx.toFixed(1)},${Dy.toFixed(1)} ${Ex.toFixed(1)},${Ey.toFixed(1)}" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.2"/>

        <!-- 平行底邊 DE 與 BC -->
        <line x1="${Dx.toFixed(1)}" y1="${Dy.toFixed(1)}" x2="${Ex.toFixed(1)}" y2="${Ey.toFixed(1)}" stroke="var(--bad)" stroke-width="3.2"/>
        <line x1="${Bx}" y1="${By}" x2="${Cx}" y2="${Cy}" stroke="var(--bad)" stroke-width="3.2"/>

        <!-- 頂點標籤 -->
        <text x="${Ax}" y="${Ay - 8}" text-anchor="middle" font-size="14" font-weight="900" fill="var(--ink)">A</text>
        <text x="${Bx - 12}" y="${By + 14}" text-anchor="middle" font-size="14" font-weight="900" fill="var(--ink)">B</text>
        <text x="${Cx + 12}" y="${Cy + 14}" text-anchor="middle" font-size="14" font-weight="900" fill="var(--ink)">C</text>
        <text x="${(Dx - 14).toFixed(1)}" y="${(Dy + 4).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="900" fill="var(--accent)">D</text>
        <text x="${(Ex + 14).toFixed(1)}" y="${(Ey + 4).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="900" fill="var(--accent)">E</text>

        <!-- 邊長數值標示 -->
        <text x="${((Ax + Dx) / 2 - 22).toFixed(1)}" y="${((Ay + Dy) / 2).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="var(--accent)">AD=${ad}</text>
        <text x="${((Dx + Bx) / 2 - 24).toFixed(1)}" y="${((Dy + By) / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="var(--elem-color)">DB=${db}</text>
        <text x="${Ax}" y="${(Dy - 8).toFixed(1)}" text-anchor="middle" font-size="13.5" font-weight="900" fill="var(--bad)">DE = ${fmtDec(de)}</text>
        <text x="${Ax}" y="${By + 20}" text-anchor="middle" font-size="13.5" font-weight="900" fill="var(--bad)">BC = ${bc}</text>
      </svg>
    `;
  }

  function renderAreaTileSVG(k) {
    // 畫出邊長 1 vs 邊長 k（k = 2, 3, 4），裡面鋪滿 k² 個全等小三角形
    const W = 440, H = 186;
    const base = 136;
    const h = 118;
    const rx = 250, ry = 152;
    const stepX = base / k;
    const stepY = h / k;

    const lines = [];
    // 水平切線
    for (let r = 1; r < k; r++) {
      const y = ry - r * stepY;
      const lx = rx + (r * stepX) / 2;
      const ex = rx + base - (r * stepX) / 2;
      lines.push(`<line x1="${lx.toFixed(1)}" y1="${y.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--good)" stroke-width="1.5"/>`);
    }
    // 左右斜切線
    for (let c = 1; c < k; c++) {
      // 平行左邊的線
      const x1 = rx + c * stepX, y1 = ry;
      const x2 = rx + base / 2 + (c * stepX) / 2, y2 = ry - (k - c) * stepY;
      lines.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--good)" stroke-width="1.5"/>`);
      // 平行右邊的線
      const x3 = rx + c * stepX, y3 = ry;
      const x4 = rx + (c * stepX) / 2, y4 = ry - c * stepY;
      lines.push(`<line x1="${x3.toFixed(1)}" y1="${y3.toFixed(1)}" x2="${x4.toFixed(1)}" y2="${y4.toFixed(1)}" stroke="var(--good)" stroke-width="1.5"/>`);
    }

    // 左邊 1 倍小三角形
    const sx = 66, sy = 152;
    const sBase = stepX, sH = stepY;

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:460px;height:auto;display:block;margin:0 auto;" role="img" aria-label="相似三角形邊長比與面積平方比圖解">
        <!-- 小三角形 (1 格) -->
        <polygon points="${(sx + sBase / 2).toFixed(1)},${(sy - sH).toFixed(1)} ${sx},${sy} ${(sx + sBase).toFixed(1)},${sy}"
                 fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.4"/>
        <text x="${(sx + sBase / 2).toFixed(1)}" y="174" text-anchor="middle" font-size="12.5" font-weight="900" fill="var(--accent)">邊長 1 → 面積 1 格</text>

        <text x="190" y="106" text-anchor="middle" font-size="22" font-weight="900" fill="var(--ink-muted)">∼</text>
        <text x="190" y="128" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--ink-soft)">邊長 × ${k}</text>

        <!-- 大三角形 (k² 格) -->
        <polygon points="${(rx + base / 2).toFixed(1)},${(ry - h).toFixed(1)} ${rx},${ry} ${(rx + base).toFixed(1)},${ry}"
                 fill="var(--good-bg)" stroke="var(--good)" stroke-width="2.4"/>
        ${lines.join("")}
        <text x="${(rx + base / 2).toFixed(1)}" y="174" text-anchor="middle" font-size="13" font-weight="900" fill="var(--good)">邊長 ${k} → 面積鋪滿 ${k}² = ${k * k} 格！</text>
      </svg>
    `;
  }

  window.MATH_UNITS["j9-sim"] = {
    scenarioHTML: `
      <p style="margin:0;">
        國三第一章相似三角形的計算題，90% 的同學都栽在兩個地方：<br>
        ① 算 A 字型平行底邊 <span class="math-inline">DE : BC</span> 時，拿「上段 : 下段」去比，忘記底邊必須拿<strong>「上段 : 全長」</strong>！<br>
        ② 算兩個相似三角形的面積時，直接拿邊長比去乘，忘記<strong>面積比 ＝ 邊長比的平方（m² : n²）</strong>！
      </p>
    `,
    labSubtitle: "拉動 A 字型邊長秒懂「上:全」底邊比，再看邊長放大 k 倍為何面積變 k² 倍",

    mountLab(container) {
      let activeTab = "ashape";
      // Tab 1
      let ad = 4, db = 6, bc = 15;
      // Tab 2
      let k = 3;

      function render() {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "ashape" ? "active" : ""}" data-tab="ashape">🔺 實驗一：A 字型底邊比例（上:全 vs 上:下）</button>
            <button type="button" class="btn btn-sm tab-btn ${activeTab === "area" ? "active" : ""}" data-tab="area">🧱 實驗二：邊長比 vs 面積平方比</button>
          </div>
          <div class="lab-stage" id="sim-stage"></div>
        `;
        container.querySelectorAll("[data-tab]").forEach((b) => {
          b.addEventListener("click", () => { activeTab = b.getAttribute("data-tab"); render(); });
        });
        const stage = container.querySelector("#sim-stage");
        if (activeTab === "ashape") renderAShape(stage);
        else renderArea(stage);
      }

      function renderAShape(stage) {
        const ab = ad + db;
        const de = (bc * ad) / ab;
        const wrongDe = (bc * ad) / db;

        stage.innerHTML = `
          <div class="lab-controls">
            <div class="control-group"><label style="color:var(--accent);">上段 AD：<strong>${ad}</strong></label><input id="sim-ad" type="range" min="2" max="8" value="${ad}"></div>
            <div class="control-group"><label style="color:var(--elem-color);">下段 DB：<strong>${db}</strong></label><input id="sim-db" type="range" min="2" max="8" value="${db}"></div>
            <div class="control-group"><label style="color:var(--bad);">底邊 BC：<strong>${bc}</strong></label><input id="sim-bc" type="range" min="6" max="20" value="${bc}"></div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;align-items:center;">
            <div style="background:var(--surface);border:1.8px solid var(--border);border-radius:12px;padding:10px;">
              ${renderAShapeSVG(ad, db, bc)}
            </div>
            <div style="display:grid;gap:10px;">
              <div class="lab-feedback good" style="margin-top:0;">
                <strong>✅ 正確算法（底邊看「上：全」！）</strong><br>
                因為 △ADE ∼ △ABC（AA 相似）：<br>
                <span class="math-inline">DE : BC = AD : AB = ${ad} : (${ad} + ${db}) = ${ad} : ${ab}</span><br>
                ⇒ <strong>DE = ${bc} × ${ad} ÷ ${ab} = ${fmtDec(de)}</strong>
              </div>
              <div class="lab-feedback bad" style="margin-top:0;">
                <strong>❌ 最常見錯法（誤用「上：下」！）</strong><br>
                如果寫成 DE : ${bc} = ${ad} : ${db}，會錯算出 <strong>${fmtDec(wrongDe)}</strong>！<br>
                <small>記住：「上 : 下」只能用來比兩側腰（AD : DB = AE : EC），算平行底邊一定要比「上 : 全」！</small>
              </div>
            </div>
          </div>
        `;

        stage.querySelector("#sim-ad").addEventListener("input", (e) => { ad = Number(e.target.value); renderAShape(stage); });
        stage.querySelector("#sim-db").addEventListener("input", (e) => { db = Number(e.target.value); renderAShape(stage); });
        stage.querySelector("#sim-bc").addEventListener("input", (e) => { bc = Number(e.target.value); renderAShape(stage); });
      }

      function renderArea(stage) {
        stage.innerHTML = `
          <div class="lab-controls">
            <div class="control-group">
              <label>邊長放大倍率 k</label>
              ${[2, 3, 4].map((v) => `
                <button type="button" class="btn btn-sm ${v === k ? "active" : ""}" data-k="${v}">1 : ${v}（放大 ${v} 倍）</button>
              `).join("")}
            </div>
          </div>

          <div style="background:var(--surface);border:2px solid var(--border);border-radius:14px;padding:14px;">
            ${renderAreaTileSVG(k)}
          </div>

          <div class="lab-feedback good">
            <strong>👀 數格子就永不忘記：</strong><br>
            底邊變 <strong>${k} 倍</strong>、高也同時變 <strong>${k} 倍</strong> ⇒ 面積＝底×高÷2，一共變成 <strong>${k} × ${k} = ${k * k} 倍</strong>！<br>
            對應邊比 <span class="math-inline">1 : ${k}</span> ⇒ 周長比 <span class="math-inline">1 : ${k}</span>、高比 <span class="math-inline">1 : ${k}</span>、但<strong>面積比 ＝ <span style="color:var(--bad);">1 : ${k * k}</span></strong>！
          </div>
        `;

        stage.querySelectorAll("[data-k]").forEach((b) => {
          b.addEventListener("click", () => { k = Number(b.getAttribute("data-k")); renderArea(stage); });
        });
      }

      render();
    },

    principles: [
      `<strong>三大相似判別性質</strong>：① <strong>AA 相似</strong>（最常用！兩組內角相等就相似）；② <strong>SAS 相似</strong>（兩邊成比例且夾角相等）；③ <strong>SSS 相似</strong>（三邊皆成比例）。`,
      `<strong>A 字型平行線（DE ∥ BC）兩套比例別混用</strong>：<br>・比側邊兩段：<strong>上 : 下 ＝ 左上 : 左下 ＝ 右上 : 右下</strong>（AD : DB = AE : EC）<br>・比平行底邊：<strong>底邊 DE : BC ＝ 上 : 全 ＝ AD : AB</strong>！`,
      `<strong>相似形比例總表（若對應邊比 = m : n）</strong>：周長比、對應高比、角平分線比全都是 <strong>m : n</strong>；唯有<strong>面積比 ＝ m² : n²</strong>！`,
      `<strong>等高三角形面積比</strong>（非相似也常用！）：兩個三角形共用同一條高時，<strong>面積比 ＝ 底邊比</strong>（不用平方！）。`
    ],

    keyTakeawayHTML: `
      <strong>A 字型底邊必比「上：全」！</strong><br>
      <strong>相似三角形：長度比 m : n ⇒ 面積比 m² : n²</strong>（切記別跟「同高三角形面積比＝底邊比」搞混！）。
    `,

    quizzes: [
      {
        type: "input",
        question: `在 △ABC 中，D、E 分別在 AB、AC 上且 <span class="math-inline">DE ∥ BC</span>。若 AD = 3、DB = 5、AE = 6，請問 <strong>EC</strong> 等於多少？`,
        placeholder: "輸入整數",
        answer: ["10"],
        hint: "這題兩邊都是側邊段（上 : 下），直接寫 AD : DB = AE : EC → 3 : 5 = 6 : EC！",
        explain: "3 : 5 = 6 : EC ⇒ 3 × EC = 30 ⇒ EC = 10！"
      },
      {
        type: "input",
        question: `兩個相似三角形的對應邊長比為 <span class="math-inline">3 : 4</span>，已知小三角形面積為 18，則大三角形面積為多少？`,
        placeholder: "輸入整數",
        answer: ["32"],
        hint: "面積比是邊長比的平方：3² : 4² = 9 : 16！所以 9 : 16 = 18 : 大面積。",
        wrongExplain: "別忘了把 3 : 4 平方成 9 : 16！18 是 9 的 2 倍，所以大面積是 16 × 2 = 32！",
        explain: "面積比 = 9 : 16 = 18 : 32，所以大三角形面積為 32！"
      }
    ],

    examFocus: [
      "A 字型、X 字型（沙漏型）平行線截比例線段求未知邊長",
      "相似三角形面積比（m² : n²）與同高三角形面積比（底邊比）混合考",
      "母子相似（直角三角形斜邊上的高：h² = p × q）與實際測量樹高／旗桿高應用題"
    ],

    traps: [
      "算 A 字型底邊 DE : BC 時，誤用「AD : DB（上 : 下）」，忘記改用「AD : AB（上 : 全）」！",
      "算相似三角形面積時忘記平方（把 2 : 5 直接當面積比，沒寫成 4 : 25）。",
      "兩個反轉的相似三角形沒對好「對應角」，導致對應邊寫反。"
    ],

    examDrills: [
      {
        isCap: false,
        source: "國中九上第一次段考・A 字型底邊必考類題",
        trapTag: "底邊必比「上：全」，絕非「上：下」",
        question: `在 △ABC 中，D、E 分別在 AB、AC 上且 <span class="math-inline">DE ∥ BC</span>。已知 <span class="math-inline">AD = 4</span>、<span class="math-inline">DB = 6</span>、<span class="math-inline">BC = 15</span>，則 <strong>DE</strong> 的長度為何？`,
        options: [
          "6",
          "7.5",
          "9",
          "10"
        ],
        answer: 0,
        optionTraps: {
          1: "以為 D 是 AB 的中點就直接拿 15 ÷ 2 = 7.5 囉！但 AD = 4、DB = 6 兩段並不相等！",
          2: "你拿了下段 DB = 6 去比全長 10（15 × 6/10 = 9），但 DE 是上面小三角形 △ADE 的底邊，應該用上段 AD = 4！",
          3: "💥 踩中九上頭號大雷！你寫成了 AD : DB = DE : BC（4 : 6 = DE : 15 ⇒ 10），但底邊必須用「上 : 全 = 4 : (4+6) = 4 : 10」！"
        },
        correctNote: "穩穩守住「底邊看上：全」鐵則！",
        solution: `因為 DE ∥ BC ⇒ △ADE ∼ △ABC（AA 相似）<br><span class="math-inline">DE : BC = AD : AB = 4 : (4 + 6) = 4 : 10 = 2 : 5</span><br>⇒ <span class="math-inline">DE = 15 × 2 ÷ 5 = 6</span>，故選 <strong>(A)</strong>。`
      },
      {
        isCap: false,
        source: "會考高頻題型・相似面積平方比類題",
        trapTag: "面積比 ＝ 邊長比的平方（m² : n²）",
        question: `已知 <span class="math-inline">△ABC ∼ △DEF</span>，且對應邊 <span class="math-inline">AB : DE = 2 : 5</span>。若 △ABC 的面積為 12，則 <strong>△DEF 的面積</strong>為何？`,
        options: [
          "30",
          "48",
          "60",
          "75"
        ],
        answer: 3,
        optionTraps: {
          0: "💥 踩到「面積忘記平方」大雷！你直接用 2 : 5 = 12 : x 算出 30，但相似三角形面積比是 2² : 5² = 4 : 25！",
          1: "比例算錯囉！面積比是 4 : 25 = 12 : x，12 是 4 的 3 倍，所以 x = 25 × 3 = 75！",
          2: "只把 12 乘以 5 得到 60，忘記 2 和 5 都要先平方成 4 : 25 再算！"
        },
        correctNote: "一眼看出面積比 4 : 25，3 秒心算 25 × 3 = 75！",
        solution: `相似三角形面積比 ＝ 對應邊長平方比：<br><span class="math-inline">△ABC 面積 : △DEF 面積 = 2² : 5² = 4 : 25</span><br><span class="math-inline">12 : △DEF 面積 = 4 : 25</span> ⇒ <strong>△DEF 面積 = 12 × 25 ÷ 4 = 75</strong>，故選 <strong>(D)</strong>。`
      }
    ]
  };
})();
