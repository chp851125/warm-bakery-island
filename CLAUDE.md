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

## 需求記錄（避免 /clear 後遺失）
- 使用者提出的新需求或意見，開工前先寫進下方進度清單並 merge 到 main
- 使用者說「繼續」時，做進度清單中第一個未打勾的 Step

## 第二版需求（使用者回饋，Step 13–18）
- 畫風基準：`minigames/kneading.ts` 的麵糰（有臉、腮紅、粗外框、圓潤），使用者喜歡，新插圖一律比照
- 選單只有文字不吸引人，要有圖片
- 遊戲與麵包要更多
- 控制麵粉速度與火山烘焙玩法重複（都是讓指針留在綠色區間），要換玩法
- 島上太空，要增加內容（建議：風車磨坊、莓果園、牛奶小站、碼頭小船、樹木花叢、飄動的雲與海浪）
- 要有其他島嶼
- 畫面上要有可愛角色／NPC

## 第三版需求（使用者回饋，Step 19–26）
- 要有開發模式，測試時不用慢慢升等
- 各功能點進去的清單改成卡片式風格
- 遊戲內捲軸不用瀏覽器原生樣式
- RWD：網頁本身不要出現捲軸
- 文字不可被反白選取
- 手機：點擊／操作時畫面不能往下滑動
- 小遊戲要更多：以簡單為主，穿插幾個困難的
- 內容太少、有點無聊：島上要增加功能與可做的事

## 第四版需求（使用者回饋，Step 27–28，優先於 Step 25–26）
- 島上太擠：島畫大一點
- 畫面有裁到邊，調整 RWD 尺寸
- 每個島的小遊戲與取得材料都不一樣，並要有查詢讓玩家知道該去哪個島玩

## 第五版需求（使用者回饋，Step 29–34）
- 開發模式要能在線上網頁使用（快速升級、賺錢以便測試）
- 取消離線自動販售（庫存要留給客人訂單）
- 打蛋接蛋黃：按下打蛋時，下面的碗也要停住
- 麵包加五星熟練度：同一種做越多次星數越高，星級越高售價越貴
- 每座島的形狀要明顯不同
- NPC 更多，且各島不同、符合該島主題
- 小遊戲、麵包等內容再增加，玩法要更多樣（避免換皮）

## 第六版需求（使用者回饋，Step 35–40）
- 字體太細、小，要更可愛（只用系統內建圓體字型堆疊，不引外部字型）
- 麵包卡片的星級：放卡片右側、直式排列，並讓玩家看出各星級差別、可賣多少錢、還差幾次升星；火山烤爐也要顯示星級
- 滑鼠按住拖曳也要能捲動清單（比照手機）
- 火山烤爐與麵包小舖要有分類篩選
- 彈窗固定頭尾：標題與底部按鈕（如小舖的販售按鈕）常駐，只有中間內容區捲動
- 粉鑽要有用途（目前只能拿不能花）
- 材料太少：加魔法元素（彩虹、星光等）
- 更多島嶼、水果、甜點、點心
- 小遊戲種類更多，混合各種可愛玩法
- 使用者問是否改用 React：目前不用（CLAUDE.md 規定原生 DOM），維持現狀，除非使用者明確要求改

## 第一版不做（第二版仍不做）
任務、成就、精靈系統、帳號與後端。第三版僅開放「客人訂單」與「圖鑑」。

## 目錄
`src/core`（狀態、存檔、工具）`src/scenes`（畫面）`src/minigames` `src/data` `src/ui`

