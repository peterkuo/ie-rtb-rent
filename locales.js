'use strict';

const messages = {
  en: {
    title: 'IE RTB Rent Cap Calc (2026)',
    skipToMain: 'Skip to calculator',
    appName: 'IE RTB Rent Cap 2026',
    appSub: 'Nationwide 2% / CPI Cap · 1+1 Upfront Limit · 90-Day Notice',
    langLabel: 'Language',
    offlineSave: 'Offline version',
    offlineTitle: 'Download standalone single-file HTML',
    about: 'About',
    close: 'Close',
    lawBadge: 'Ireland RTB 2026 (Eff. 1 Mar 2026 · Nationwide Lower of 2%/yr or CPI · HALF_UP Rounding · 90-Day Notice)',
    msNewRent: 'Max New Rent',
    msIncrease: 'Max Increase',
    msUpfront: '1+1 Upfront',
    inputsHeading: 'Tenancy & CPI Inputs (2026)',
    resetBtn: 'Reset',
    presetDublin: '€2,000 · CPI 2.5%',
    presetLowCpi: 'Low CPI 1.5%',
    presetTwoYear: '24 mo · Check',
    presetStudent: 'Student €1,200',
    lblCurrentRent: 'Current Monthly Rent (€)',
    hintCurrentRent: 'Current lawful monthly rent (1.00–100,000.00 EUR, ungrouped, up to 2 decimals).',
    lblCpi: 'Official CPI Inflation (%)',
    hintCpi: 'Annual or period CPI % (replaced HICP on 1 Mar 2026). Allowed cap is min(2%/yr pro-rata, CPI).',
    lblMonths: 'Months Since Last Set',
    hintMonths: 'Completed months since tenancy start or last review (12–120 months; 12 mo = 2.00% cap).',
    lblProposed: 'Proposed New Rent (€, optional)',
    hintProposed: 'Enter 0.00 to skip, or enter a proposed monthly rent to verify statutory compliance.',
    lblTenancyType: 'Tenancy Type (Upfront 1+1 Rule)',
    typeStandard: 'Standard Private (1+1 mo)',
    typeStudent: 'Student Accom (1 mo dep)',
    hintTenancyType: 'Standard tenancies cap upfront payment at 1 mo deposit + 1 mo advance; student accommodation makes advance rent optional.',
    saveToggle: 'Save in this browser',
    clearSaved: 'Clear saved data',
    confirmClear: 'Confirm clear?',
    cancelBtn: 'Cancel',
    resultsHeading: '2026 RTB Rent Cap & Upfront Estimate',
    copyBtn: 'Copy',
    csvBtn: 'Export CSV',
    shareBtn: 'Share',
    printBtn: 'Print A4',
    kpiNewRent: 'Max Legal New Rent',
    kpiIncrease: 'Max Monthly Increase',
    kpiAllowedPct: 'Allowed Increase Rate',
    kpiUpfront: 'Max Upfront (1+1)',
    breakdownHeading: 'Itemized 2026 Statutory Breakdown',
    rowCurrentRent: 'Current Monthly Rent',
    rowStatutoryCap: 'Statutory 2%/yr Pro-Rata Cap',
    rowAllowedPct: 'Effective Allowed Rate (min of Cap & CPI)',
    rowMaxIncrease: 'Max Monthly Increase (HALF_UP)',
    rowAnnualIncrease: 'Annualized Rent Increase (×12)',
    rowMaxNewRent: 'Maximum Legal New Monthly Rent',
    rowProposedStatus: 'Proposed Rent Check',
    rowMaxDeposit: 'Max Security Deposit (1 Month)',
    rowMaxAdvance: 'Max Rent in Advance (1 Month)',
    rowMaxCombined: 'Max Combined Upfront Limit',
    rowNoticeDays: 'Statutory Written Rent Review Notice',
    ruleCap2: '2%/yr statutory cap applies',
    ruleCpi: 'CPI inflation limits cap',
    proposedSkipped: 'Not checked (enter > €0.00)',
    proposedOk: 'Compliant with 2026 cap',
    proposedOver: 'Exceeds cap by',
    studentOptional: 'Optional (Student election)',
    noticeDaysVal: '90 clear calendar days',
    stCap2Ok: 'Nationwide 2%/yr statutory cap applies (CPI is at or above the pro-rata cap). Serve at least 90 days\' written notice.',
    stCpiOk: 'Lower CPI inflation rate limits this rent increase below the 2%/yr cap. Serve at least 90 days\' written notice.',
    stProposedOk: 'Proposed new rent is compliant with the 2026 Ireland RTB nationwide rent cap.',
    stProposedOver: 'Warning: Proposed new rent exceeds the 2026 statutory maximum by ',
    errInvalidInput: 'Check highlighted input — enter valid ungrouped EUR amounts, CPI % (0–100), and months (12–120).',
    sourcesHeading: 'Legal Basis (2026) & Scope Limits',
    caveatText: 'Estimates Ireland 2026 nationwide rent increase caps (effective 1 March 2026 under the Residential Tenancies (Miscellaneous Provisions) Act 2026) and RTB 1+1 upfront limits offline. Excludes statutory exemptions (e.g., substantial change or newly built first-lets) and does not replace official RTB Notice of Rent Review forms.',
    aboutBody: '100% offline Ireland 2026 RTB rent cap calculator implementing the post-March 1, 2026 nationwide lower-of-2%-or-CPI cap, HALF_UP euro-cent rounding, 1+1 month upfront limit, and 90-day written notice rule. Zero network tracking.',
    browserUpdates: 'Automatic online updates',
    checkUpdate: 'Check for updates',
    checking: 'Checking for updates…',
    latest: 'Already on the latest version.',
    updated: 'Updated — reload to use the new version.',
    updateFailed: 'Update check failed (offline).',
    fixedVersion: 'Standalone offline HTML snapshot (no automatic updates).',
    copied: 'Summary copied to clipboard.',
    shared: 'Clean app link copied to clipboard.',
    csvDone: 'CSV exported.',
    copyFailed: 'Clipboard blocked — copy manually below.',
    manualCopyLabel: 'Clipboard blocked — select and copy the text below:',
    undoNotice: 'Inputs updated.',
    undoBtn: 'Undo',
    conflictNotice: 'Saved data was modified in another tab.',
    reloadLatest: 'Reload latest',
    overwriteSaved: 'Overwrite saved',
    corruptNotice: 'Saved browser data is unreadable or corrupted.',
    recoverDefaults: 'Recover',
    clearCorruptOnly: 'Clear corrupt data only',
    resetInputsToo: 'Clear data & reset inputs',
    clearFailedNotice: 'Could not clear browser storage — retry below.',
    retryClear: 'Retry clear'
  },
  'zh-TW': {
    title: '愛爾蘭 RTB 全國漲租上限試算（2026）',
    skipToMain: '跳至試算表單',
    appName: '愛爾蘭 RTB 漲租上限 2026',
    appSub: '全國 2% / CPI 上限 · 1+1 押金預付 · 90 天通知',
    langLabel: '語言',
    offlineSave: '離線單檔版',
    offlineTitle: '下載可離線使用的單檔 HTML',
    about: '關於',
    close: '關閉',
    lawBadge: '愛爾蘭 RTB 2026（2026/03/01 起全國適用 · 年 2% 與 CPI 取低者 · HALF_UP 四捨五入 · 90 天通知）',
    msNewRent: '最高新租金',
    msIncrease: '最大月漲幅',
    msUpfront: '1+1 初期上限',
    inputsHeading: '租約與 CPI 通膨條件（2026）',
    resetBtn: '重設',
    presetDublin: '€2,000 · CPI 2.5%',
    presetLowCpi: '低通膨 CPI 1.5%',
    presetTwoYear: '24 個月 · 檢核',
    presetStudent: '學生宿舍 €1,200',
    lblCurrentRent: '目前月租金（€）',
    hintCurrentRent: '目前合法月租金（1.00–100,000.00 歐元，勿加千分位逗號，最多 2 位小數）。',
    lblCpi: '官方 CPI 通膨率（%）',
    hintCpi: '年度或期間 CPI 通膨率（2026/03/01 起取代 HICP）。上限取「年 2% 按比例」與「CPI」較低者。',
    lblMonths: '距上次調租月數',
    hintMonths: '自起租或上次調租至今完整月數（12–120 個月；12 個月法定上限 2.00%）。',
    lblProposed: '房東提案新租金（€，選填）',
    hintProposed: '輸入 0.00 表示略過；輸入大於 0 的金額可即時檢核是否超過法定上限。',
    lblTenancyType: '租約類型（1+1 初期付款規則）',
    typeStandard: '一般私宅（1+1 個月）',
    typeStudent: '學生宿舍（1 個月押金）',
    hintTenancyType: '一般私宅押金與預付租金各以 1 個月為限；學生宿舍押金上限 1 個月，預付租金由學生自願選擇。',
    saveToggle: '在此瀏覽器保存輸入',
    clearSaved: '清除已保存資料',
    confirmClear: '確定清除？',
    cancelBtn: '取消',
    resultsHeading: '2026 RTB 漲租上限與初期費用試算',
    copyBtn: '複製摘要',
    csvBtn: '匯出 CSV',
    shareBtn: '分享連結',
    printBtn: '列印 A4',
    kpiNewRent: '最高合法新月租',
    kpiIncrease: '每月最大漲幅',
    kpiAllowedPct: '法定允許漲幅',
    kpiUpfront: '初期上限（1+1）',
    breakdownHeading: '2026 法定試算明細',
    rowCurrentRent: '目前月租金',
    rowStatutoryCap: '法定年 2% 按比例上限',
    rowAllowedPct: '實際允許漲幅（上限與 CPI 取低）',
    rowMaxIncrease: '每月最大漲額（HALF_UP）',
    rowAnnualIncrease: '年化總增幅（×12 個月）',
    rowMaxNewRent: '最高合法新月租金',
    rowProposedStatus: '提案租金合規檢核',
    rowMaxDeposit: '最高押金上限（1 個月）',
    rowMaxAdvance: '最高預付租金（1 個月）',
    rowMaxCombined: '初期合計法定上限',
    rowNoticeDays: '法定書面漲租通知期',
    ruleCap2: '適用年 2% 法定上限',
    ruleCpi: '受較低 CPI 通膨限制',
    proposedSkipped: '未檢核（輸入 > €0.00）',
    proposedOk: '符合 2026 法定上限',
    proposedOver: '超過上限',
    studentOptional: '由學生自願選擇（無強制上限）',
    noticeDaysVal: '90 個完整日曆日',
    stCap2Ok: '適用全國年 2% 法定上限（CPI 高於或等於按比例上限）。漲租前須至少提前 90 天送達書面通知。',
    stCpiOk: '本次漲幅受較低的 CPI 通膨率限制（低於年 2% 上限）。漲租前須至少提前 90 天送達書面通知。',
    stProposedOk: '提案新租金符合 2026 愛爾蘭 RTB 全國漲租法定上限。',
    stProposedOver: '警告：提案新租金超過 2026 法定最高限額，超收 ',
    errInvalidInput: '請檢查標示欄位 — 請輸入不含千分位逗號的合法歐元金額、CPI（0–100%）與月數（12–120）。',
    sourcesHeading: '2026 法源依據與試算範圍',
    caveatText: '本工具依愛爾蘭《2026 年住宅租賃（雜項條文）法》（2026 年 3 月 1 日起全國生效）與 RTB 1+1 初期付款規定離線試算。不含法定豁免情境（如重大翻修或新建首次出租），亦不取代正式 RTB 漲租通知書。',
    aboutBody: '100% 離線運作的愛爾蘭 2026 RTB 漲租上限試算器，採用 2026/03/01 起全國「年 2% 與 CPI 取低者」規則、歐分 HALF_UP 四捨五入、1+1 初期押金預付限制與 90 天書面通知期，零網路追蹤。',
    browserUpdates: '線上自動更新',
    checkUpdate: '檢查更新',
    checking: '正在檢查更新…',
    latest: '已是最新版本。',
    updated: '已更新，重新整理即可使用新版。',
    updateFailed: '更新檢查失敗（目前離線）。',
    fixedVersion: '此為獨立離線 HTML 快照（不自動更新）。',
    copied: '試算摘要已複製。',
    shared: '乾淨網址已複製。',
    csvDone: '已匯出 CSV。',
    copyFailed: '剪貼簿受限，請於下方手動複製。',
    manualCopyLabel: '剪貼簿受限 — 請選取並複製以下內容：',
    undoNotice: '已套用新輸入。',
    undoBtn: '復原',
    conflictNotice: '其他分頁已變更已保存資料。',
    reloadLatest: '重新載入最新資料',
    overwriteSaved: '覆寫已保存資料',
    corruptNotice: '瀏覽器中保存的資料無法讀取或已損毀。',
    recoverDefaults: '還原',
    clearCorruptOnly: '僅清除損毀資料',
    resetInputsToo: '清除資料並重設輸入',
    clearFailedNotice: '無法清除瀏覽器資料，請重試。',
    retryClear: '重試清除'
  }
};


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-AU":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-CA":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-GB":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-NZ":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-SG":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-US":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"de-AT":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"de-CH":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-BE":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-CA":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-CH":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"es-MX":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Partilhar resultado","shareCopied":"Resultado e link copiados"},"pt-BR":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"nl-BE":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"tl":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();

if (typeof module === 'object' && module.exports) {
  module.exports = { messages };
}
