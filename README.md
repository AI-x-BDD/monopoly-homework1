# 軟體開發技能集

## 關於這個 repo

這個 repo 收錄三個軟體開發技能，協助釐清需求、撰寫能反映變更目的的 commit message，以及把大改動拆成能逐步驗證並整合到主幹的小步驟。Claude Code 與 Codex 可以各自從對應的目錄使用這些技能。

## 小小島主

給國小一、二年級孩子玩的單機走格子遊戲。可以跟電腦控制的熊熊對戰，也可以按棋盤中央的「換玩法」，讓 2～4 人在同一台裝置輪流玩。每人從 24 枚金幣出發，在 24 格棋盤上擲骰子、買地、付租金，八回合後比較金幣和土地的總分。

下載 repo 後，用瀏覽器開啟 [game/index.html](game/index.html) 就能玩。遊戲在裝置上執行，可以離線遊玩。

數學小挑戰會在買地、付租金或抽驚喜卡時偶爾出現，每局最多三題。可以直接看答案，或在「怎麼玩」關閉。

開發時可在 repo 根目錄用 `node --test game/rules.test.js game/practice.test.js` 執行測試。

## 結構說明

| 路徑 | 內容 |
|---|---|
| `.claude/skills/` | Claude Code 格式的 skills |
| `.agents/skills/` | Codex／.agents 格式的 skills |
| `VERSION` | template 版本 |

> 以上路徑是《AI x BDD》課程平台抓取與展示 skills 的固定位置，請勿更名、搬移或刪除。

## 道館作業

道館名稱：<道館名稱>

1. 依《AI x BDD》課程平台道館頁列出的題目與完成條件，確認所需的 skills 都已就位。
2. 錄製一支 3 分鐘內的 demo 影片，呈現 skill 的實際執行過程。
3. 在課程平台的道館頁貼上本 repo 連結與影片連結，完成繳交。

## Skills 與設計想法

### `double-diamond-principle`｜雙鑽石

- **用途**：根據使用者的操作與回饋界定問題，再比較解法並用小規模試驗驗證。
- **使用時機**：有功能點子、問題成因還不明確，或需要比較多種設計方案時。
- **設計想法**：從手上已有的證據選擇適合的階段開始，優先驗證最可能改變決策的假設。
- **驗證狀態**：已初步驗證。

### `git-conventional-commit`｜慣例式提交

- **用途**：依 Conventional Commits 1.0.0 撰寫、檢查或修正 commit message。
- **使用時機**：準備提交、審查既有提交，或判斷是否需要標示破壞性變更時。
- **設計想法**：先查看實際差異與專案慣例，再決定訊息的 type、scope 和描述，讓讀者能從提交紀錄理解這次變更。
- **驗證狀態**：已初步驗證。

### `trunk-based-development`｜主幹式開發

- **用途**：將工作拆成可獨立驗證的變更，並依專案規則頻繁整合到共享主幹。
- **使用時機**：規劃跨多天的功能、選擇直接提交或短期 PR，或處理主幹建置失敗時。
- **設計想法**：每一步先定義可觀察的結果與驗證方式，整合後再確認共享主幹上對應提交的 CI 結果。
- **驗證狀態**：已初步驗證。

## 交流

這些 skills 歡迎直接取用，或依你的專案調整。如果有使用上的問題或改進建議，歡迎開 issue 與我討論。

---

## 官方宣告（以下區塊請保留）

本 repo 為[水球軟體學院](https://world.waterballsa.tw)《AI x BDD：規格驅動全自動化開發術》課程的學員產出，用於公告課程中道館作業的展示，並依[官方 Template](https://github.com/AI-x-BDD/aixbdd-skill-homework-template) 建立。

《AI x BDD：規格驅動全自動化開發術》課程四大特色：

1. **【軟工方法論＋結果導向】**
   只談 AI coding 不談軟工方法論，是不學無術！課程中強調結果導向的開發方法：只要訂好驗收標準，就可以 One-Shot 開發到位！
2. **【最完整的 SDD 概念與實作】**
   市面上最完整的 SDD 課程，一次教你 Skills、SDD、TDD、BDD 的知識與實踐，輕鬆實踐高效可靠全自動開發。
3. **【企業級實戰導入】**
   用企業級實踐導入高規格，不只學會工具，更知道如何舉一反三完全客製化企業專案需求。
4. **【課程教學方式與物超所值】**
   這是一堂理論、實務跟實戰三者兼具的 SDD 線上課程，用工作坊級別的學習體驗，不是只是教概念，而是直接帶著做！

[了解更多課程內容說明](https://waterballs.tw/Ghl6O)

## 開源專案：AI x BDD

水球老師把這套 AI x BDD 的方法論做成開源 pipeline skill：把產品迭代寫成 Gherkin，再一路帶到 RED → GREEN → REFACTOR。

覺得有幫助，歡迎給它一顆 Star：

[![Star Waterball-Software-Academy/aixbdd](https://img.shields.io/github/stars/Waterball-Software-Academy/aixbdd?style=social)](https://github.com/Waterball-Software-Academy/aixbdd)

## 相關問題洽詢管道

1. [水球軟體學院 LINE 官方帳號](https://lin.ee/STIsOLZ)
2. 客服信箱：[support@waterballsa.tw](mailto:support@waterballsa.tw)
3. [水球軟體學院（社群）Discord](https://discord.gg/Ymjz7NmZXn)

---

© 2026 水球球特務有限公司版權所有，侵害必究。
