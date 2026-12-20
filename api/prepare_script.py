"""Generate a private Apps Script with a matching backend secret."""
from pathlib import Path
import json, secrets
from dotenv import dotenv_values, set_key
from .sheets import HEADERS, SHEET_ID

def prepare():
    sheet_id = dotenv_values('.env').get('GOOGLE_SHEET_ID') or SHEET_ID
    if not sheet_id:
        raise ValueError('Set GOOGLE_SHEET_ID in .env first')
    secret = dotenv_values('.env').get('SHEETS_TOKEN') or secrets.token_urlsafe(40)
    set_key('.env','SHEETS_TOKEN',secret)
    target = Path('private/ConnectSheet.gs')
    target.parent.mkdir(mode=0o700,parents=True,exist_ok=True)
    target.touch(mode=0o600)
    target.write_text('const HEADERS = '+json.dumps(HEADERS)+';\n'+
                      'const TOKEN = '+json.dumps(secret)+';\n'+
                      'const FILE_ID = '+json.dumps(sheet_id)+';\n'+"""
function doPost(e) {
  const reply = ok => ContentService.createTextOutput(JSON.stringify({ok:ok}))
    .setMimeType(ContentService.MimeType.JSON);
  const data = JSON.parse(e.postData.contents);
  if (data.token !== TOKEN || !Array.isArray(data.row) ||
      data.row.length !== HEADERS.length || !data.row.every(x => typeof x === 'string') ||
      !data.row[0]) return reply(false);
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = SpreadsheetApp.openById(FILE_ID).getSheets().find(s => s.getSheetId() === 0);
    if (!sheet) return reply(false);
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
    const headers = sheet.getRange(1,1,1,HEADERS.length).getValues()[0];
    if (!headers.every((x,i) => x === HEADERS[i])) return reply(false);
    const ids = sheet.getRange(1,1,sheet.getLastRow(),1).getValues();
    if (!ids.some(r => r[0] === data.row[0])) {
      const row = data.row.map(x => /^[=+@-]/.test(x) ? "'" + x : x);
      sheet.getRange(sheet.getLastRow()+1,1,1,row.length).setNumberFormat('@').setValues([row]);
      SpreadsheetApp.flush();
    }
    return reply(true);
  } finally {
    lock.releaseLock();
  }
}
""")
if __name__ == '__main__':
    prepare()
