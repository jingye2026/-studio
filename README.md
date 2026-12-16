# 數畫筆記｜國中數學手繪互動圖解

純靜態前端（HTML / CSS / Vanilla JS + SVG）打造的**國中三個年級（七／八／九年級）計算核心互動教學網站**，免建置工具、免後端伺服器、無 API Key，直接雙擊 `index.html` 即可預覽，也能免費部署到 **GitHub Pages**。

## 目前已上線的 22 個國中數學核心互動單元（國一～國三全覆蓋！）

### 📘 七年級（國一｜9 節）
1. **正負數加減乘除與去括號**（`unit.html?u=j7-neg`）
2. **負數的乘方與括號陷阱**（`unit.html?u=j7-pow`）
3. **四則運算：結合律與分配律**（`unit.html?u=j7-ops`）
4. **最大公因數與最小公倍數**（`unit.html?u=j7-gcd`）
5. **一元一次方程式：移項與去分母**（`unit.html?u=j7-linear`）
6. **怎麼設 x：應用題列式破關**（`unit.html?u=j7-setx`）
7. **一元一次不等式與乘除負數變向**（`unit.html?u=j7-ineq`）
8. **解二元一次聯立方程式**（`unit.html?u=j7-sys`）
9. **比、比例式、連比與正反比**（`unit.html?u=j7-ratio`）

### 📗 八年級（國二｜8 節）
10. **乘法公式與多項式加減乘除**（`unit.html?u=j8-poly`）
11. **根式化簡與根號加減**（`unit.html?u=j8-sqrt`）
12. **根號乘除運算**（`unit.html?u=j8-sqrt-mul`）
13. **根號分母有理化**（`unit.html?u=j8-sqrt-rat`）
14. **畢氏定理、斜邊上的高與兩點距離**（`unit.html?u=j8-pyth`）
15. **提公因式與十字交乘法實戰**（`unit.html?u=j8-factor`）
16. **一元二次方程式：配方法與公式解**（`unit.html?u=j8-quad`）
17. **等差數列與等差級數**（`unit.html?u=j8-seq`）

### 📙 九年級（國三｜5 節）
18. **相似三角形與對應邊比例計算**（`unit.html?u=j9-sim`）
19. **圓心角、圓周角與切線段計算**（`unit.html?u=j9-circle`）
20. **三角形的外心、內心與重心計算**（`unit.html?u=j9-centers`）
21. **二次函數配方法與最大最小值**（`unit.html?u=j9-quadfunc`）
22. **統計四分位數、盒狀圖與機率**（`unit.html?u=j9-stat`）

> 每個單元皆內建「視覺動手做實驗室 ＋ 原理口訣 ＋ 即時批改挑戰 ＋ 歷屆國中會考原題／段考類題專屬踩雷剖析」。

## 如何免費上架到 GitHub Pages？

1. 在 GitHub 建立一個 **Public（公開）** Repository（例如 `math-illustration`）。
2. 把本資料夾內的所有檔案上傳到該 Repository 的 `main` 分支。
3. 到 Repository 的 **Settings → Pages**：
   - **Source** 選 `Deploy from a branch`
   - **Branch** 選 `main`、資料夾選 `/ (root)`，按 **Save**。
4. 等待約 1～2 分鐘，就能透過 `https://你的帳號.github.io/math-illustration/` 免費使用！
