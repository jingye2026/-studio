/* ==========================================================================
   會員驗證與老師管理引擎（正式 Supabase 雲端模式 ＋ 本機展示模式）
   - 正式模式（mode: "supabase"）：
     1. 登入／登出走 Supabase Auth，前端完全不存放任何密碼或高權限金鑰
     2. 每次開啟頁面即時向伺服器核對 member_profiles.active，退班停權立即踢出
     3. 老師管理後台透過 teacher-admin Edge Function 與 RLS 安全執行開通／停權／刪除
   ========================================================================== */

(function () {
  const MEMBERS_KEY = "math_note_members_v1";
  const SESSION_KEY = "math_note_session_v1";

  const DEFAULT_MEMBERS = [
    {
      id: "m-101",
      username: "s101",
      password: "1234",
      name: "王小明",
      className: "國二 A 班",
      active: true,
      note: "在班學員（示範帳號）",
      createdAt: "2026-09-01"
    },
    {
      id: "m-102",
      username: "s102",
      password: "1234",
      name: "陳小華",
      className: "國一基礎班",
      active: false,
      note: "已退班停權（示範被擋帳號）",
      createdAt: "2026-09-05"
    },
    {
      id: "m-103",
      username: "s103",
      password: "1234",
      name: "林佳穎",
      className: "國三會考衝刺班",
      active: true,
      note: "在班學員",
      createdAt: "2026-09-10"
    }
  ];

  let supaClient = null;
  let cachedSession = null;
  let initPromise = null;

  function getConfig() {
    return window.MATH_AUTH_CONFIG || {
      mode: "demo",
      supabaseUrl: "",
      supabaseAnonKey: "",
      studentEmailDomain: "mathnote.local",
      adminFunctionName: "teacher-admin",
      demoTeacher: { username: "teacher", password: "admin123", name: "班導老師" }
    };
  }

  function isSupabaseMode() {
    const cfg = getConfig();
    return cfg.mode === "supabase" && Boolean(cfg.supabaseUrl) && Boolean(cfg.supabaseAnonKey);
  }

  function toAuthEmail(input) {
    const raw = (input || "").trim();
    if (raw.includes("@")) return raw;
    const domain = getConfig().studentEmailDomain || "mathnote.local";
    return `${raw.toLowerCase()}@${domain}`;
  }

  function getSupabaseClient() {
    if (!isSupabaseMode()) return null;
    if (supaClient) return supaClient;
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      console.error("Supabase SDK 尚未載入，請確認網路連線或 script 標籤。");
      return null;
    }
    const cfg = getConfig();
    supaClient = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
    return supaClient;
  }

  /* ---------- 本機展示模式儲存 ---------- */
  function loadLocalMembers() {
    try {
      const raw = localStorage.getItem(MEMBERS_KEY);
      if (!raw) {
        localStorage.setItem(MEMBERS_KEY, JSON.stringify(DEFAULT_MEMBERS));
        return DEFAULT_MEMBERS.map((m) => ({ ...m }));
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : DEFAULT_MEMBERS.map((m) => ({ ...m }));
    } catch {
      return DEFAULT_MEMBERS.map((m) => ({ ...m }));
    }
  }

  function saveLocalMembers(list) {
    try {
      localStorage.setItem(MEMBERS_KEY, JSON.stringify(list));
    } catch {
      // ignore
    }
  }

  function readLocalSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const sess = JSON.parse(raw);
      if (!sess || !sess.username) return null;
      if (sess.role === "admin") return sess;

      const members = loadLocalMembers();
      const found = members.find((m) => m.username === sess.username);
      if (!found || !found.active) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return {
        role: "student",
        id: found.id,
        username: found.username,
        name: found.name,
        className: found.className
      };
    } catch {
      return null;
    }
  }

  /* ---------- 初始化（每頁載入時呼叫一次，向雲端核對即時權限） ---------- */
  async function init() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      if (!isSupabaseMode()) {
        cachedSession = readLocalSession();
        return cachedSession;
      }

      const sb = getSupabaseClient();
      if (!sb) {
        cachedSession = null;
        return null;
      }

      const { data: sessData } = await sb.auth.getSession();
      const user = sessData && sessData.session ? sessData.session.user : null;
      if (!user) {
        cachedSession = null;
        return null;
      }

      const { data: profile, error } = await sb
        .from("member_profiles")
        .select("id, username, display_name, class_name, role, active")
        .eq("id", user.id)
        .single();

      // 只要被老師停權 (active = false) 或刪除，立刻自動登出！
      if (error || !profile || !profile.active) {
        await sb.auth.signOut().catch(() => {});
        cachedSession = null;
        return null;
      }

      cachedSession = {
        role: profile.role === "admin" ? "admin" : "student",
        id: profile.id,
        username: profile.username,
        name: profile.display_name,
        className: profile.class_name || ""
      };
      return cachedSession;
    })();
    return initPromise;
  }

  function getSession() {
    if (!isSupabaseMode()) {
      cachedSession = readLocalSession();
    }
    return cachedSession;
  }

  function hasSolveAccess() {
    const s = getSession();
    return Boolean(s && (s.role === "admin" || s.role === "student"));
  }

  function isAdmin() {
    const s = getSession();
    return Boolean(s && s.role === "admin");
  }

  /* ---------- 登入 / 登出 ---------- */
  async function login(username, password) {
    const u = (username || "").trim();
    const p = (password || "").trim();
    if (!u || !p) {
      return { ok: false, message: "請輸入帳號與密碼！" };
    }

    if (isSupabaseMode()) {
      const sb = getSupabaseClient();
      if (!sb) return { ok: false, message: "無法連線至 Supabase，請檢查網路或設定檔。" };

      const email = toAuthEmail(u);
      const { data, error } = await sb.auth.signInWithPassword({ email, password: p });
      if (error || !data || !data.user) {
        const rawMsg = (error && error.message) ? error.message : "unknown";
        let hint = "帳號或密碼錯誤";
        if (/email logins are disabled/i.test(rawMsg)) {
          hint = "Supabase 的「Enable Email provider」被關掉了，請到 Authentication → Providers → Email 重新開啟它（只關 Allow new users to sign up）！";
        } else if (/email not confirmed/i.test(rawMsg)) {
          hint = "這個信箱尚未確認（建立帳號時漏勾 Auto Confirm User），請到 Authentication → Users 幫它點 Confirm user！";
        } else if (/invalid api key/i.test(rawMsg)) {
          hint = "API Key 格式不符，請改複製 Legacy anon public key（eyJ 開頭）！";
        } else if (/invalid login credentials/i.test(rawMsg)) {
          hint = "帳號不存在或密碼不符（請確認已在專案的 Authentication → Users 裡建立此帳號，且大小寫一致）";
        }
        return { ok: false, message: `${hint}（Supabase 原訊：${rawMsg}）` };
      }

      const { data: profile, error: profErr } = await sb
        .from("member_profiles")
        .select("id, username, display_name, class_name, role, active")
        .eq("id", data.user.id)
        .single();

      if (profErr || !profile) {
        await sb.auth.signOut().catch(() => {});
        return { ok: false, message: "查無此學員權限資料，請聯繫老師確認是否已開通。" };
      }

      if (!profile.active) {
        await sb.auth.signOut().catch(() => {});
        return { ok: false, message: "此帳號目前已停權（退班或尚未啟用），無法進入學員解題專區。" };
      }

      cachedSession = {
        role: profile.role === "admin" ? "admin" : "student",
        id: profile.id,
        username: profile.username,
        name: profile.display_name,
        className: profile.class_name || ""
      };
      return { ok: true, session: cachedSession, message: `登入成功！歡迎 ${profile.display_name}！` };
    }

    // 本機展示模式
    const cfg = getConfig();
    const teacher = cfg.demoTeacher || { username: "teacher", password: "admin123", name: "班導老師" };
    if (u === teacher.username) {
      if (p === teacher.password) {
        const sess = { role: "admin", username: teacher.username, name: teacher.name };
        localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
        cachedSession = sess;
        return { ok: true, session: sess, message: `歡迎回來，${teacher.name}！` };
      }
      return { ok: false, message: "老師管理員密碼錯誤，請再確認。" };
    }

    const members = loadLocalMembers();
    const found = members.find((m) => m.username.toLowerCase() === u.toLowerCase());
    if (!found) {
      return { ok: false, message: "查無此學員帳號（或已被老師刪除）。若剛報名請聯繫老師開通！" };
    }
    if (found.password !== p) {
      return { ok: false, message: "密碼錯誤，請再確認或請老師幫忙重設密碼。" };
    }
    if (!found.active) {
      return { ok: false, message: "此帳號目前已停權（退班或尚未啟用），無法進入學員解題專區。" };
    }

    const sess = {
      role: "student",
      id: found.id,
      username: found.username,
      name: found.name,
      className: found.className
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
    cachedSession = sess;
    return { ok: true, session: sess, message: `登入成功！歡迎 ${found.name}，已解鎖所有學員解題專區！` };
  }

  async function logout() {
    if (isSupabaseMode()) {
      const sb = getSupabaseClient();
      if (sb) await sb.auth.signOut().catch(() => {});
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
    cachedSession = null;
  }

  /* ---------- 呼叫雲端 teacher-admin Edge Function ---------- */
  async function invokeAdminFunction(body) {
    const sb = getSupabaseClient();
    if (!sb) return { ok: false, message: "Supabase 尚未連線。" };
    const cfg = getConfig();
    const fnName = cfg.adminFunctionName || "teacher-admin";
    const { data, error } = await sb.functions.invoke(fnName, { body });
    if (error) {
      if (error.context && typeof error.context.json === "function") {
        try {
          const errBody = await error.context.json();
          if (errBody && errBody.message) {
            return { ok: false, message: errBody.message };
          }
        } catch {
          // ignore JSON parse failure
        }
      }
      const detail = error.message ? `（${error.message}）` : "";
      return {
        ok: false,
        edgeMissing: true,
        message: `無法呼叫雲端管理函式「${fnName}」${detail}`
      };
    }
    return data || { ok: false, message: "伺服器未回傳結果。" };
  }

  /* ---------- 老師管理功能（async 統一介面） ---------- */
  async function fetchMembers() {
    if (!isAdmin()) return [];
    if (!isSupabaseMode()) return loadLocalMembers();

    const sb = getSupabaseClient();
    const { data, error } = await sb
      .from("member_profiles")
      .select("id, username, display_name, class_name, active, note, created_at")
      .eq("role", "student")
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return data.map((row) => ({
      id: row.id,
      username: row.username,
      password: "（雲端加密儲存）",
      name: row.display_name,
      className: row.class_name || "未分班",
      active: Boolean(row.active),
      note: row.note || "",
      createdAt: (row.created_at || "").slice(0, 10)
    }));
  }

  async function addMember({ name, username, password, className, note }) {
    if (!isAdmin()) return { ok: false, message: "需要老師管理員權限。" };
    const cleanName = (name || "").trim();
    const cleanUser = (username || "").trim();
    const cleanPass = (password || "").trim();
    if (!cleanName || !cleanUser || !cleanPass) {
      return { ok: false, message: "請完整填寫學生姓名、登入帳號與初始密碼。" };
    }

    if (isSupabaseMode()) {
      return await invokeAdminFunction({
        action: "create_student",
        name: cleanName,
        username: cleanUser,
        password: cleanPass,
        className: (className || "未分班").trim(),
        domain: getConfig().studentEmailDomain || "mathnote.local"
      });
    }

    const cfg = getConfig();
    if (cfg.demoTeacher && cleanUser.toLowerCase() === cfg.demoTeacher.username.toLowerCase()) {
      return { ok: false, message: "此帳號與老師管理員重複，請換一個學號／帳號。" };
    }

    const list = loadLocalMembers();
    if (list.some((m) => m.username.toLowerCase() === cleanUser.toLowerCase())) {
      return { ok: false, message: `帳號「${cleanUser}」已經存在，請換一個帳號。` };
    }

    const today = new Date().toISOString().slice(0, 10);
    const newItem = {
      id: "m-" + Date.now(),
      name: cleanName,
      username: cleanUser,
      password: cleanPass,
      className: (className || "未分班").trim(),
      note: (note || "").trim(),
      active: true,
      createdAt: today
    };
    list.unshift(newItem);
    saveLocalMembers(list);
    return { ok: true, member: newItem, message: `已開通學員「${cleanName}（${cleanUser}）」的解題專區資格！` };
  }

  async function toggleMemberActive(id, currentActive) {
    if (!isAdmin()) return { ok: false, message: "需要老師管理員權限。" };

    if (isSupabaseMode()) {
      const nextActive = !currentActive;
      // 優先走 Edge Function（停權時同步強制登出對方所有裝置）；若尚未部署 Edge Function，自動退回 RLS 直接更新！
      const fnRes = await invokeAdminFunction({ action: "toggle_active", id, active: nextActive });
      if (fnRes.ok || !fnRes.edgeMissing) return fnRes;

      const sb = getSupabaseClient();
      const { error } = await sb
        .from("member_profiles")
        .update({ active: nextActive })
        .eq("id", id)
        .eq("role", "student");
      if (error) return { ok: false, message: `更新狀態失敗：${error.message}` };
      return {
        ok: true,
        message: nextActive ? "已恢復該生學員資格（🟢 在班啟用中）。" : "已停權該生（🔴 退班停權），對方下次重整即無法讀取解題區！"
      };
    }

    const list = loadLocalMembers();
    const item = list.find((m) => m.id === id);
    if (!item) return { ok: false, message: "找不到該學員資料。" };
    item.active = !item.active;
    saveLocalMembers(list);
    return {
      ok: true,
      member: item,
      message: item.active
        ? `已恢復「${item.name}」的學員權限（🟢 在班使用中）。`
        : `已停權「${item.name}」（🔴 退班停權），該生立即無法進入解題專區！`
    };
  }

  async function updateMemberPassword(id, newPassword) {
    if (!isAdmin()) return { ok: false, message: "需要老師管理員權限。" };
    const p = (newPassword || "").trim();
    if (!p) return { ok: false, message: "新密碼不能為空白。" };

    if (isSupabaseMode()) {
      return await invokeAdminFunction({ action: "reset_password", id, password: p });
    }

    const list = loadLocalMembers();
    const item = list.find((m) => m.id === id);
    if (!item) return { ok: false, message: "找不到該學員資料。" };
    item.password = p;
    saveLocalMembers(list);
    return { ok: true, message: `已更新「${item.name}」的密碼。` };
  }

  async function deleteMember(id) {
    if (!isAdmin()) return { ok: false, message: "需要老師管理員權限。" };

    if (isSupabaseMode()) {
      return await invokeAdminFunction({ action: "delete_student", id });
    }

    const list = loadLocalMembers();
    const target = list.find((m) => m.id === id);
    if (!target) return { ok: false, message: "找不到該學員資料。" };
    saveLocalMembers(list.filter((m) => m.id !== id));
    return { ok: true, message: `已永久刪除學員「${target.name}（${target.username}）」，權限已徹底撤銷！` };
  }

  function resetDemoMembers() {
    if (!isAdmin() || isSupabaseMode()) return { ok: false, message: "僅限本機展示模式使用。" };
    saveLocalMembers(DEFAULT_MEMBERS.map((m) => ({ ...m })));
    return { ok: true, message: "已重設為預設示範名單。" };
  }

  /* ---------- 全站共用登入彈窗 ---------- */
  function ensureLoginModal() {
    if (document.getElementById("math-login-modal")) return document.getElementById("math-login-modal");

    const modal = document.createElement("div");
    modal.id = "math-login-modal";
    modal.className = "modal-backdrop";
    modal.innerHTML = `
      <div class="modal-card" style="max-width:460px;" role="dialog" aria-modal="true" aria-label="學員與老師登入">
        <div class="modal-head">
          <h3>🔐 班內學員／老師登入</h3>
          <button type="button" class="btn btn-sm" id="login-close-btn">✕ 關閉</button>
        </div>

        <form id="math-login-form" style="display:grid;gap:12px;">
          <div>
            <label for="login-user" style="display:block;font-weight:800;font-size:0.9rem;margin-bottom:4px;">
              ${isSupabaseMode() ? "帳號（學號或老師 Email）" : "帳號（學號或老師帳號）"}
            </label>
            <input id="login-user" type="text" autocomplete="username" placeholder="${isSupabaseMode() ? "學生輸學號如 s101；老師輸 Email" : "例如 s101 或 teacher"}"
                   style="width:100%;padding:9px 12px;border-radius:10px;border:1.8px solid var(--border);background:var(--surface);">
          </div>
          <div>
            <label for="login-pass" style="display:block;font-weight:800;font-size:0.9rem;margin-bottom:4px;">密碼</label>
            <input id="login-pass" type="password" autocomplete="current-password" placeholder="請輸入密碼"
                   style="width:100%;padding:9px 12px;border-radius:10px;border:1.8px solid var(--border);background:var(--surface);">
          </div>
          <div id="login-msg" class="quiz-msg"></div>
          <button type="submit" id="login-submit-btn" class="btn btn-primary" style="padding:10px;">立即登入解鎖解題專區</button>
        </form>

        ${!isSupabaseMode() ? `
          <div style="margin-top:14px;padding:12px;border-radius:11px;background:var(--surface-alt);border:1.5px dashed var(--border-soft);font-size:0.84rem;">
            <div style="font-weight:800;margin-bottom:6px;color:var(--warn);">🧪 本機展示模式・一鍵帶入測試帳號：</div>
            <div style="display:grid;gap:6px;">
              <button type="button" class="btn btn-sm btn-soft" data-fill-login="s101:1234" style="justify-content:flex-start;">🟢 在班學員：<code>s101</code> / <code>1234</code>（王小明・可進解題區）</button>
              <button type="button" class="btn btn-sm btn-soft" data-fill-login="s102:1234" style="justify-content:flex-start;">🔴 已退班學員：<code>s102</code> / <code>1234</code>（陳小華・會被擋下）</button>
              <button type="button" class="btn btn-sm btn-soft" data-fill-login="teacher:admin123" style="justify-content:flex-start;">👑 老師管理員：<code>teacher</code> / <code>admin123</code>（可進中文後台）</button>
            </div>
          </div>
        ` : `
          <div style="margin-top:12px;font-size:0.82rem;color:var(--ink-muted);text-align:center;">
            🔒 由 Supabase 雲端伺服器加密驗證・本網站不開放自行註冊，帳號由老師統一開通
          </div>
        `}
      </div>
    `;
    document.body.appendChild(modal);

    const close = () => modal.classList.remove("open");
    modal.querySelector("#login-close-btn").addEventListener("click", close);

    // 只有「按下與放開」都在背景遮罩上才關閉，避免反白拖曳刪除文字時滑出邊界導致登入視窗閃退
    let backdropDown = false;
    modal.addEventListener("pointerdown", (e) => {
      backdropDown = e.target === modal;
    });
    modal.addEventListener("click", (e) => {
      if (backdropDown && e.target === modal) close();
      backdropDown = false;
    });

    modal.querySelectorAll("[data-fill-login]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [u, p] = btn.getAttribute("data-fill-login").split(":");
        modal.querySelector("#login-user").value = u;
        modal.querySelector("#login-pass").value = p;
      });
    });

    modal.querySelector("#math-login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const u = modal.querySelector("#login-user").value;
      const p = modal.querySelector("#login-pass").value;
      const msg = modal.querySelector("#login-msg");
      const btn = modal.querySelector("#login-submit-btn");

      btn.disabled = true;
      btn.textContent = "驗證中⋯";
      const res = await login(u, p);
      btn.disabled = false;
      btn.textContent = "立即登入解鎖解題專區";

      if (res.ok) {
        msg.className = "quiz-msg show good";
        msg.textContent = "🎉 " + res.message;
        setTimeout(() => {
          close();
          if (typeof modal._onSuccess === "function") {
            modal._onSuccess(res.session);
          } else {
            window.location.reload();
          }
        }, 300);
      } else {
        msg.className = "quiz-msg show bad";
        msg.textContent = "❌ " + res.message;
      }
    });

    return modal;
  }

  function openLoginModal(onSuccess) {
    const modal = ensureLoginModal();
    modal._onSuccess = onSuccess || null;
    const msg = modal.querySelector("#login-msg");
    msg.className = "quiz-msg";
    msg.textContent = "";
    modal.classList.add("open");
    setTimeout(() => {
      const inp = modal.querySelector("#login-user");
      if (inp) inp.focus();
    }, 50);
  }

  window.MathAuth = {
    init,
    getConfig,
    getSupabaseClient,
    isSupabaseMode,
    fetchMembers,
    getSession,
    hasSolveAccess,
    isAdmin,
    login,
    logout,
    addMember,
    toggleMemberActive,
    updateMemberPassword,
    deleteMember,
    resetDemoMembers,
    openLoginModal
  };
})();
