# 來源與章節

S1 為指定首頁，其餘為首頁正文直接引用的文章。表中列出對應的實務判斷。

| 代號 | 文章 | 定位與用途 |
| --- | --- | --- |
| S1 | [Introduction](https://trunkbaseddevelopment.com/) | Elaboration, Claims and Caveats：單一主幹、整合頻率、團隊規模與分支例外。 |
| S2 | [Committing straight to the trunk](https://trunkbaseddevelopment.com/committing-straight-to-the-trunk/) | 開頭與 Challenges：直接提交的前提、整合前建置、主幹失敗的處理。 |
| S3 | [Short-Lived Feature Branches](https://trunkbaseddevelopment.com/short-lived-feature-branches/) | 開頭與 Merge directionality：分支壽命、審查等待、同步與合併方向。 |
| S4 | [Continuous Code Review](https://trunkbaseddevelopment.com/continuous-review/) | The high bar today：優先審查，縮短整合等待。 |
| S5 | [Continuous Integration](https://trunkbaseddevelopment.com/continuous-integration/) | 建置與回饋：檢查整合到主幹後的結果。 |
| S6 | [Continuous Delivery](https://trunkbaseddevelopment.com/continuous-delivery/) | 主幹維持可交付狀態與實際發布的關係。 |
| S7 | [Feature Flags](https://trunkbaseddevelopment.com/feature-flags/) | 未完成功能的曝光控制與開關生命週期。 |
| S8 | [Branch by Abstraction](https://trunkbaseddevelopment.com/branch-by-abstraction/) | Software example、Not a panacea：平行實作、切換、清理與舊 API 限制。 |
| S9 | [Release from trunk](https://trunkbaseddevelopment.com/release-from-trunk/) | 主幹發布、向前修復，必要時從過去版本切分支。 |
| S10 | [Concurrent development of consecutive releases](https://trunkbaseddevelopment.com/concurrent-development-of-consecutive-releases/) | Flags, abstractions, and pipelines：驗證預計發布的功能組合。 |
| S11 | [Branch for release](https://trunkbaseddevelopment.com/branch-for-release/) | Late creation of release branches、Fix production bugs on Trunk：舊版修補方向、雙邊驗證與無法在主幹重現的例外。 |

Git 查核步驟、結果回報格式與CSV 匯出案例是本技能的實作設計。首頁的每日整合目標與 S3 提出的兩天風險指標，分別用於觀察團隊整合頻率及單一分支壽命。
