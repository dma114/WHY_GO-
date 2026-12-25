// 《歪果 Why Go?》專屬邀請函票號：依登記順序發號 0001–9999，同一個信箱永遠拿到同一個號碼
// 安裝方式請看 README「依序編號」或 Claude 給的步驟。
function doGet(e) {
  const p = e.parameter || {};
  const email = String(p.email || '').trim().toLowerCase();
  const name = String(p.name || '').trim();
  if (!email) return out({ error: 'no email' });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);               // 很多人同時登記時排隊，號碼不會重複
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sh.getLastRow() === 0) sh.appendRow(['票號', '信箱', '姓名', '第一次登記時間', '最後登記時間', '登記次數']);
    const last = sh.getLastRow();
    if (last > 1) {
      const rows = sh.getRange(2, 1, last - 1, 6).getValues();
      for (let i = 0; i < rows.length; i++) {
        if (String(rows[i][1]).trim().toLowerCase() === email) {   // 這個信箱登記過 → 沿用原號碼
          sh.getRange(i + 2, 5, 1, 2).setValues([[new Date(), (Number(rows[i][5]) || 1) + 1]]);
          return out({ no: String(rows[i][0]).replace(/^'/, '').padStart(4, '0'), again: true });
        }
      }
    }
    const no = Utilities.formatString('%04d', Math.min(last, 9999));   // 第 1 位 = 0001
    sh.appendRow(["'" + no, email, name, new Date(), new Date(), 1]);
    SpreadsheetApp.flush();
    return out({ no: no });
  } finally {
    lock.releaseLock();
  }
}
function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
// 在編輯器按「執行」測試用：跑完試算表會多一列 test@example.com，確認沒問題後把那列刪掉
function test() {
  Logger.log(doGet({ parameter: { name: '測試', email: 'test@example.com' } }).getContent());
}
