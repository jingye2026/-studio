/* ==========================================================================
   全站單元目錄與學習地圖資料（國中三個年級：七年級／八年級／九年級）
   新增單元只要在此登記（或把 ready 改為 true）並新增 assets/units/<id>.js
   ========================================================================== */

window.MATH_CATALOG = {
  version: "20261211j",
  siteName: "競業私塾",
  siteTagline: "專屬您的教育探險家｜國中數學互動學習站",
  facebookUrl: "https://www.facebook.com/profile.php?id=61586266143871&locale=zh_TW",
  units: [
    /* ==================== 七年級（國一）計算地基六部曲 ==================== */
    {
      id: "j7-neg",
      zone: "calc",
      stage: "g7",
      stageLabel: "國中七年級（國一）",
      grade: "國一上",
      chapter: "第一章 正負數與整數運算",
      code: "七上・1-1",
      title: "正負數加減乘除與去括號",
      shortDesc: "用正負籌碼抵消與數線移動秒懂加減法，徹底解決 a − (−b) 去括號變號，以及連乘除「數負號個數定正負」。",
      ready: true,
      tags: ["正負數加減", "去括號變號", "負負得正"],
      prereq: [],
      next: ["j7-pow", "j7-ops"],
      curriculum: {
        domain: "數與量（N）",
        code: "N-7-3 / N-7-4",
        desc: "理解負數意義與數線表示，熟練正負數的加減乘除與去括號規則。"
      }
    },
    {
      id: "j7-pow",
      zone: "calc",
      stage: "g7",
      stageLabel: "國中七年級（國一）",
      grade: "國一上",
      chapter: "第一章 整數的乘方",
      code: "七上・1-2",
      title: "負數的乘方與括號陷阱",
      shortDesc: "徹底搞懂 -5² = -25、(-5)² = 25、(-5²) = -25、-(-5)² = -25 的差別！用「次方透視光罩」一眼看穿次方到底管誰。",
      ready: true,
      tags: ["-5² vs (-5)²", "括號優先順序", "偶奇次方"],
      prereq: ["j7-neg"],
      next: ["j7-ops"],
      curriculum: {
        domain: "數與量（N）",
        code: "N-7-6 / N-7-7",
        desc: "理解負數乘方的意義與括號對運算順序的影響，區分底數是否包含負號。"
      }
    },
    {
      id: "j7-ops",
      zone: "calc",
      stage: "g7",
      stageLabel: "國中七年級（國一）",
      grade: "國一上",
      chapter: "第一章 四則運算與運算律",
      code: "七上・1-3",
      title: "四則運算：結合律與分配律",
      shortDesc: "先乘除後加減怎麼排順序？用結合律湊整百速算（避開減除亂結合陷阱），練熟分配律「展開變號」與「提出公因數」。",
      ready: true,
      tags: ["結合律湊整", "分配律展開", "提出公因數"],
      prereq: ["j7-neg", "j7-pow"],
      next: ["j7-gcd", "j7-linear", "j8-poly"],
      curriculum: {
        domain: "數與量（N）",
        code: "N-7-4",
        desc: "熟練整數四則混合運算，能靈活運用交換律、結合律與分配律簡化計算。"
      }
    },
    {
      id: "j7-gcd",
      zone: "calc",
      stage: "g7",
      stageLabel: "國中七年級（國一）",
      grade: "國一上",
      chapter: "第二章 因數分解與分數運算",
      code: "七上・2-2",
      title: "最大公因數與最小公倍數",
      shortDesc: "用標準分解式「指數比大小」秒分 GCD（取共同小次方）vs LCM（全取大次方），並練應用題切塊 vs 相遇判別。",
      ready: true,
      tags: ["標準分解式", "GCD vs LCM", "應用題判別"],
      prereq: ["j7-ops"],
      next: ["j7-ratio"],
      curriculum: {
        domain: "數與量（N）",
        code: "N-7-1 / N-7-2",
        desc: "理解質因數分解與標準分解式，熟練求最大公因數與最小公倍數並應用於生活問題。"
      }
    },
    {
      id: "j7-linear",
      zone: "calc",
      stage: "g7",
      stageLabel: "國中七年級（國一）",
      grade: "國一上",
      chapter: "第三章 一元一次方程式",
      code: "七上・3-2",
      title: "一元一次方程式：移項與去分母",
      shortDesc: "點擊算式積木跨過「＝」紅橋看正負變號，並用視覺色塊搞懂去分母「每一項都要同乘最小公倍數」。",
      ready: true,
      tags: ["移項變號", "負號去括號", "去分母"],
      prereq: ["j7-ops"],
      next: ["j7-setx", "j7-ineq", "j7-sys"],
      curriculum: {
        domain: "代數（A）",
        code: "A-7-2",
        desc: "理解等量公理與移項法則的關聯，熟練去分母、去括號與移項求解一元一次方程式。"
      }
    },
    {
      id: "j7-setx",
      zone: "solve",
      stage: "g7",
      stageLabel: "國中七年級（國一）",
      grade: "國一上",
      chapter: "第三章 應用問題列式",
      code: "七上・3-3",
      title: "怎麼設 x：應用題列式破關",
      shortDesc: "用三色螢光筆逐句標出「基準量設 x → 數量關係 → 相等條件」，一眼看懂怎麼把中文翻譯成好算的方程式。",
      ready: true,
      tags: ["怎麼設 x", "找基準量", "文字翻譯列式"],
      prereq: ["j7-linear"],
      next: ["j7-ineq", "j7-sys"],
      curriculum: {
        domain: "代數（A）",
        code: "A-7-3",
        desc: "能從生活情境中挑選合適未知數設為 x，將題目數量關係列成一元一次方程式並求解驗算。"
      }
    },
    {
      id: "j7-ineq",
      zone: "calc",
      stage: "g7",
      stageLabel: "國中七年級（國一）",
      grade: "國一下",
      chapter: "第五章 一元一次不等式",
      code: "七下・5-1",
      title: "一元一次不等式與乘除負數變向",
      shortDesc: "用數線鏡像翻轉動畫秒懂為什麼「同乘除負數，不等號要立刻反轉」，並熟練空心圓 ○ 與實心圓 ● 的數線畫法。",
      ready: true,
      tags: ["乘除負數變向", "不等式求解", "數線空心實心"],
      prereq: ["j7-linear"],
      next: ["j8-quad"],
      curriculum: {
        domain: "代數（A）",
        code: "A-7-7 / A-7-8",
        desc: "理解一元一次不等式的意義與解的數線表示，熟練移項與乘除負數變向運算。"
      }
    },
    {
      id: "j7-sys",
      zone: "calc",
      stage: "g7",
      stageLabel: "國中七年級（國一）",
      grade: "國一下",
      chapter: "第一章 二元一次聯立方程式",
      code: "七下・1-2",
      title: "解二元一次聯立方程式",
      shortDesc: "國中代數計算的核心！親手操作「加減消去法」配係數、防相減變號陷阱，以及「代入消去法」整包加括號替換。",
      ready: true,
      tags: ["加減消去法", "代入消去法", "相減變號"],
      prereq: ["j7-linear"],
      next: ["j7-ratio", "j8-poly"],
      curriculum: {
        domain: "代數（A）",
        code: "A-7-5",
        desc: "能熟練使用代入消去法與加減消去法解二元一次聯立方程式，並將解代回原方程式檢驗正確性。"
      }
    },
    {
      id: "j7-ratio",
      zone: "solve",
      stage: "g7",
      stageLabel: "國中七年級（國一）",
      grade: "國一下",
      chapter: "第三章 比例",
      code: "七下・3-2",
      title: "比、比例式、連比與正反比",
      shortDesc: "一鍵對齊連比「共同橋樑項」配最小公倍數，熟練內項積＝外項積、2x=3y 轉倒數比與正反比判別。",
      ready: true,
      tags: ["連比對齊", "設參數 r", "正比 vs 反比"],
      prereq: ["j7-gcd", "j7-sys"],
      next: ["j9-sim"],
      curriculum: {
        domain: "數與量（N）",
        code: "N-7-9",
        desc: "理解比、比例式、連比及正反比意義，能運用內項積等於外項積與設參數求解比例問題。"
      }
    },

    /* ==================== 八年級（國二）規劃單元 ==================== */
    {
      id: "j8-poly",
      zone: "calc",
      stage: "g8",
      stageLabel: "國中八年級（國二）",
      grade: "國二上",
      chapter: "第一章 乘法公式與多項式",
      code: "八上・1-1",
      title: "乘法公式與多項式加減乘除",
      shortDesc: "用面積圖徹底搞懂 (a ± b)² = a² ± 2ab + b² 為什麼不能漏 2ab，以及多項式相減去括號全變號。",
      ready: true,
      tags: ["乘法公式", "多項式減法變號"],
      prereq: ["j7-ops", "j7-sys"],
      next: ["j8-factor"],
      curriculum: {
        domain: "代數（A）",
        code: "A-8-1 / A-8-2",
        desc: "熟練和的平方、差的平方、平方差乘法公式，及多項式四則運算與去括號變號。"
      }
    },
    {
      id: "j8-sqrt",
      zone: "calc",
      stage: "g8",
      stageLabel: "國中八年級（國二）",
      grade: "國二上",
      chapter: "第二章 平方根與根式運算",
      code: "八上・2-2",
      title: "根式化簡與根號加減",
      shortDesc: "先練質因數兩兩配對化簡，再徹底搞懂 √2 + √2 = 2√2、√2 + √3 不能合併，以及先化簡再找同類方根加減。",
      ready: true,
      tags: ["最簡根式", "√2+√2=2√2", "同類方根加減"],
      prereq: ["j7-pow"],
      next: ["j8-sqrt-mul"],
      curriculum: {
        domain: "數與量（N）",
        code: "N-8-1 / N-8-2",
        desc: "理解二次方根與最簡根式化簡，熟練同類方根的判斷與加減運算。"
      }
    },
    {
      id: "j8-sqrt-mul",
      zone: "calc",
      stage: "g8",
      stageLabel: "國中八年級（國二）",
      grade: "國二上",
      chapter: "第二章 平方根與根式運算",
      code: "八上・2-3",
      title: "根號乘除運算",
      shortDesc: "用色塊對照「外面乘除外、裡面乘除內」，練熟 √2 × √3 = √6、√3 × √3 = 3 與 4√3 × 2√3 = 24 防雷。",
      ready: true,
      tags: ["外乘外內乘內", "√3×√3=3", "根號除法"],
      prereq: ["j8-sqrt"],
      next: ["j8-sqrt-rat", "j8-pyth"],
      curriculum: {
        domain: "數與量（N）",
        code: "N-8-2",
        desc: "熟練二次方根的乘法與除法運算、根號分配律與乘除化簡。"
      }
    },
    {
      id: "j8-sqrt-rat",
      zone: "calc",
      stage: "g8",
      stageLabel: "國中八年級（國二）",
      grade: "國二上",
      chapter: "第二章 平方根與根式運算",
      code: "八上・2-4",
      title: "根號分母有理化",
      shortDesc: "循序漸進消滅分母根號：從單項分母（6 / √3 同乘 √3）進階到兩項加減分母（9 / (4 − √7) 套平方差）。",
      ready: true,
      tags: ["單項有理化", "平方差共軛項", "分母消根號"],
      prereq: ["j8-sqrt-mul", "j8-poly"],
      next: ["j8-quad"],
      curriculum: {
        domain: "數與量（N）",
        code: "N-8-2",
        desc: "能將分母含單項或兩項二次方根的分式有理化，並與根式加減結合化簡。"
      }
    },
    {
      id: "j8-pyth",
      zone: "solve",
      stage: "g8",
      stageLabel: "國中八年級（國二）",
      grade: "國二上",
      chapter: "第二章 畢氏定理",
      code: "八上・2-5",
      title: "畢氏定理、斜邊上的高與兩點距離",
      shortDesc: "清楚區分「求斜邊用相加」vs「求一股用相減」，背熟常用畢氏數並用面積法秒算斜邊上的高 ab÷c。",
      ready: true,
      tags: ["畢氏定理", "斜邊上的高", "雙解陷阱"],
      prereq: ["j8-sqrt-mul"],
      next: ["j9-circle", "j9-centers"],
      curriculum: {
        domain: "幾何（S）",
        code: "S-8-6",
        desc: "理解畢氏定理並熟練應用於直角三角形邊長、斜邊上的高與坐標平面兩點距離計算。"
      }
    },
    {
      id: "j8-factor",
      zone: "calc",
      stage: "g8",
      stageLabel: "國中八年級（國二）",
      grade: "國二上",
      chapter: "第三章 因式分解",
      code: "八上・3-2",
      title: "提公因式與十字交乘法實戰",
      shortDesc: "互動 SVG 大叉叉 ✕ 親手配湊頭尾拆解與正負號，徹底解決十字交乘卡關與提共同括號變號。",
      ready: true,
      tags: ["十字交乘法", "提公因式"],
      prereq: ["j8-poly"],
      next: ["j8-quad"],
      curriculum: {
        domain: "代數（A）",
        code: "A-8-4 / A-8-5",
        desc: "能熟練運用提公因式法、乘法公式法與十字交乘法進行二次多項式的因式分解。"
      }
    },
    {
      id: "j8-quad",
      zone: "calc",
      stage: "g8",
      stageLabel: "國中八年級（國二）",
      grade: "國二上",
      chapter: "第四章 一元二次方程式",
      code: "八上・4-2",
      title: "一元二次方程式：配方法與公式解",
      shortDesc: "一步步操作配方法「兩邊同加一半的平方」與開根號必寫 ±，並用判別式 b² − 4ac 即時防雷。",
      ready: true,
      tags: ["配方法", "公式解", "判別式"],
      prereq: ["j8-factor", "j8-sqrt", "j7-ineq"],
      next: ["j8-seq", "j9-quadfunc"],
      curriculum: {
        domain: "代數（A）",
        code: "A-8-6 / A-8-7",
        desc: "能以因式分解法、配方法與公式解求解一元二次方程式，並以判別式判斷根的性質。"
      }
    },
    {
      id: "j8-seq",
      zone: "solve",
      stage: "g8",
      stageLabel: "國中八年級（國二）",
      grade: "國二下",
      chapter: "第一章 數列與級數",
      code: "八下・1-2",
      title: "等差數列與等差級數",
      shortDesc: "用階梯間隔圖秒懂第 n 項是 a₁ + (n−1)d（只有 n−1 個間隔），再看倒扣對齊法推導級數求和公式 ÷ 2。",
      ready: true,
      tags: ["等差數列", "等差級數", "公差間隔"],
      prereq: ["j7-linear", "j8-quad"],
      next: [],
      curriculum: {
        domain: "數與量（N）",
        code: "N-8-3 / N-8-4",
        desc: "認識等差數列、等差中項與等差級數，並能熟練運用一般項與求和公式解決問題。"
      }
    },

    /* ==================== 九年級（國三）規劃單元 ==================== */
    {
      id: "j9-sim",
      zone: "solve",
      stage: "g9",
      stageLabel: "國中九年級（國三）",
      grade: "國三上",
      chapter: "第一章 相似形",
      code: "九上・1-3",
      title: "相似三角形與對應邊比例計算",
      shortDesc: "拉動 A 字型平行線徹底搞懂「底邊比看上：全」與「相似面積比＝邊長平方比（m² : n²）」。",
      ready: true,
      tags: ["A字型比例", "面積平方比", "相似性質"],
      prereq: ["j7-linear"],
      next: ["j9-circle"],
      curriculum: {
        domain: "幾何（S）",
        code: "S-9-1 / S-9-2",
        desc: "理解相似三角形判別性質、平行線截比例線段，及相似多邊形對應邊長比與面積平方比關係。"
      }
    },
    {
      id: "j9-circle",
      zone: "solve",
      stage: "g9",
      stageLabel: "國中九年級（國三）",
      grade: "國三上",
      chapter: "第二章 圓形",
      code: "九上・2-2",
      title: "圓心角、圓周角與切線段計算",
      shortDesc: "拖動圓盤弧度秒懂圓周角是圓心角一半、直徑對直角、內接四邊形對角互補，及弦心距與切線畢氏定理。",
      ready: true,
      tags: ["圓心角與圓周角", "弦心距", "切線性質"],
      prereq: ["j8-pyth", "j9-sim"],
      next: ["j9-centers"],
      curriculum: {
        domain: "幾何（S）",
        code: "S-9-5 / S-9-6 / S-9-7",
        desc: "理解圓心角、圓周角、圓內接四邊形對角互補、弦心距垂直平分弦及切線垂直半徑等性質並應用計算。"
      }
    },
    {
      id: "j9-centers",
      zone: "solve",
      stage: "g9",
      stageLabel: "國中九年級（國三）",
      grade: "國三上",
      chapter: "第三章 幾何與證明",
      code: "九上・3-2",
      title: "三角形的外心、內心與重心計算",
      shortDesc: "一鍵切換外心・內心・重心 SVG 對照公式，專攻直角三角形外接圓 R=c/2、內切圓 r=(a+b−c)/2 與重心 2:1。",
      ready: true,
      tags: ["外心 O", "內心 I", "重心 G"],
      prereq: ["j8-pyth", "j9-circle"],
      next: [],
      curriculum: {
        domain: "幾何（S）",
        code: "S-9-8 / S-9-9 / S-9-10",
        desc: "理解三角形外心、內心與重心的定義、位置與核心長度／角度／面積性質，並應用於幾何計算。"
      }
    },
    {
      id: "j9-quadfunc",
      zone: "calc",
      stage: "g9",
      stageLabel: "國中九年級（國三）",
      grade: "國三下",
      chapter: "第一章 二次函數",
      code: "九下・1-2",
      title: "二次函數配方法與最大最小值",
      shortDesc: "一步步將 y = ax² + bx + c 配方成 a(x − h)² + k（盯緊外面乘 a 扣回來），精準讀出頂點與最大／最小值。",
      ready: true,
      tags: ["二次函數配方", "頂點與極值"],
      prereq: ["j8-quad"],
      next: ["j9-stat"],
      curriculum: {
        domain: "函數（F）",
        code: "F-9-1 / F-9-2",
        desc: "能透過配方法將一般式化為頂點式，判斷二次函數開口方向、對稱軸、頂點坐標與最大最小值。"
      }
    },
    {
      id: "j9-stat",
      zone: "solve",
      stage: "g9",
      stageLabel: "國中九年級（國三）",
      grade: "國三下",
      chapter: "第二章 統計與機率",
      code: "九下・2-2",
      title: "統計四分位數、盒狀圖與機率",
      shortDesc: "切換不同筆數看 108 課綱 Q1/Q2/Q3 切割與盒狀圖 IQR，搭配兩顆骰子 6×6 機率點陣圖秒懂古典機率。",
      ready: true,
      tags: ["四分位數 IQR", "盒狀圖", "古典機率"],
      prereq: ["j7-ratio"],
      next: [],
      curriculum: {
        domain: "資料與不確定性（D）",
        code: "D-9-1 / D-9-2 / D-9-3",
        desc: "理解中位數、四分位數、四分位距與盒狀圖判讀，並能以表格與樹狀圖計算簡單古典機率。"
      }
    }
  ]
};

window.MATH_UNITS = window.MATH_UNITS || {};
