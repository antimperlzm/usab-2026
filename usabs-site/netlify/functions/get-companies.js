// Reads data/companies.csv from the repo and returns it as a JSON array.
// Each item has the CSV headers as keys: Order, Name, Role, Sector, Country,
// Antitrust, Ethics, IsraelTies, MilitaryTies, Labour, OtherNotes, Sources.
const fs = require('fs');
const path = require('path');

function findCsv() {
  const candidates = [
    path.join(process.cwd(), 'data', 'companies.csv'),
    path.join(process.env.LAMBDA_TASK_ROOT || '', 'data', 'companies.csv'),
    path.join(__dirname, '..', '..', 'data', 'companies.csv'),
    path.join(__dirname, 'data', 'companies.csv')
  ];
  return candidates.find((p) => p && fs.existsSync(p));
}

// Small CSV parser: handles quoted fields, commas and line breaks inside quotes,
// doubled quotes ("") and a leading BOM.
function parseCsv(text) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else { inQuotes = false; }
      } else { field += ch; }
    } else if (ch === '"') { inQuotes = true; }
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else { field += ch; }
  }
  row.push(field);
  if (row.some((v) => v !== '')) rows.push(row);
  return rows;
}

exports.handler = async () => {
  try {
    const file = findCsv();
    if (!file) throw new Error('companies.csv not found');
    const rows = parseCsv(fs.readFileSync(file, 'utf8'));
    const headers = rows.shift().map((h) => h.trim());
    const data = rows.map((r) =>
      Object.fromEntries(headers.map((h, i) => [h, (r[i] || '').trim()]))
    );
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=300'
      },
      body: JSON.stringify(data)
    };
  } catch (err) {
    console.error(err);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Could not load companies' })
    };
  }
};
