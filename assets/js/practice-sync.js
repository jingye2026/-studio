/* ==========================================================================
   競業私塾｜全站錯題本與練習進度持久化引擎（IndexedDB 雙重備援 ＋ Supabase 雲端同步）
   - 覆蓋範圍：會考/學測英文題庫、學測計時英文、國中理化計算、國中數學進度
   - 未登入：自動啟用 localStorage + IndexedDB 雙重備份、永久儲存申請、LINE/無痕提醒
   - 已登入（Supabase 學員帳號）：自動將全站錯題與進度雙向同步至 student_practice_records
   ========================================================================== */
(function () {
  "use strict";

  const TRACKED_KEYS = [
    "jingye-practice-v1",
    "jingye-cap-practice-v1",
    "jingye_science_calc_mistakes_v1",
    "jingye_science_calc_history_v1",
    "jingye_science_calc_practiced_v1",
    "jingye_vocab_timed_mistakes_v1",
    "jingye_vocab_timed_history_v1",
    "jingye_vocab_cap_practiced_v1",
    "math_note_progress_v1"
  ];
  const TRACKED_SET = new Set(TRACKED_KEYS);
  const IDB_NAME = "jingye-studio-backup-db";
  const IDB_STORE = "kv";

  const origSetItem = Storage.prototype.setItem;
  const origRemoveItem = Storage.prototype.removeItem;
  const origGetItem = Storage.prototype.getItem;

  let internalWrite = false;
  let storageWarningShown = false;
  let syncTimer = null;
  let pendingPush = false;
  let pendingClearedKeys = new Set();
  let syncUser = null;
  let accessToken = "";
  let cloudReady = false;

  /* ---------- 1. IndexedDB 雙重備份工具 ---------- */
  function idbOpen() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("no idb"));
        return;
      }
      try {
        const req = window.indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error("idb open failed"));
      } catch (e) {
        reject(e);
      }
    });
  }

  function idbGet(key) {
    return idbOpen()
      .then((db) => new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, "readonly");
          const req = tx.objectStore(IDB_STORE).get(key);
          req.onsuccess = () => resolve(req.result === undefined ? null : req.result);
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      }))
      .catch(() => null);
  }

  function idbSet(key, val) {
    return idbOpen()
      .then((db) => new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, "readwrite");
          tx.objectStore(IDB_STORE).put(val, key);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch {
          resolve(false);
        }
      }))
      .catch(() => false);
  }

  function idbDel(key) {
    return idbOpen()
      .then((db) => new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, "readwrite");
          tx.objectStore(IDB_STORE).delete(key);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch {
          resolve(false);
        }
      }))
      .catch(() => false);
  }

  /* ---------- 2. 智慧合併邏輯（確保關機重開不掉題、已訂正不復活） ---------- */
  function safeParse(raw) {
    if (typeof raw !== "string") return raw;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function mergeEnglishStore(baseRaw, incRaw) {
    const norm = (d) => (d && typeof d === "object"
      ? {
          done: d.done && typeof d.done === "object" && !Array.isArray(d.done) ? d.done : {},
          wrong: d.wrong && typeof d.wrong === "object" && !Array.isArray(d.wrong) ? d.wrong : {},
          log: Array.isArray(d.log) ? d.log.slice(-3000) : []
        }
      : { done: {}, wrong: {}, log: [] });

    const base = norm(baseRaw);
    const inc = norm(incRaw);

    const done = Object.assign({}, base.done);
    Object.keys(inc.done).forEach((id) => {
      const a = done[id];
      const b = inc.done[id];
      if (!a || (Number(b && b.ts) || 0) >= (Number(a && a.ts) || 0)) {
        done[id] = b;
      }
    });

    const wrong = Object.assign({}, base.wrong);
    Object.keys(inc.wrong).forEach((id) => {
      const a = wrong[id];
      const b = inc.wrong[id];
      if (!a) {
        wrong[id] = b;
      } else {
        const aTs = Number(a && a.ts) || 0;
        const bTs = Number(b && b.ts) || 0;
        const newer = bTs >= aTs ? Object.assign({}, b) : Object.assign({}, a);
        const older = bTs >= aTs ? a : b;
        if ((!newer.analysis || !String(newer.analysis).trim()) && older && older.analysis) {
          newer.analysis = older.analysis;
          newer.analysisTs = older.analysisTs || Date.now();
        }
        wrong[id] = newer;
      }
    });

    // 若已在錯題重測中答對，則移出錯題本
    Object.keys(wrong).forEach((id) => {
      const d = done[id];
      const w = wrong[id];
      if (d && d.mode === "wrong" && d.correct === true && (Number(d.ts) || 0) >= (Number(w && w.ts) || 0)) {
        delete wrong[id];
      }
    });

    const seen = new Set();
    const mergedLog = [];
    base.log.concat(inc.log).forEach((item) => {
      if (!item || typeof item !== "object") return;
      const k = `${item.id || ""}|${item.ts || 0}|${item.choice}`;
      if (seen.has(k)) return;
      seen.add(k);
      mergedLog.push(item);
    });
    mergedLog.sort((x, y) => (Number(x.ts) || 0) - (Number(y.ts) || 0));
    return { done, wrong, log: mergedLog.length > 3000 ? mergedLog.slice(-3000) : mergedLog };
  }

  function mergeKeyValue(key, localVal, remoteVal) {
    if (localVal === null || localVal === undefined) return remoteVal;
    if (remoteVal === null || remoteVal === undefined) return localVal;

    if (key === "jingye-practice-v1" || key === "jingye-cap-practice-v1") {
      return mergeEnglishStore(remoteVal, localVal);
    }

    if (key === "math_note_progress_v1") {
      const a = remoteVal && typeof remoteVal === "object" ? remoteVal : {};
      const b = localVal && typeof localVal === "object" ? localVal : {};
      const visited = Object.assign({}, a.visited || {});
      Object.keys(b.visited || {}).forEach((k) => {
        visited[k] = Math.max(Number(visited[k]) || 0, Number(b.visited[k]) || 0);
      });
      const quizSolved = Object.assign({}, a.quizSolved || {});
      Object.keys(b.quizSolved || {}).forEach((u) => {
        quizSolved[u] = Object.assign({}, quizSolved[u] || {}, b.quizSolved[u] || {});
      });
      return { visited, quizSolved, lastUnit: b.lastUnit || a.lastUnit || null };
    }

    // 理化／計時英文的已練題號陣列（字串陣列去重）
    if (key.endsWith("_practiced_v1")) {
      const arrA = Array.isArray(remoteVal) ? remoteVal : [];
      const arrB = Array.isArray(localVal) ? localVal : [];
      return Array.from(new Set(arrA.concat(arrB)));
    }

    // 理化／計時英文的錯題本（物件字典或陣列）
    if (key.endsWith("_mistakes_v1")) {
      if (Array.isArray(localVal) || Array.isArray(remoteVal)) {
        const arrA = Array.isArray(remoteVal) ? remoteVal : [];
        const arrB = Array.isArray(localVal) ? localVal : [];
        const map = new Map();
        arrA.concat(arrB).forEach((item) => {
          const id = item && typeof item === "object" ? (item.id || JSON.stringify(item)) : String(item);
          map.set(id, item);
        });
        return Array.from(map.values());
      }
      if (typeof localVal === "object" && typeof remoteVal === "object") {
        const out = Object.assign({}, remoteVal);
        Object.keys(localVal).forEach((k) => {
          const a = out[k];
          const b = localVal[k];
          if (!a) {
            out[k] = b;
          } else if (typeof a === "object" && typeof b === "object") {
            const aTs = Number(a.lastWrong || a.ts || 0);
            const bTs = Number(b.lastWrong || b.ts || 0);
            out[k] = bTs >= aTs ? Object.assign({}, a, b) : Object.assign({}, b, a);
          } else {
            out[k] = b;
          }
        });
        return out;
      }
    }

    // 測驗歷史紀錄（保留最近 50 筆）
    if (key.endsWith("_history_v1")) {
      const arrA = Array.isArray(remoteVal) ? remoteVal : [];
      const arrB = Array.isArray(localVal) ? localVal : [];
      const seen = new Set();
      const out = [];
      arrA.concat(arrB).forEach((item) => {
        const sig = JSON.stringify(item);
        if (seen.has(sig)) return;
        seen.add(sig);
        out.push(item);
      });
      return out.slice(-50);
    }

    return localVal;
  }

  function snapshotLocalRecords() {
    const records = {};
    TRACKED_KEYS.forEach((k) => {
      try {
        const raw = origGetItem.call(window.localStorage, k);
        if (raw !== null) {
          const parsed = safeParse(raw);
          if (parsed !== null) records[k] = parsed;
        }
      } catch {
        // ignore
      }
    });
    return records;
  }

  function writeLocalRecordInternal(key, val) {
    const str = JSON.stringify(val);
    internalWrite = true;
    try {
      origSetItem.call(window.localStorage, key, str);
    } catch {
      showBanner("<b>提醒：目前瀏覽器禁止保存本機資料</b>（可能是私密／無痕瀏覽）。請點右上角「🔐 學員登入」啟用雲端保存，或改用一般分頁開啟！");
    } finally {
      internalWrite = false;
    }
    idbSet(key, str);
  }

  /* ---------- 3. 頁頂提醒橫幅與雲端同步小狀態列 ---------- */
  function injectStyles() {
    if (document.getElementById("jy-sync-style")) return;
    const style = document.createElement("style");
    style.id = "jy-sync-style";
    style.textContent = `
      .jy-env-banner{background:#fff4d6;color:#5a3b00;border-bottom:2px solid #e0a800;padding:10px 14px;font-size:.92rem;line-height:1.5;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;position:relative;z-index:900}
      .jy-env-banner b{color:#7a4b00}
      .jy-env-banner-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
      .jy-env-btn{border:1px solid #b58100;background:#fff;color:#5a3b00;border-radius:8px;padding:5px 11px;font-weight:700;cursor:pointer;font-size:.86rem}
      .jy-env-btn.primary{background:#1b365d;border-color:#1b365d;color:#fff}
      .jy-sync-toast{position:fixed;left:16px;bottom:16px;z-index:950;background:#1b365d;color:#fff;padding:8px 14px;border-radius:999px;font-size:.85rem;font-weight:700;box-shadow:0 6px 18px rgba(0,0,0,.18);opacity:0;transform:translateY(8px);transition:opacity .25s,transform .25s;pointer-events:none}
      .jy-sync-toast.show{opacity:1;transform:translateY(0)}
      .jy-sync-toast.ok{background:#15803d}
      .jy-sync-toast.warn{background:#b45309}
      [data-theme="dark"] .jy-env-banner{background:#3a2b06;color:#ffe6a3;border-bottom-color:#a67c00}
      [data-theme="dark"] .jy-env-banner b{color:#ffd257}
      [data-theme="dark"] .jy-env-btn{background:#2a1f05;color:#ffe6a3;border-color:#d4a31c}
    `;
    document.head.appendChild(style);
  }

  function showBanner(html) {
    if (storageWarningShown && document.getElementById("jy-env-banner")) return;
    storageWarningShown = true;
    const render = () => {
      injectStyles();
      if (document.getElementById("jy-env-banner")) return;
      const bar = document.createElement("div");
      bar.id = "jy-env-banner";
      bar.className = "jy-env-banner";
      bar.setAttribute("role", "alert");
      const hasLogin = Boolean(window.MathAuth && typeof window.MathAuth.openLoginModal === "function");
      bar.innerHTML = `
        <span>${html}</span>
        <span class="jy-env-banner-actions">
          ${hasLogin ? `<button type="button" class="jy-env-btn primary" id="jy-env-login-btn">🔐 登入學員帳號保存錯題</button>` : ""}
          <button type="button" class="jy-env-btn" id="jy-env-close-btn">我知道了</button>
        </span>
      `;
      document.body.insertBefore(bar, document.body.firstChild);
      const closeBtn = bar.querySelector("#jy-env-close-btn");
      if (closeBtn) closeBtn.addEventListener("click", () => bar.remove());
      const loginBtn = bar.querySelector("#jy-env-login-btn");
      if (loginBtn) {
        loginBtn.addEventListener("click", () => {
          if (window.MathAuth && window.MathAuth.openLoginModal) {
            window.MathAuth.openLoginModal();
          }
        });
      }
    };
    if (document.body) render();
    else document.addEventListener("DOMContentLoaded", render);
  }

  let toastTimer = null;
  function showToast(text, kind) {
    const render = () => {
      injectStyles();
      let el = document.getElementById("jy-sync-toast");
      if (!el) {
        el = document.createElement("div");
        el.id = "jy-sync-toast";
        el.className = "jy-sync-toast";
        document.body.appendChild(el);
      }
      el.textContent = text;
      el.className = "jy-sync-toast show" + (kind ? " " + kind : "");
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        el.classList.remove("show");
      }, 2600);
    };
    if (document.body) render();
    else document.addEventListener("DOMContentLoaded", render);
  }

  /* ---------- 4. 攔截 localStorage 寫入/清除，自動雙重寫入 IndexedDB ＋ 排程雲端同步 ---------- */
  Storage.prototype.setItem = function (key, value) {
    let ok = true;
    try {
      origSetItem.call(this, key, value);
    } catch (e) {
      ok = false;
      if (this === window.localStorage && TRACKED_SET.has(String(key))) {
        showBanner("<b>提醒：目前瀏覽器無法寫入本機紀錄</b>（可能是私密／無痕瀏覽或空間已滿）。請改用 Chrome / Safari 一般分頁，或登入學員帳號啟用雲端保存！");
      }
      throw e;
    } finally {
      if (!internalWrite && this === window.localStorage && TRACKED_SET.has(String(key))) {
        pendingClearedKeys.delete(String(key));
        if (ok) idbSet(String(key), String(value));
        scheduleCloudPush();
      }
    }
  };

  Storage.prototype.removeItem = function (key) {
    try {
      origRemoveItem.call(this, key);
    } finally {
      if (!internalWrite && this === window.localStorage && TRACKED_SET.has(String(key))) {
        pendingClearedKeys.add(String(key));
        idbDel(String(key));
        scheduleCloudPush(true);
      }
    }
  };

  /* ---------- 5. Supabase 雲端同步 ---------- */
  function getSb() {
    if (!window.MathAuth || typeof window.MathAuth.getSupabaseClient !== "function") return null;
    return window.MathAuth.getSupabaseClient();
  }

  function scheduleCloudPush(immediate) {
    if (!syncUser || !cloudReady) return;
    pendingPush = true;
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      syncTimer = null;
      pushToCloud(false);
    }, immediate ? 150 : 700);
  }

  async function pushToCloud(useKeepalive) {
    if (!syncUser || !cloudReady) return;
    if (!pendingPush && !useKeepalive) return;
    const clearedSnapshot = new Set(pendingClearedKeys);
    pendingPush = false;
    pendingClearedKeys.clear();

    const localRecs = snapshotLocalRecords();
    const cfg = window.MathAuth && window.MathAuth.getConfig ? window.MathAuth.getConfig() : null;

    if (useKeepalive && cfg && cfg.supabaseUrl && cfg.supabaseAnonKey && accessToken) {
      try {
        fetch(`${cfg.supabaseUrl}/rest/v1/student_practice_records`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": cfg.supabaseAnonKey,
            "Authorization": `Bearer ${accessToken}`,
            "Prefer": "resolution=merge-duplicates"
          },
          body: JSON.stringify({
            user_id: syncUser.id,
            records: localRecs,
            updated_at: new Date().toISOString()
          }),
          keepalive: true
        }).catch(() => {});
      } catch {
        // ignore
      }
      return;
    }

    const sb = getSb();
    if (!sb) return;

    try {
      // 若沒有明確刪除，先拉一次雲端合併，避免跨分頁覆蓋
      let nextRecords = localRecs;
      if (clearedSnapshot.size === 0) {
        const { data: existing } = await sb
          .from("student_practice_records")
          .select("records")
          .eq("user_id", syncUser.id)
          .maybeSingle();
        if (existing && existing.records && typeof existing.records === "object") {
          const merged = {};
          TRACKED_KEYS.forEach((k) => {
            const m = mergeKeyValue(k, localRecs[k], existing.records[k]);
            if (m !== null && m !== undefined) merged[k] = m;
          });
          nextRecords = merged;
        }
      }

      const { error } = await sb
        .from("student_practice_records")
        .upsert({
          user_id: syncUser.id,
          records: nextRecords,
          updated_at: new Date().toISOString()
        }, { onConflict: "user_id" });

      if (!error) {
        showToast("☁️ 錯題與進度已同步至雲端", "ok");
      } else {
        pendingPush = true;
      }
    } catch {
      pendingPush = true;
    }
  }

  async function pullAndMergeCloud() {
    if (!window.MathAuth || typeof window.MathAuth.init !== "function") return;
    const session = await window.MathAuth.init();
    if (!session || !window.MathAuth.isSupabaseMode || !window.MathAuth.isSupabaseMode()) return;

    const sb = getSb();
    if (!sb) return;

    try {
      const { data: authSess } = await sb.auth.getSession();
      if (!authSess || !authSess.session || !authSess.session.user) return;
      syncUser = authSess.session.user;
      accessToken = authSess.session.access_token || "";

      const { data, error } = await sb
        .from("student_practice_records")
        .select("records")
        .eq("user_id", syncUser.id)
        .maybeSingle();

      if (error) {
        // 資料表尚未建立時靜默退回本機雙重備份，不干擾使用
        cloudReady = false;
        return;
      }

      cloudReady = true;
      const remoteRecs = (data && data.records && typeof data.records === "object") ? data.records : {};
      const localRecs = snapshotLocalRecords();
      const merged = {};
      let localChanged = false;
      let remoteNeedsUpdate = !data;

      TRACKED_KEYS.forEach((k) => {
        const lVal = localRecs[k];
        const rVal = remoteRecs[k];
        if (lVal === undefined && rVal === undefined) return;
        const mVal = mergeKeyValue(k, lVal, rVal);
        if (mVal === undefined || mVal === null) return;
        merged[k] = mVal;
        if (JSON.stringify(lVal) !== JSON.stringify(mVal)) {
          writeLocalRecordInternal(k, mVal);
          localChanged = true;
        }
        if (JSON.stringify(rVal) !== JSON.stringify(mVal)) {
          remoteNeedsUpdate = true;
        }
      });

      if (remoteNeedsUpdate && Object.keys(merged).length > 0) {
        await sb.from("student_practice_records").upsert({
          user_id: syncUser.id,
          records: merged,
          updated_at: new Date().toISOString()
        }, { onConflict: "user_id" });
      }

      if (localChanged) {
        window.dispatchEvent(new CustomEvent("jy:records-synced", { detail: { source: "cloud" } }));
        showToast(`☁️ 已載回 ${session.name || "學員"} 的雲端錯題紀錄`, "ok");
      } else {
        showToast(`☁️ 雲端錯題同步已開啟（${session.name || "學員"}）`, "ok");
      }
    } catch {
      // ignore network error, keep local backup
    }
  }

  /* ---------- 6. 開頁啟動流程 ---------- */
  async function boot() {
    // 申請瀏覽器永久儲存
    try {
      if (navigator.storage && typeof navigator.storage.persist === "function") {
        navigator.storage.persist().catch(() => {});
      }
    } catch {
      // ignore
    }

    // 偵測 LINE / FB / IG / WeChat 內建瀏覽器或唯讀 localStorage
    const ua = navigator.userAgent || "";
    const isInApp = /Line\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(ua);
    let lsWritable = true;
    try {
      const tk = "__jy_ls_test__";
      origSetItem.call(window.localStorage, tk, "1");
      origRemoveItem.call(window.localStorage, tk);
    } catch {
      lsWritable = false;
    }

    // 先從 IndexedDB 還原被清掉的 localStorage
    let restoredFromIdb = false;
    const localBefore = snapshotLocalRecords();
    const idbResults = await Promise.all(TRACKED_KEYS.map((k) => idbGet(k)));
    TRACKED_KEYS.forEach((k, idx) => {
      const raw = idbResults[idx];
      if (!raw) return;
      const idbVal = safeParse(raw);
      if (idbVal === null) return;
      const merged = mergeKeyValue(k, localBefore[k], idbVal);
      if (JSON.stringify(localBefore[k]) !== JSON.stringify(merged)) {
        writeLocalRecordInternal(k, merged);
        restoredFromIdb = true;
      }
    });
    if (restoredFromIdb) {
      window.dispatchEvent(new CustomEvent("jy:records-synced", { detail: { source: "idb" } }));
    }

    // 再嘗試與 Supabase 雲端同步
    await pullAndMergeCloud();

    // 若尚未登入雲端，且處於高風險環境（無痕或 LINE 內建瀏覽器），顯示提醒
    if (!syncUser) {
      if (!lsWritable) {
        showBanner("<b>提醒：目前瀏覽器禁止保存本機紀錄</b>（可能是私密／無痕瀏覽），關掉手機後錯題會歸零！請改用 Chrome / Safari 一般分頁，或登入學員帳號啟用雲端保存。");
      } else if (isInApp) {
        showBanner("<b>提醒：您正使用 App 內建瀏覽器（如 LINE）開啟</b>，關掉後錯題容易被清掉！請點選單改用 <b>Chrome / Safari</b> 開啟，或登入學員帳號自動雲端保存錯題。");
      }
    }

    // 手機鎖屏／切背景／關分頁前補存
    const flush = () => {
      const recs = snapshotLocalRecords();
      Object.keys(recs).forEach((k) => idbSet(k, JSON.stringify(recs[k])));
      if (syncUser && cloudReady && pendingPush) {
        pushToCloud(true);
      }
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flush();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.JYPracticeSync = {
    syncNow: pullAndMergeCloud,
    pushNow: () => pushToCloud(false)
  };
})();
