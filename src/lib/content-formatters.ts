import type { DesignConfig } from '../types/design';

type ContentConfig = DesignConfig['content'];

/** Escape special WiFi QR chars: ; , " \ */
function escapeWifi(s: string): string {
  return s.replace(/[;,\\"]/g, (c) => `\\${c}`);
}

function formatUrl(fields: ContentConfig['fields']): string {
  const raw = String(fields['url'] ?? '').trim();
  if (!raw) return '';
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(raw)) return raw;
  return `https://${raw}`;
}

function formatWifi(fields: ContentConfig['fields']): string {
  const ssid = escapeWifi(String(fields['ssid'] ?? ''));
  const password = escapeWifi(String(fields['password'] ?? ''));
  const security = String(fields['security'] ?? 'WPA');
  const hidden = fields['hidden'] === 'true' ? 'true' : 'false';
  return `WIFI:T:${security};S:${ssid};P:${password};H:${hidden};;`;
}

/** vCard 3.0 line folding at 75 chars per RFC 2426 */
function foldLine(line: string): string {
  if (line.length <= 75) return line;
  const chunks: string[] = [];
  let pos = 0;
  while (pos < line.length) {
    if (pos === 0) {
      chunks.push(line.slice(0, 75));
      pos = 75;
    } else {
      chunks.push(' ' + line.slice(pos, pos + 74));
      pos += 74;
    }
  }
  return chunks.join('\r\n');
}

function hasNonAscii(s: string): boolean {
  return /[^\x00-\x7F]/.test(s);
}

function vcardField(name: string, value: string, charset = false): string {
  if (!value) return '';
  const prefix = charset && hasNonAscii(value) ? `${name};CHARSET=UTF-8:${value}` : `${name}:${value}`;
  return foldLine(prefix) + '\r\n';
}

function formatVCard(fields: ContentConfig['fields']): string {
  const firstName = String(fields['firstName'] ?? '');
  const lastName = String(fields['lastName'] ?? '');
  const org = String(fields['org'] ?? '');
  const note = String(fields['note'] ?? '');
  const url = String(fields['url'] ?? '');

  const phones = Array.isArray(fields['phones']) ? fields['phones'] : (fields['phones'] ? [String(fields['phones'])] : []);
  const emails = Array.isArray(fields['emails']) ? fields['emails'] : (fields['emails'] ? [String(fields['emails'])] : []);

  const street = String(fields['street'] ?? '');
  const city = String(fields['city'] ?? '');
  const state = String(fields['state'] ?? '');
  const zip = String(fields['zip'] ?? '');
  const country = String(fields['country'] ?? '');

  let vcard = 'BEGIN:VCARD\r\nVERSION:3.0\r\n';
  vcard += vcardField('N', `${lastName};${firstName};;;`, hasNonAscii(firstName + lastName));
  vcard += vcardField('FN', `${firstName} ${lastName}`.trim(), hasNonAscii(firstName + lastName));
  if (org) vcard += vcardField('ORG', org, hasNonAscii(org));

  phones.forEach((p) => {
    const [type, number] = p.includes('|') ? p.split('|', 2) : ['CELL', p];
    if (number) vcard += foldLine(`TEL;TYPE=${type}:${number}`) + '\r\n';
  });

  emails.forEach((e) => {
    if (e) vcard += foldLine(`EMAIL:${e}`) + '\r\n';
  });

  if (url) vcard += vcardField('URL', url);

  const addrParts = [street, city, state, zip, country];
  if (addrParts.some(Boolean)) {
    vcard += foldLine(`ADR;TYPE=HOME:;;${street};${city};${state};${zip};${country}`) + '\r\n';
  }

  if (note) vcard += vcardField('NOTE', note, hasNonAscii(note));
  vcard += 'END:VCARD';
  return vcard;
}

function formatEmail(fields: ContentConfig['fields']): string {
  const address = String(fields['address'] ?? '');
  const subject = encodeURIComponent(String(fields['subject'] ?? ''));
  const body = encodeURIComponent(String(fields['body'] ?? ''));
  let result = `mailto:${address}`;
  const params: string[] = [];
  if (subject) params.push(`subject=${subject}`);
  if (body) params.push(`body=${body}`);
  if (params.length) result += `?${params.join('&')}`;
  return result;
}

function formatSms(fields: ContentConfig['fields']): string {
  const phone = String(fields['phone'] ?? '');
  const message = encodeURIComponent(String(fields['message'] ?? ''));
  return `smsto:${phone}:${message}`;
}

function formatGeo(fields: ContentConfig['fields']): string {
  const lat = String(fields['lat'] ?? '0');
  const lng = String(fields['lng'] ?? '0');
  return `geo:${lat},${lng}`;
}

export function formatContent(content: ContentConfig): string {
  switch (content.type) {
    case 'url':
      return formatUrl(content.fields);
    case 'wifi':
      return formatWifi(content.fields);
    case 'vcard':
      return formatVCard(content.fields);
    case 'email':
      return formatEmail(content.fields);
    case 'sms':
      return formatSms(content.fields);
    case 'geo':
      return formatGeo(content.fields);
  }
}
