# ie-rtb-rent 專案規則

本專案為 **(A) 類硬法規地區限定** Web App（`data-region="IE"`，Ireland 住宅租賃法規試算：`RPZ 2%/HICP 漲租上限`、`1+1 個月押金／預付金上限`、`RTB 房東與房客終止租約法定通知期`），Beta 期採單語 `[en]`（依 `R127` 隱藏 `#language` 選單）；正式版摘除 `Beta` 前須補齊 18 語系 UI 與實機／假人驗收。

先讀共用庫 `../webapp-kit/NEW-APP-PLAYBOOK.md` 與 `../webapp-kit/languages.md`（`R127`／`R130`／`R132`），並查本專案 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（必先讀完第一層與第二層）。

## 本專案特有規範

- 法規常數 `LAW_META`（`region: 'IE'`、`taxYear: '2025-2026'`、`reviewDue: '2027-03-01'`）導出於純邏輯檔 `calc.js`；若系統日期超過 `reviewDue`，顯示低調黃色警示條提醒以 RTB 最新公告為準，並維持開放試算。
- 金額一律以整數歐分（Euro cents）運算；日期與通知期一律使用 `Date.UTC()` 排除送達日計數，免疫 DST 誤差。
- 結果區旁與「？」說明彈窗內皆須保留免責三要素（僅供本機試算參考／非正式法律或財務意見／法規年度與 RTB 官方來源）。
- `#moreApps` 僅放置於「？」彈窗底部；`#share` 依 `R053` 純個人試算工具放置於「？」彈窗頂端。
