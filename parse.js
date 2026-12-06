// CSV helpers for the published Google Sheet. Works in the browser and in Node (for tests).
(function (root) {
  // RFC 4180-style parser: quoted fields, "" escapes, commas and newlines inside quotes.
  function parseCSV(text) {
    const rows = [];
    let row = [], field = '', inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQuotes) {
        if (c === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; }
          else inQuotes = false;
        } else field += c;
      } else if (c === '"') inQuotes = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(field); rows.push(row); row = []; field = '';
      } else field += c;
    }
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    return rows;
  }

  // First row = headers (lowercased, trimmed). Rows with every cell blank are dropped.
  function toRecords(rows) {
    if (!rows.length) return [];
    const keys = rows[0].map(h => h.trim().toLowerCase());
    return rows.slice(1)
      .filter(r => r.some(v => v.trim() !== ''))
      .map(r => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? '').trim()])));
  }

  // Sheets checkboxes export TRUE/FALSE; treat any other non-empty mark (x, yes, ✓) as done.
  function asBool(v) {
    const s = String(v ?? '').trim().toLowerCase();
    return s !== '' && s !== 'false' && s !== 'no' && s !== '0';
  }

  const api = { parseCSV, toRecords, asBool };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SheetCSV = api;
})(this);
