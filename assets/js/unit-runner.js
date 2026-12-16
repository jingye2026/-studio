/* ==========================================================================
   通用單元頁載入器：讀取 ?u=<id> -> 動態載入 assets/units/<id>.js -> 渲染整頁
   ========================================================================== */

(function () {
  function getParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
  }

  function renderChip(id) {
    const meta = window.MathCore.getUnitById(id);
    if (!meta) return "";
    if (meta.ready) {
      return `<a class="unit-chip ready" href="unit.html?u=${meta.id}">✓ ${meta.grade}｜${meta.title}</a>`;
    }
    return `<span class="unit-chip planned" title="規劃中單元">○ ${meta.grade}｜${meta.title}（規劃中）</span>`;
  }

  function renderQuizSection(unitId, quizzes, container) {
    container.innerHTML = quizzes.map((q, idx) => {
      if (q.type === "input") {
        return `
          <div class="quiz-item" data-qidx="${idx}">
            <p class="quiz-q">第 ${idx + 1} 題：${q.question}</p>
            <div class="quiz-input-row">
              <input class="quiz-input" type="text" placeholder="${q.placeholder || "輸入答案"}" aria-label="第 ${idx + 1} 題答案">
              <button type="button" class="btn btn-primary btn-sm" data-check>檢查答案</button>
              <button type="button" class="btn btn-soft btn-sm" data-hint>給個提示</button>
            </div>
            <div class="quiz-msg" data-msg></div>
          </div>
        `;
      }
      return `
        <div class="quiz-item" data-qidx="${idx}">
          <p class="quiz-q">第 ${idx + 1} 題：${q.question}</p>
          <div class="quiz-options">
            ${q.options.map((opt, oi) =>
              `<button type="button" class="quiz-opt" data-opt="${oi}">${opt}</button>`
            ).join("")}
          </div>
          <div style="margin-top:8px;">
            <button type="button" class="btn btn-soft btn-sm" data-hint>💡 提示</button>
          </div>
          <div class="quiz-msg" data-msg></div>
        </div>
      `;
    }).join("");

    quizzes.forEach((q, idx) => {
      const box = container.querySelector(`[data-qidx="${idx}"]`);
      const msg = box.querySelector("[data-msg]");
      const hintBtn = box.querySelector("[data-hint]");

      if (hintBtn) {
        hintBtn.addEventListener("click", () => {
          msg.className = "quiz-msg show hint";
          msg.innerHTML = `<strong>提示：</strong>${q.hint}`;
        });
      }

      if (q.type === "input") {
        const input = box.querySelector(".quiz-input");
        const checkBtn = box.querySelector("[data-check]");
        const check = () => {
          const val = (input.value || "").trim().replace(/\s+/g, "");
          const accepted = (Array.isArray(q.answer) ? q.answer : [q.answer]).map((a) =>
            String(a).trim().replace(/\s+/g, "")
          );
          if (!val) {
            msg.className = "quiz-msg show hint";
            msg.innerHTML = "請先輸入你的答案再按檢查喔！";
            return;
          }
          if (accepted.includes(val)) {
            msg.className = "quiz-msg show good";
            msg.innerHTML = `🎉 <strong>答對了！</strong>${q.explain}`;
            window.MathCore.markQuizSolved(unitId, idx);
          } else {
            msg.className = "quiz-msg show bad";
            msg.innerHTML = `❌ <strong>再想想看！</strong>${q.wrongExplain || q.hint}`;
          }
        };
        checkBtn.addEventListener("click", check);
        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter") check();
        });
      } else {
        const opts = box.querySelectorAll("[data-opt]");
        opts.forEach((btn) => {
          btn.addEventListener("click", () => {
            const chosen = Number(btn.getAttribute("data-opt"));
            opts.forEach((b) => b.classList.remove("correct", "wrong"));
            if (chosen === q.answer) {
              btn.classList.add("correct");
              msg.className = "quiz-msg show good";
              msg.innerHTML = `🎉 <strong>答對了！</strong>${q.explain}`;
              window.MathCore.markQuizSolved(unitId, idx);
            } else {
              btn.classList.add("wrong");
              msg.className = "quiz-msg show bad";
              msg.innerHTML = `❌ <strong>這題有陷阱喔！</strong>${q.wrongExplain || q.hint}`;
            }
          });
        });
      }
    });
  }

  function renderExamDrills(unitId, drills, container) {
    if (!drills || !drills.length) {
      container.innerHTML = "";
      return;
    }

    const LETTERS = ["(A)", "(B)", "(C)", "(D)"];
    container.innerHTML = `
      <div class="exam-drill-wrap">
        <div class="exam-drill-head">
          <strong style="font-size:1.02rem;">📝 會考原題・段考類題實戰（親身體會上面的易錯陷阱）</strong>
          <span class="section-sub">每個錯誤選項都會揭露你踩到哪一顆雷！</span>
        </div>
        ${drills.map((d, idx) => `
          <div class="exam-drill-card" data-edidx="${idx}">
            <div class="exam-badges">
              <span class="exam-src-badge ${d.isCap ? "cap" : "midterm"}">${d.isCap ? "🏆 " : "📝 "}${d.source}</span>
              ${d.trapTag ? `<span class="exam-trap-tag">🎯 對應陷阱：${d.trapTag}</span>` : ""}
            </div>
            <p class="quiz-q" style="margin-bottom:12px;">${d.question}</p>
            <div class="quiz-options">
              ${d.options.map((opt, oi) => `
                <button type="button" class="quiz-opt" data-edopt="${oi}">
                  <strong>${LETTERS[oi] || ""}</strong> ${opt}
                </button>
              `).join("")}
            </div>
            <div style="margin-top:9px;display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-soft btn-sm" data-toggle-sol>📖 查看完整考場詳解</button>
            </div>
            <div class="quiz-msg" data-edmsg></div>
            <div class="exam-solution-box" data-edsol>
              <strong>📖 考場標準解法：</strong><br>${d.solution}
            </div>
          </div>
        `).join("")}
      </div>
    `;

    drills.forEach((d, idx) => {
      const card = container.querySelector(`[data-edidx="${idx}"]`);
      const opts = card.querySelectorAll("[data-edopt]");
      const msg = card.querySelector("[data-edmsg]");
      const solBox = card.querySelector("[data-edsol]");
      const solBtn = card.querySelector("[data-toggle-sol]");

      solBtn.addEventListener("click", () => {
        solBox.classList.toggle("show");
        solBtn.textContent = solBox.classList.contains("show") ? "📖 收合考場詳解" : "📖 查看完整考場詳解";
      });

      opts.forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosen = Number(btn.getAttribute("data-edopt"));
          opts.forEach((b) => b.classList.remove("correct", "wrong"));
          if (chosen === d.answer) {
            btn.classList.add("correct");
            msg.className = "quiz-msg show good";
            msg.innerHTML = `🎉 <strong>避雷成功！答案是 ${LETTERS[d.answer]}！</strong> ${d.correctNote || ""}`;
            solBox.classList.add("show");
            solBtn.textContent = "📖 收合考場詳解";
            window.MathCore.markQuizSolved(unitId, `exam_${idx}`);
          } else {
            btn.classList.add("wrong");
            const trapText = (d.optionTraps && d.optionTraps[chosen]) || d.wrongFallback || "再對照上面的易錯陷阱檢查一次正負號與運算順序！";
            msg.className = "quiz-msg show bad";
            msg.innerHTML = `💥 <strong>你踩到陷阱囉！</strong>${trapText}`;
          }
        });
      });
    });
  }

  function renderUnitPage(meta, unitData) {
    document.title = `${meta.title}｜競業私塾`;
    window.MathCore.markVisited(meta.id);

    const readyUnits = window.MATH_CATALOG.units.filter((u) => u.ready);
    const curIndex = readyUnits.findIndex((u) => u.id === meta.id);
    const prevUnit = curIndex > 0 ? readyUnits[curIndex - 1] : null;
    const nextUnit = curIndex >= 0 && curIndex < readyUnits.length - 1 ? readyUnits[curIndex + 1] : null;

    const main = document.getElementById("unit-main");
    main.innerHTML = `
      <header class="unit-header">
        <div class="unit-meta">
          <span class="stage-badge ${meta.stage}">${meta.stageLabel}</span>
          <span>${meta.chapter}</span>
          <span>・</span>
          <span>${meta.code}</span>
        </div>
        <h1 class="unit-title"><span class="hl-mark">${meta.title}</span></h1>
        <svg class="wave-divider" viewBox="0 0 320 18" fill="none" aria-hidden="true">
          <path d="M6 10 Q 26 2, 46 10 T 86 10 T 126 10 T 166 10 T 206 10 T 246 10 T 286 10 T 314 10"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 0"/>
          <circle cx="160" cy="10" r="3.5" fill="var(--corner-mark)"/>
        </svg>
      </header>

      <!-- 1. 情境 -->
      <section class="sheet">
        <div class="sheet-head">
          <span class="section-pill">01 情境</span>
          <span class="section-sub">先從直覺與常見疑問出發</span>
        </div>
        <div>${unitData.scenarioHTML}</div>
      </section>

      <!-- 2. 動手做（互動實驗室） -->
      <section class="sheet">
        <div class="sheet-head">
          <span class="section-pill">02 動手做</span>
          <span class="section-sub">${unitData.labSubtitle || "親自操作看看數字與圖形怎麼變化"}</span>
        </div>
        <div id="unit-lab-mount"></div>
      </section>

      <!-- 3. 原理與重點 -->
      <section class="sheet">
        <div class="sheet-head">
          <span class="section-pill">03 原理與步驟</span>
          <span class="section-sub">把剛剛觀察到的規律收斂成計算方法</span>
        </div>
        <ol class="principle-list">
          ${unitData.principles.map((p, i) => `
            <li>
              <span class="step-num">${i + 1}</span>
              <div>${p}</div>
            </li>
          `).join("")}
        </ol>
        <div class="callout">
          <div class="callout-title">★ 必背關鍵口訣</div>
          <div>${unitData.keyTakeawayHTML}</div>
        </div>
      </section>

      <!-- 4. 挑戰題 -->
      <section class="sheet">
        <div class="sheet-head">
          <span class="section-pill">04 馬上挑戰</span>
          <span class="section-sub">即時批改，錯了可以看提示再重試</span>
        </div>
        <div id="unit-quiz-mount"></div>
      </section>

      <!-- 5. 考題重點與易錯陷阱 + 會考/段考類題實戰 -->
      <section class="sheet">
        <div class="sheet-head">
          <span class="section-pill">05 段考與會考雷區</span>
          <span class="section-sub">看懂雷區，再直接做會考原題與段考類題實戰</span>
        </div>
        <div class="two-col">
          <div class="mini-box">
            <h4>🎯 常考題型</h4>
            <ul>${unitData.examFocus.map((x) => `<li>${x}</li>`).join("")}</ul>
          </div>
          <div class="mini-box" style="border-color:var(--bad);background:var(--bad-bg);">
            <h4 style="color:var(--bad);">⚠️ 易錯陷阱</h4>
            <ul>${unitData.traps.map((x) => `<li>${x}</li>`).join("")}</ul>
          </div>
        </div>
        <div id="unit-exam-drills-mount"></div>
      </section>

      <!-- 6. 學習地圖與課綱對照 -->
      <section class="sheet">
        <div class="sheet-head">
          <span class="section-pill">06 學習地圖</span>
          <a class="btn btn-sm btn-soft" href="map.html">看完整學習地圖 →</a>
        </div>
        <div class="lmap-row">
          <span class="lmap-label">先學過</span>
          ${(meta.prereq && meta.prereq.length) ? meta.prereq.map(renderChip).join("") : `<span class="section-sub">本主題起點單元</span>`}
        </div>
        <div class="lmap-row">
          <span class="lmap-label">接著學</span>
          ${(meta.next && meta.next.length) ? meta.next.map(renderChip).join("") : `<span class="section-sub">進階延伸中</span>`}
        </div>
        ${meta.curriculum ? `
          <details style="margin-top:12px;">
            <summary style="cursor:pointer;font-weight:700;color:var(--ink-soft);">展開 108 課綱對照（${meta.curriculum.code}）</summary>
            <div style="margin-top:8px;padding:10px 12px;border-radius:10px;background:var(--surface-alt);font-size:0.9rem;">
              <div><strong>領域主題：</strong>${meta.curriculum.domain}</div>
              <div><strong>學習內容代碼：</strong>${meta.curriculum.code}</div>
              <div><strong>說明：</strong>${meta.curriculum.desc}</div>
            </div>
          </details>
        ` : ""}
      </section>

      <nav class="bottom-nav" aria-label="切換單元">
        <div>
          ${prevUnit ? `<a class="btn" href="unit.html?u=${prevUnit.id}">← 上一單元：${prevUnit.title}</a>` : `<a class="btn btn-soft" href="index.html">← 回單元目錄</a>`}
        </div>
        <div>
          ${nextUnit ? `<a class="btn btn-primary" href="unit.html?u=${nextUnit.id}">下一單元：${nextUnit.title} →</a>` : `<a class="btn btn-primary" href="map.html">查看學習地圖 →</a>`}
        </div>
      </nav>
    `;

    // 掛載互動實驗室、題庫與會考/段考實戰
    if (typeof unitData.mountLab === "function") {
      unitData.mountLab(document.getElementById("unit-lab-mount"));
    }
    renderQuizSection(meta.id, unitData.quizzes || [], document.getElementById("unit-quiz-mount"));
    renderExamDrills(meta.id, unitData.examDrills || [], document.getElementById("unit-exam-drills-mount"));
  }

  function renderError(msg) {
    const main = document.getElementById("unit-main");
    main.innerHTML = `
      <section class="sheet" style="text-align:center;">
        <h2>找不到指定單元</h2>
        <p style="color:var(--ink-soft);">${msg}</p>
        <a class="btn btn-primary" href="index.html">回到單元目錄</a>
      </section>
    `;
  }

  document.addEventListener("DOMContentLoaded", async () => {
    if (window.MathAuth && typeof window.MathAuth.init === "function") {
      await window.MathAuth.init();
    }
    window.MathCore.renderTopbar("topbar-mount", { backHref: "index.html", backLabel: "← 回單元目錄" });
    window.MathCore.renderFooter("footer-mount");

    const unitId = getParam("u") || "j7-pow";
    const meta = window.MathCore.getUnitById(unitId);
    if (!meta || !meta.ready) {
      renderError(`單元代碼「${unitId}」尚未建置或不存在，請從首頁選擇已開放的示範單元。`);
      return;
    }

    // 會員解題專區權限檢查（未登入或已被老師停權退班，直接鎖住且不載入該單元檔案！）
    if (meta.zone === "solve" && window.MathAuth && !window.MathAuth.hasSolveAccess()) {
      document.title = `會員限定｜${meta.title}｜競業私塾`;
      const main = document.getElementById("unit-main");
      main.innerHTML = `
        <section class="sheet lock-gate">
          <div class="lock-gate-icon">🔒</div>
          <div style="margin-bottom:8px;">
            <span class="stage-badge ${meta.stage}">${meta.grade}</span>
            <span class="zone-pill locked" style="margin-left:6px;">學員解題專區限定</span>
          </div>
          <h1 class="unit-title" style="font-size:1.8rem;margin-bottom:10px;">${meta.title}</h1>
          <p style="max-width:520px;margin:0 auto 18px;color:var(--ink-soft);">
            本單元屬於<strong>「解題實戰專區」</strong>，僅限班內在學學員登入使用。<br>
            若你已報名課程，請點下方按鈕登入老師開通的帳號；若已退班，權限將由老師停止。
          </p>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="gate-login-btn">🔐 立即登入學員帳號解鎖</button>
            <a class="btn" href="${(window.MATH_CATALOG && window.MATH_CATALOG.facebookUrl) || "https://www.facebook.com/profile.php?id=61586266143871&locale=zh_TW"}" target="_blank" rel="noopener noreferrer" style="border-color:var(--jy-gold);color:var(--jy-gold);">💬 臉書私訊詢問課程／開通資格 ↗</a>
            <a class="btn btn-soft" href="index.html">← 回到免費計算區</a>
          </div>
        </section>
      `;
      document.getElementById("gate-login-btn").addEventListener("click", () => {
        window.MathAuth.openLoginModal(() => window.location.reload());
      });
      return;
    }

    // 透過動態 <script> 載入單元檔案（加版本號防止瀏覽器沿用舊快取，且本機 file:// 與 GitHub Pages 皆無 CORS 問題）
    const ver = (window.MATH_CATALOG && window.MATH_CATALOG.version) || Date.now();
    const script = document.createElement("script");
    script.src = `assets/units/${meta.id}.js?v=${ver}`;
    script.onload = () => {
      const unitData = window.MATH_UNITS && window.MATH_UNITS[meta.id];
      if (!unitData) {
        renderError(`單元資料 ${meta.id}.js 載入後未註冊內容。`);
        return;
      }
      renderUnitPage(meta, unitData);
    };
    script.onerror = () => {
      renderError(`無法載入單元檔案 assets/units/${meta.id}.js。`);
    };
    document.body.appendChild(script);
  });
})();