## 核心模組
- `src/core/state.ts`：store API 為 `getState` / `setState` / `replaceState` / `subscribe`
- `src/core/save.ts`：`loadGame` / `saveGame` / `clearSave` / `exportCode` / `importCode`
- `src/core/economy.ts`（純函式）：`addCoins` / `addMaterial` / `addExp` / `startMiniGame` / `finishMiniGame` / `claimLevelRewards` / `unlockedBetween` / `isRecipeUnlocked` / `canCraft` / `startBaking` / `finishBaking` / `sell` / `sellAll` / `stockValue` / `fillOrders` / `orderReward` / `deliverOrder` / `buyDecoration`
- `src/data/`：`materials.ts` 材料、`recipes.ts` 配方與售價、`levels.ts` 等級經驗門檻、`minigames.ts` 小遊戲參數、`orders.ts` 訂單參數、`gemShop.ts` 粉鑽商店（魔法材料禮包、永久加成；魔法材料 `magic: true` 只能在粉鑽店買、不列入訂單；稀有裝飾在 decorations 設 `gems`）、`decorations.ts` 島嶼裝飾（圖在 `scenes/decorationArt.ts`）、`islands.ts` 島嶼（解鎖等級與島上角色）；小遊戲以 `island` 欄位歸屬島嶼，同一材料只在一座島
- `src/scenes/island.ts` 主畫面（各島地點清單 `SCENES`，其他島的底圖與插圖在 `islandArt.ts`）、`panels.ts` 各地點面板內容、`icons.ts` 選單插圖（新增材料／遊戲／配方要補圖示）、`npcs.ts` 島上角色與小舖客人（圖在 `npcArt.ts`、台詞與走動路線在 `data/npcs.ts`）；`src/ui/`：`hud.ts` 頂部資訊列、`modal.ts` 的 `openModal(title, render)` 共用彈窗、`dev.ts` 開發模式（網址帶 `?dev`，數量在 `data/dev.ts`）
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
- [x] Step 12 收尾（重新開始、手機觸控檢查、README）
- [x] Step 13 選單插圖（遊戲工坊、烤爐、小舖、倉庫的每一列都有 SVG 圖）
- [x] Step 14 麵粉遊戲改玩法（篩麵粉挑雜質：點掉混入的小石子與葉子，點到麵粉塊扣分）
- [x] Step 15 新增小遊戲、材料與麵包（打蛋接蛋黃、摘草莓翻翻牌；雞蛋、草莓；菠蘿麵包、可頌、草莓麵包、草莓蛋糕）
- [x] Step 16 可愛角色 NPC（島上走動、店面客人、點擊會說話）
- [x] Step 17 島上內容擴充（裝飾與動態：風車、樹木花叢、雲、海浪、小船碼頭）
- [x] Step 18 其他島嶼（碼頭搭船切換；建議先做農場島與莓果島，依等級解鎖）
- [x] Step 19 開發模式（網址加 `?dev` 開啟：升級、金幣／粉鑽／材料）
- [x] Step 20 版面與操作（網頁不出現捲軸的 RWD、自訂捲軸、禁止反白、手機不下滑）
- [x] Step 21 功能面板改卡片式
- [x] Step 22 新增簡單小遊戲 3 款（裝麵粉袋、敲可可果、雞蛋分籃）
- [x] Step 23 新增困難小遊戲 2 款（疊蛋糕塔、記憶擠花）
- [x] Step 24 客人訂單板（交付指定麵包換獎勵）
- [x] Step 27 島嶼放大、減少擁擠、修正裁邊
- [x] Step 28 各島專屬小遊戲與材料（新增可可島）、材料去哪找查詢面板
- [x] Step 25 麵包圖鑑與島嶼佈置（花金幣買裝飾）
- [x] Step 26 更多材料、麵包與等級
- [x] Step 29 取消離線自動販售、打蛋時碗停住、README 補開發模式用法
- [x] Step 30 麵包五星熟練度（製作次數升星、售價加成）
- [x] Step 31 各島不同島形
- [x] Step 32 各島主題 NPC（更多角色與台詞）
- [x] Step 33 新玩法小遊戲（烤爐叮叮鈴反應、巧克力河閃石頭躲避、數數小雞蛋、找不同草莓）
- [x] Step 34 更多材料與麵包（奶油材料、攪奶油小遊戲、奶油餅乾等 5 款新麵包）
- [x] Step 35 介面優化（圓體可愛字型、字放大、星級卡片右側直式含售價與升星次數、烤爐顯示星級、滑鼠拖曳捲動、彈窗固定頭尾、烤爐與小舖分類篩選）
- [x] Step 36 粉鑽用途（粉鑽商店：稀有裝飾、魔法加成等）與魔法材料（彩虹、星光、月光等）及魔法麵包
- [x] Step 37 新島嶼（繽紛果園島：蘋果、檸檬、蜜桃、3 款小遊戲、7 款水果甜點配方、果果狐與刺刺蝟）
- [x] Step 38 混合玩法小遊戲第一批（趕小鼠打地鼠、巧克力杯子找找、擠牛奶節拍、草莓照順序點）
- [x] Step 39 混合玩法小遊戲第二批（烤盤翻翻、蜂蜜迷宮〔困難〕、檸檬算數、倒蘋果汁）
- [ ] Step 40 其他建議項目（每日登入獎勵、音效開關、麵包熟練度總覽、幸運轉盤等，依使用者選擇）
