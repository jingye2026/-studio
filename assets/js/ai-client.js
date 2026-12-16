/* ==========================================================================
   競業私塾 AI 工具客戶端（透過 Supabase Edge Function `ai-tools` 呼叫 Gemini API）
   - API Key 安全存放於 Supabase Secrets（GEMINI_API_KEY），絕不暴露於前端
   ========================================================================== */
(function () {
  function getConfig() {
    var cfg = window.MATH_AUTH_CONFIG || {};
    var url = (cfg.supabaseUrl || "").replace(/\/+$/, "");
    var key = cfg.supabaseAnonKey || "";
    var fnName = cfg.aiFunctionName || "ai-tools";
    return { url: url, key: key, fnName: fnName };
  }

  async function callAI(action, payload, signal) {
    var cfg = getConfig();
    if (!cfg.url || !cfg.key) {
      throw new Error("尚未設定 Supabase 連線資訊，無法連線至 AI 後端。");
    }
    var endpoint = cfg.url + "/functions/v1/" + encodeURIComponent(cfg.fnName);
    var body = Object.assign({ action: action }, payload || {});
    var response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": cfg.key,
        "Authorization": "Bearer " + cfg.key,
      },
      body: JSON.stringify(body),
      signal: signal || undefined,
    });

    var data = null;
    try {
      data = await response.json();
    } catch (e) {
      data = null;
    }

    if (!response.ok) {
      var errMsg =
        (data && (data.error || data.message)) ||
        ("AI 後端回應異常（HTTP " + response.status + "）");
      throw new Error(String(errMsg));
    }
    if (data && data.error) {
      throw new Error(String(data.error));
    }
    return data;
  }

  window.JingyeAI = {
    call: callAI,
  };
})();
