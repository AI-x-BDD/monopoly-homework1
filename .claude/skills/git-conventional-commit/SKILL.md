---
name: git-conventional-commit
description: 依 Conventional Commits 1.0.0，根據 Git 變更撰寫、檢查或修正 commit message。適用於準備提交、選擇 type 或 scope、標記破壞性變更，以及審查提交紀錄。
---

# 撰寫與檢查慣例式提交

> 驗證狀態：已初步驗證。

## 從變更決定訊息

1. 撰寫訊息時先確認此次提交包含哪些變更。在 Git 專案內用 `git diff --cached` 查看暫存內容。若暫存區為空，可依使用者指定的 diff 或變更說明擬稿，說明依據。審查既有提交時，查看該筆提交的訊息與 diff。只要求擬稿或審查時，直接回傳文字。
2. 依變更目的選 type。新增功能用 `feat`，修正錯誤用 `fix`。同一修正所附的回歸測試可放在該筆 `fix`。遇到兩個能獨立提交的目的，例如新增搜尋篩選條件和修正登入逾時錯誤，分別建議訊息。文件、測試、重構等可用專案採用的類型。先查專案提交指南或 commitlint 設定，再套用類型清單、字數或語言限制。[S1 規則 1–5、14 與 FAQ；S4、S5](references/sources.md)
3. 檢查舊呼叫端、指令或檔案格式是否仍可依原契約運作。例如移除公開欄位會影響既有呼叫端。若無法判斷該欄位是否公開，指出要確認的契約，再決定是否標記破壞性變更。任何 type 都可帶此標記。[S1 規則 11–13；S2](references/sources.md)

## 組成訊息

- 標題依序為 type、可選的 `(scope)`、可選的 `!`、半形冒號與空格、簡短具體的描述。scope 用代表受影響模組的名詞，例如 `fix(search): 清除篩選條件後重設頁碼`。全篇採專案一致的大小寫；檢核時，除破壞性變更 footer 的 token 外，規格本身不區分大小寫。[S1 規則 1–5、15](references/sources.md)
- 需要解釋原因或背景時，標題後空一行再寫 body，可分多段。需要 footer 時，與前一段空一行。每筆 footer 由 token、分隔符號及值組成，例如 `Refs: #42` 或 `Refs #42`。多字 token 用連字號，例如 `Reviewed-by`；值可跨行，直到下一個合法的 token 與分隔符號出現。只引用已有依據的議題、提交或人員。[S1 規則 6–10；S3](references/sources.md)
- 破壞性變更至少擇一標示：在冒號前加 `!`，或使用 `BREAKING CHANGE: 說明` footer。兩者可以並用。只使用 `!` 時，在標題描述實際破壞的契約。footer 的 `BREAKING-CHANGE` 也是合法 token，兩種拼法都須大寫。[S1 規則 11–13、16](references/sources.md)

```text
feat(api)!: 將搜尋結果改為分頁回應

BREAKING CHANGE: 搜尋端點原先回傳陣列，現在回傳含 items 與 nextCursor 的物件。呼叫端須改從 items 讀取結果。
```

## 審查與交付

逐筆核對訊息格式、type 是否符合變更、以及公開契約的相容性。審查時列出有問題的原句、理由與修正版，區分規格違反、專案額外限制及文字建議。若只提供訊息，僅就可觀察的格式給結論，指出哪些語意判斷需要 diff。規格允許自訂 type，省略 scope 或 body 也合法。[S1；S6](references/sources.md)

使用者詢問版本影響時，說明破壞性變更對應 MAJOR、相容的新功能對應 MINOR、相容的修正對應 PATCH。其他 type 本身沒有預設升版效果；實際版本依專案發版策略，尤其要確認 0.x 的處理方式。處理 revert 時沿用專案慣例，可用 `revert` 與引用原提交 SHA 的 footer。規格未指定 revert 的升版結果。[S1 FAQ；S2 規則 4、6–8](references/sources.md)

### 交付說明

- 只擬稿時交付建議訊息並標示依據；審查時依上述規則列出問題與修正版，不將擬稿記成已提交，也不因套用技能自動建立 commit。
- 已獲授權並完成提交時，從 Git 紀錄確認實際 SHA 與完整訊息，回報變更範圍、實際檢查結果及剩餘未提交變更。僅有本機提交時，不描述為已推送或已整合遠端。
- 專案要求 Review 時，將實際訊息（含 body 與 footer）及對應檢查記入指定位置；保留「未提交」與「已提交」的區別。可在回覆提供新提交的 SHA，不為回填該筆 SHA 反覆 amend 或新增提交。
