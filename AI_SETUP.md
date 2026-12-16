# 競業私塾 AI 工具（Gemini API）Supabase 設定指南

為了確保您的 **Google Gemini API Key** 絕對安全（不外洩在公開的 GitHub Pages 前端程式碼中），所有 AI 功能（英文作文批改、國寫批改、AI 仿學測出題、AI 錯題分析）都會透過 Supabase Edge Function `ai-tools` 轉呼叫 Gemini API。

## 設定步驟（全程透過 Supabase 網頁後台，約 2 分鐘）

### 步驟 1：把 Gemini API Key 存進 Supabase Secrets
1. 登入 [Supabase Dashboard](https://supabase.com/dashboard)，開啟您的專案（`gibwqnsrvbdobbreimxc`）。
2. 左側選單點選 **Edge Functions** → **Secrets**（或 Project Settings → Edge Functions）。
3. 新增一筆 Secret：
   - **Name**：`GEMINI_API_KEY`
   - **Value**：貼上您的 Google Gemini API Key（可在 Google AI Studio 取得）
4. 點選 **Save** 儲存。
   - （選填）如果想指定其他 Gemini 模型，可再新增 `GEMINI_MODEL`，預設已使用 `gemini-2.5-flash`（速度快、支援多張手寫照片批改）。

### 步驟 2：建立並部署 `ai-tools` Edge Function
1. 在 Supabase 左側選單點選 **Edge Functions** → **Deploy a new function** → 選擇 **Via Editor**。
2. 函式名稱（Function name）請完全一致填入：`ai-tools`
3. 打開本專案的 `supabase/functions/ai-tools/index.ts`，全選複製並貼上覆蓋編輯器內容。
4. 點選 **Deploy function** 部署。

### 步驟 3：關閉 JWT 驗證（讓學生免登入即可使用）
1. 部署完成後，進入 `ai-tools` 函式頁面的 **Details**（或 Settings）。
2. 找到 **Verify JWT with legacy secret**（或 Enforce JWT Verification）選項，將它**關閉（OFF）**並儲存（與先前 `teacher-admin` 的設定相同）。

完成以上 3 步後，公開網站上的「AI 英文作文批改」、「國寫批改」、「AI 仿學測詞彙練習」與「我的錯題本 → 錯題分析」就會立即連線啟用！
（註：在尚未完成上述設定前，歷屆題庫練習與錯題本仍可 100% 正常使用，作文批改也會自動切換為內建的文字規則初評作為備援。）
