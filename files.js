// Henter ren tekst ut av filer, uten at noe forlater enheten. Støtter Word (.docx), OpenDocument (.odt), .txt og .md.
const MAX_FILE = 20e6;
async function unzip(buf, wanted) {
  const v = new DataView(buf), u = new Uint8Array(buf);
  let e = buf.byteLength - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('ikke en zip-fil');
  let p = v.getUint32(e + 16, true);
  for (let n = v.getUint16(e + 10, true); n > 0; n--) {
    const len = v.getUint16(p + 28, true), name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + len));
    if (name === wanted) {
      const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), at = v.getUint32(p + 42, true);
      const start = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), data = u.slice(start, start + size);
      if (method === 0) return new TextDecoder().decode(data);
      return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    }
    p += 46 + len + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  throw new Error('fant ikke teksten');
}
function wordText(xml) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  return [...doc.getElementsByTagName('w:p')].map(p => [...p.getElementsByTagName('*')]
    // Tekstbokser ligger dobbelt i filen, og avsnitt kan ligge inni hverandre. Hver bit skal bare med én gang.
    .filter(n => { let q = n.parentNode; while (q && q.nodeName !== 'w:p') { if (q.nodeName === 'mc:Fallback') return false; q = q.parentNode; } return q === p; })
    .map(n => n.nodeName === 'w:t' ? n.textContent : n.nodeName === 'w:tab' || n.nodeName === 'w:br' ? ' ' : '').join('')).join('\n');
}
const odtText = xml => [...new DOMParser().parseFromString(xml, 'application/xml').querySelectorAll('*')].filter(n => n.nodeName === 'text:p' || n.nodeName === 'text:h').map(n => n.textContent).join('\n');
const tidy = t => t.replace(/\r/g, '').replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();

// Eldre tekstfiler fra Windows er ikke UTF-8. Uten dette blir æ, ø og å ødelagt.
async function decode(file) {
  const u = new Uint8Array(await file.arrayBuffer());
  if (u[0] === 0xff && u[1] === 0xfe) return new TextDecoder('utf-16le').decode(u);
  if (u[0] === 0xfe && u[1] === 0xff) return new TextDecoder('utf-16be').decode(u);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(u); } catch { return new TextDecoder('windows-1252').decode(u); }
}

// Gir { text } eller { error } med en setning brukeren kan gjøre noe med.
async function readText(file) {
  const ext = (file.name.match(/\.([^.]+)$/) || [])[1] || '', kind = ext.toLowerCase();
  if (kind === 'pdf') return { error: 'PDF virker ikke her ennå. Åpne filen, kopier teksten og lim den inn.' };
  if (!['docx', 'odt', 'txt', 'md', 'markdown'].includes(kind)) return { error: 'Denne filtypen virker ikke. Kopier teksten og lim den inn.' };
  if (file.size > MAX_FILE) return { error: 'Filen er for stor. Kopier en del av teksten og lim den inn.' };
  try {
    const text = tidy(kind === 'docx' ? wordText(await unzip(await file.arrayBuffer(), 'word/document.xml')) : kind === 'odt' ? odtText(await unzip(await file.arrayBuffer(), 'content.xml')) : await decode(file));
    return text ? { text } : { error: 'Fant ingen tekst i filen.' };
  } catch { return { error: 'Klarte ikke å lese filen. Kopier teksten og lim den inn.' }; }
}
