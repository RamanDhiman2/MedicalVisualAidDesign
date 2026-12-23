// Saves website enquiries into this Google Sheet.
// Sheet > Extensions > Apps Script: paste this, then Deploy > New deployment > Web app
// (Execute as: Me, Who has access: Anyone). Put the /exec link in CONFIG.leadSheet in index.html.
const HEADERS = ["Date", "Topic", "Name", "WhatsApp", "State", "City", "Page"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const p = e.parameter;
    if (!/^[6-9][0-9]{9}$/.test(p.phone || "")) return reply({ ok: false });
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName("Leads") || ss.insertSheet("Leads");
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
    sheet.appendRow([new Date()].concat([p.topic, p.name, p.phone, p.state, p.city, p.page].map(clean)));
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

// The form is public, so text that starts like a formula is stored as plain text.
function clean(v) {
  const s = String(v || "").trim().slice(0, 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
