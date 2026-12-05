# 暖暖烘焙島

仿童年網頁遊戲風格的原創烘焙經營養成遊戲（小遊戲為主、經營為輔）。純前端靜態網站，部署在 GitHub Pages。
不得使用任何既有遊戲的名稱、角色、美術或文字。

## 核心循環
花金幣開小遊戲 → 得到材料 → 火山控溫烘焙 → 麵包成品 → 販售換金幣 → 升級解鎖。

## 技術
- Vite + TypeScript（strict），不用框架，原生 DOM + CSS + SVG
- 部署：GitHub Actions → GitHub Pages，路徑 `/warm-bakery-island/`（vite.config.ts 的 base）
- 平台：桌面與手機瀏覽器；輸入使用 Pointer Events（滑鼠＋觸控）＋鍵盤

## Git 流程
- main 是線上版本，禁止直接在 main 修改
- 每個 Step 開新分支：`feat/stepN-簡短英文`（修 bug 用 `fix/`，雜務用 `chore/`）
- 你負責：開分支、commit、push、用 gh 開 PR（含標題與說明）、merge 到 main、刪除遠端與本地功能分支（使用者已長期授權，直接做完，不用詢問或等使用者提醒；merge 前確認 CI 通過）
- commit 格式：`類型: 中文簡述`（feat / fix / chore / docs）
- 每個 Step 完成：更新本檔進度清單打勾 → commit → push → 開 PR → merge → 刪除功能分支 → 切回 main 並 pull

## 省 token 守則
- 先讀本檔，只讀完成任務所需的檔案，不掃描整個專案
- 小範圍編輯，不整檔重寫、不重貼整檔內容
- 不做 prompt 以外的功能，不主動重構，不新增額外文件
- 一次只做一個 Step；完成後回報不超過 5 行

## 專案規則
- UI 文字一律繁體中文（台灣）
- 美術：原創手繪可愛風，只用 SVG／CSS，不引用外部圖片與外部字型
- 色票：背景 #fff3dc、深棕 #5a3418／#7a4a2b、奶油黃 #f7c873、橘 #f0a95b、珊瑚 #e87d5a、淺綠 #bfe3a8；元件粗外框（約 3px）、大圓角
- 不使用 cookie。localStorage 只用單一 key `warm-bakery-island-save`，每次覆蓋存檔、不累積，內含 `version` 欄位
- 必須有「重新開始」按鈕：清除存檔並重置進度，需二次確認
- 數值（價格、產量、經驗、小遊戲參數）集中放 `src/data/`，不寫死在邏輯裡
- 材料、配方、等級各至少 3 筆，不為假資料多花 token
- 不引入第三方套件，除非 prompt 明確要求
- 小遊戲共通介面：`start(config)` 結束時回傳 `{ success: boolean, score: number }`；成功獎勵 ×1.5，失敗仍有基本收穫；開啟需花金幣
- 粉鑽（稀有貨幣）只靠升級里程碑取得，不做付費

## 第一版不做
農場島等其他島嶼、任務、成就、精靈系統、帳號與後端。

## 目錄
`src/core`（狀態、存檔、工具）`src/scenes`（畫面）`src/minigames` `src/data` `src/ui`

## 核心模組
- `src/core/state.ts`：store API 為 `getState` / `setState` / `replaceState` / `subscribe`
- `src/core/save.ts`：`loadGame` / `readSavedAt` / `saveGame` / `clearSave` / `exportCode` / `importCode`
- `src/core/economy.ts`（純函式）：`addCoins` / `addMaterial` / `addExp` / `startMiniGame` / `finishMiniGame` / `claimLevelRewards` / `unlockedBetween` / `isRecipeUnlocked` / `canCraft` / `startBaking` / `finishBaking` / `sell` / `sellAll` / `sellOffline` / `stockValue`
- `src/data/`：`materials.ts` 材料、`recipes.ts` 配方與售價、`levels.ts` 等級經驗門檻、`minigames.ts` 小遊戲參數、`shop.ts` 離線販售參數
- `src/scenes/island.ts` 主畫面（島上地點清單 `SPOTS`）、`panels.ts` 各地點面板內容；`src/ui/`：`hud.ts` 頂部資訊列、`modal.ts` 的 `openModal(title, render)` 共用彈窗、`offline.ts` 離線販售結算
- `src/minigames/`：`types.ts` 介面（`start({ root, signal })`）、`index.ts` 已實作清單 `MINIGAME_MODULES`、`runner.ts` 扣款→遊玩→發獎→結算（`playMiniGame` 小遊戲、`playBaking` 烘焙，`baking.ts` 不列入清單）；新增小遊戲只需加模組並登記
- 新增狀態欄位時：更新 `createDefaultState` 與 `normalizeState`；只新增欄位不用升 `CURRENT_VERSION`，改欄位意義或刪欄位才升版並寫 `migrate`

## 進度清單
- [x] Step 1 專案初始化與 GitHub Pages 部署
- [x] Step 2 存檔系統（localStorage、version、清除存檔、匯出／匯入）
- [x] Step 3 核心資料與狀態（金幣、材料、配方、等級）
- [x] Step 4 基本島主畫面與 UI 框架（手繪可愛風、響應式、觸控）
- [x] Step 5 小遊戲框架 + 揉麵糰
- [x] Step 6 控制麵粉速度
- [x] Step 7 接巧克力球
- [x] Step 8 火山控溫烘焙
- [x] Step 9 販售與店面
- [x] Step 10 升級、解鎖與粉鑽
- [x] Step 11 離線累積（店面離線自動販售庫存，有上限）
- [ ] Step 12 收尾（重新開始、手機觸控檢查、README）
