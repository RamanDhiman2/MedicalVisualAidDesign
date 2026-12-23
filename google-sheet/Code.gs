// Saves website enquiries into this Google Sheet and emails an alert for each one.
// After any change: Save, run testEmail once and Allow, then
// Deploy > Manage deployments > edit > New version > Deploy.
const ALERT_EMAIL = "dhimanraman1122@gmail.com";
const HEADERS = ["Date", "Topic", "Name", "WhatsApp", "State", "City", "Page"];

function testEmail() {
  sendAlert({ topic: "Test", name: "Test alert", phone: "9999999999", state: "Punjab", city: "Mohali" });
}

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
    // The lead is already saved, so a failed email must not report it as lost.
    try { sendAlert(p); } catch (err) { console.error(err); }
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

function sendAlert(p) {
  MailApp.sendEmail(ALERT_EMAIL, "New website lead: " + clean(p.name) + ", " + clean(p.city), [
    "Name: " + clean(p.name),
    "WhatsApp: " + p.phone,
    "Needs: " + clean(p.topic),
    "Place: " + clean(p.city) + ", " + clean(p.state),
    "",
    "Reply on WhatsApp: https://wa.me/91" + p.phone,
  ].join("\n"));
}

// The form is public, so text that starts like a formula is stored as plain text.
function clean(v) {
  const s = String(v || "").replace(/\s+/g, " ").trim().slice(0, 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
