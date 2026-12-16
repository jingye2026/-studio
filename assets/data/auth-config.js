/* ==========================================================================
   會員系統設定檔（數畫筆記）
   1. 本機試玩：mode 維持 "demo"
   2. 正式上線：將 mode 改為 "supabase"，並填入 Supabase Project URL 與 anon public key
      （⚠️ 注意：只填公開用的 anon key，絕對不要填 service_role secret key！）
   詳細步驟請見 SUPABASE_SETUP.md
   ========================================================================== */

window.MATH_AUTH_CONFIG = {
  mode: "supabase",
  supabaseUrl: "https://gibwqnsrvbdobbreimxc.supabase.co",
  supabaseAnonKey: "sb_publishable_Nga3PaECDNg1qwazqZHU5g_gaVM5ISc",
  // 學生輸入簡短學號（如 s101）時自動補上的虛擬網域（免去學生記長 Email 的麻煩，需使用合法 TLD 以通過 Supabase 驗證）
  studentEmailDomain: "jingye-studio.com",
  // 老師管理後台呼叫的 Supabase Edge Function 名稱
  adminFunctionName: "teacher-admin"
};
