// Tests für die Hilfsfunktionen der Docker-Oberfläche. Lauf: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { MASK, clampPercent, formatBytes, formatPercent, maskEnv, portText, stateInfo } from '../plugins/docker/format.ts';

const OFFEN = false;
const offen = (name: string, value: string) => ({ name, value, secret: OFFEN });

test('Größen werden mit deutschem Komma und Binäreinheiten angezeigt', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(1023), '1023 B');
  assert.equal(formatBytes(1536), '1,5 KiB');
  assert.equal(formatBytes(5 * 1024 ** 3), '5 GiB');
  assert.equal(formatBytes(-1), '–');
  assert.equal(formatBytes(NaN), '–');
  assert.equal(formatBytes(null), '–');
});

test('Prozentangaben und Balkenbreite', () => {
  assert.equal(formatPercent(12.34), '12,3 %');
  assert.equal(formatPercent(undefined), '–');
  assert.equal(clampPercent(250), 100);
  assert.equal(clampPercent(-3), 0);
  assert.equal(clampPercent(NaN), 0);
});

test('Zustände haben deutsche Bezeichnungen', () => {
  assert.deepEqual(stateInfo('running'), { label: 'Läuft', tone: 'ok' });
  assert.deepEqual(stateInfo('exited'), { label: 'Beendet', tone: 'muted' });
  assert.deepEqual(stateInfo('dead'), { label: 'Defekt', tone: 'bad' });
  assert.equal(stateInfo('').label, 'Unbekannt');
});

test('Ports', () => {
  assert.equal(portText({ privatePort: 80, type: 'tcp' }), '80/tcp');
  assert.equal(portText({ ip: '0.0.0.0', privatePort: 80, publicPort: 8080, type: 'tcp' }), '0.0.0.0:8080 → 80/tcp');
});

test('Geheimnisse in Umgebungsvariablen werden nie angezeigt', () => {
  for (const name of ['PASSWORD', 'DB_PASSWD', 'API_TOKEN', 'MY_KEY', 'client_secret', 'AWS_SECRET_ACCESS_KEY', 'AUTH_HEADER', 'PRIVATE_DATA']) {
    const e = maskEnv(name + '=geheim123');
    assert.equal(e.secret, true, name);
    assert.equal(e.value, MASK, name);
    assert.ok(!JSON.stringify(e).includes('geheim123'), name);
  }
  const schema = 'postgres' + '://';
  const url = maskEnv('DATABASE_URL=' + schema + 'nutzer:geheim123@db:5432/app');
  assert.equal(url.secret, true);
  assert.equal(url.value, MASK);
  assert.ok(!JSON.stringify(url).includes('geheim123'));
});

test('Unverdächtige Variablen bleiben lesbar', () => {
  assert.deepEqual(maskEnv('PATH=/usr/bin:/bin'), offen('PATH', '/usr/bin:/bin'));
  assert.deepEqual(maskEnv('TZ=Europe/Berlin'), offen('TZ', 'Europe/Berlin'));
  assert.deepEqual(maskEnv('URL=https://example.org/pfad'), offen('URL', 'https://example.org/pfad'));
});

test('Sonderfälle: leerer Wert, kein Gleichheitszeichen, Gleichheitszeichen im Wert', () => {
  assert.deepEqual(maskEnv('PASSWORD' + '='), { ...offen('PASSWORD', ''), secret: !OFFEN });
  assert.deepEqual(maskEnv('LEER'), offen('LEER', ''));
  assert.deepEqual(maskEnv('OPTS=a=b=c'), offen('OPTS', 'a=b=c'));
});
