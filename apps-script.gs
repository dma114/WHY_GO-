/** @OnlyCurrentDoc */
// 收集訪客姓名，並依登記順序發邀請函票號（0001–9999）
// 1. 開一個新的 Google 試算表 → 擴充功能 → Apps Script，貼上這段程式
// 2. 部署 → 新增部署作業 → 類型選「網頁應用程式」
//    執行身分：我；誰可以存取：所有人 → 部署，複製網址
// 3. 把網址貼到 index.html 的 CONFIG.submitUrl
// 第 1 列是標題，之後每一列是一位登記者，A 欄就是他的票號。
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);               // 同時有很多人登記時，排隊依序發號，不會重複
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sh.getLastRow() === 0) sh.appendRow(['票號', '時間', '姓名', '裝置']);
    const no = Math.min(sh.getLastRow(), 9999);   // 第 1 位登記者 = 0001
    const p = e.parameter;
    sh.appendRow(["'" + Utilities.formatString('%04d', no), new Date(), p.name, p.ua]);
    SpreadsheetApp.flush();
    return ContentService.createTextOutput(JSON.stringify({ no: no }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
