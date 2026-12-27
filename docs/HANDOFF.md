# ie-rtb-rent 接手紀錄

## 基本資訊與發布狀態

- **地區與分類**：`(A)` 類硬法規地區限定 Web App（`data-region="IE"`，Ireland）
- **目前版本**：`v001 · Beta`（`version.js` = `v001`，頁首純文字 `v001 · Beta by TaiOne`）
- **語系政策**：依 `R127` Beta 期採單語 `[en]`，`<header>` 與「？」內皆隱藏 `#language` 選單；摘除 `Beta` 轉正前須補齊全 18 語系 UI 與過 [PERSONA-QA.md](../../webapp-kit/docs/PERSONA-QA.md)。
- **法規常數**：`calc.js` 導出 `LAW_META`（`region: 'IE'`, `taxYear: '2025-2026'`, `effectiveFrom: '2025-07-01'`, `reviewDue: '2027-03-01'`, `authority: 'Residential Tenancies Board (RTB) Ireland'`, `officialUrl: 'https://www.rtb.ie'`）。系統日期超過 `reviewDue` 時顯示低調黃色警示條 `#lawReviewBanner` 並保持開放試算（`R130`）。
- **發布狀態**：已完成本機 `git commit` 與 Local `catalog.mjs` 登記，**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依 `R181` 與 GH 單線解耦規範，本對話不執行 `gh repo create` 或 `git push`）。

## 硬防線與評審團 2.1 驗收紀錄（2026-12-27）

- **`node tools/prepare-preview.mjs`**：`Preview v001`，`offline.html` 與來源 100% 同步。
- **`node --test tools/verify.mjs`**：20/20 全數通過（含 RPZ 線性 2%/HICP 上限、1+1 押金／預付金規則、`Date.UTC()` 排除送達日 RTB 通知期、18 語 `directory-names.json`、`LAW_META.reviewDue`、`offline.html` 白名單與 SW 一致性）。
- **`stability-lint.mjs ie-rtb-rent --strict`**：0 error / 0 warning。
- **`stability-smoke.mjs ie-rtb-rent`**：8/8 關全綠。
- **獨立唯讀「評審團 2.1」最終分數**：**`94 / 100`**（第 2 輪複驗通過；零 P0、零 P1；`R105`、`R110`、`R099`、`R053`、`R127`、`R130`、`R132`、`R203` 全數 Pass）。
  - 桌機 `1280×800`：Rent `shRatio=1.00`、`headerHeight=44px`；Notice `shRatio=1.00`、`headerHeight=44px`。
  - 手機 `390×844`：Rent `shRatio=1.48`、`scrollWidth=390`、`headerHeight=44px`；Notice `shRatio=1.56`、`scrollWidth=390`、`headerHeight=44px`。

## 公開目錄 18 語系一句話自然簡介草稿（R040）

- `en`: Calculate Ireland RTB RPZ 2%/HICP rent caps, 1+1 month deposit limits, and landlord/tenant notice dates offline.
- `zh-TW`: 離線試算愛爾蘭 RTB 租賃壓力區 2%/HICP 漲租上限、1+1 個月押金預付限制與退租通知期。
- `zh-CN`: 离线试算爱尔兰 RTB 租赁压力区 2%/HICP 涨租上限、1+1 个月押金预付限制与退租通知期。
- `ja`: アイルランドRTBのRPZ家賃上限（年2%/HICP）、敷金・前払い1+1か月上限、退去通知期間をオフラインで試算。
- `ko`: 아일랜드 RTB RPZ 연 2%/HICP 임대료 상한, 보증금·선불 1+1개월 제한 및 계약 해지 통지 기간을 오프라인 계산합니다.
- `es`: Calcula sin conexión el tope RPZ 2%/IPCA, el límite de fianza 1+1 meses y los plazos de preaviso RTB en Irlanda.
- `pt`: Calcule offline o teto RPZ de 2%/IHPC, o limite de caução 1+1 mês e os prazos de aviso prévio da RTB na Irlanda.
- `fr`: Calculez hors ligne le plafond de loyer RPZ 2%/IPCH, la limite de dépôt 1+1 mois et les préavis RTB en Irlande.
- `de`: Berechnen Sie Irlands RPZ-Mietdeckel (2 %/HVPI), das 1+1-Monats-Kautionslimit und RTB-Kündigungsfristen offline.
- `it`: Calcola offline il tetto RPZ 2%/IPCA, il limite deposito 1+1 mesi e i termini di preavviso RTB in Irlanda.
- `ru`: Офлайн-расчёт лимита аренды RPZ 2%/ГИПЦ, ограничения залога 1+1 мес. и сроков уведомления RTB в Ирландии.
- `tr`: İrlanda RTB RPZ %2/TÜFE kira artış tavanını, 1+1 ay depozito sınırını ve tahliye bildirim sürelerini çevrimdışı hesaplayın.
- `ar`: احسب دون اتصال سقف إيجار RPZ 2%/التضخم وحد الوديعة 1+1 شهر ومهل إشعارات RTB في أيرلندا.
- `hi`: आयरलैंड RTB RPZ 2%/HICP किराया सीमा, 1+1 माह जमा नियम और नोटिस अवधि ऑफ़लाइन गणना करें।
- `bn`: আয়ারল্যান্ড RTB RPZ ২%/HICP ভাড়া সীমা, ১+১ মাসের জামানত ও নোটিশের সময়সীমা অফলাইনে হিসাব করুন।
- `id`: Hitung batas sewa RPZ 2%/HICP, aturan deposit 1+1 bulan, dan masa pemberitahuan RTB Irlandia secara luring.
- `vi`: Tính ngoại tuyến trần tăng giá thuê RPZ 2%/HICP, giới hạn cọc 1+1 tháng và thời hạn báo trước RTB tại Ireland.
- `th`: คำนวณเพดานค่าเช่า RPZ 2%/HICP กฎมัดจำ+ล่วงหน้า 1+1 เดือน และระยะเวลาแจ้งล่วงหน้า RTB ไอร์แลนด์แบบออฟไลน์

## 待辦與後續維護提醒（Beta → 正式版）

- 摘除 `Beta` 轉正式版前：補齊 18 語系 `locales.js` UI 翻譯（含把 `app.js` 少數殘留英文標籤移入 `locales.js`）、合併 `#proposedRentInput`/`#proposedRentDirect` 單一輸入框，並依 `PERSONA-QA.md` 執行假人驗貨。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T14:46:51.164Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ie-rtb-rent（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ie-rtb-rent/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ie-rtb-rent --sync --queue` 投遞至 `webApps` 待合批收錄。
