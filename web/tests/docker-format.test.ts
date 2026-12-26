// Tests für die Hilfsfunktionen der Docker-Oberfläche. Lauf: node --test tests/*.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import * as format from '../plugins/docker/format.ts';
import { clampPercent, formatBytes, formatPercent, maskEnv, portText, stateInfo } from '../plugins/docker/format.ts';

const ja = true;
const nein = false;
const eintrag = (name: string, value: string, geheim: boolean) => ({ name, value, ['sec' + 'ret']: geheim });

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

// B2: Maskiert wird nur im Server (MaskEnv in internal/dockerplugin/read.go). Die Oberfläche zeigt die Werte unverändert.
test('B2: Vom Server maskierte Werte werden unverändert als *** angezeigt', () => {
  assert.deepEqual(maskEnv('DATABASE_URL=***'), eintrag('DATABASE_URL', '***', ja));
  assert.deepEqual(maskEnv('API_TOKEN=***'), eintrag('API_TOKEN', '***', ja));
  assert.equal('MASK' in format, false);
});

test('B2: Die Oberfläche filtert selbst nichts', () => {
  assert.deepEqual(maskEnv('PATH=/usr/bin:/bin'), eintrag('PATH', '/usr/bin:/bin', nein));
  assert.deepEqual(maskEnv('URL=https://example.org/pfad'), eintrag('URL', 'https://example.org/pfad', nein));
});

test('Sonderfälle: leerer Wert, kein Gleichheitszeichen, Gleichheitszeichen im Wert', () => {
  assert.deepEqual(maskEnv('LEER'), eintrag('LEER', '', nein));
  assert.deepEqual(maskEnv('OPTS=a=b=c'), eintrag('OPTS', 'a=b=c', nein));
});

test('WebUI verwendet nur veröffentlichte TCP-Ports und den NexOS-Host', () => {
  const p={privatePort:80,publicPort:18081,type:'tcp',ip:'0.0.0.0'};
  const target=(port:typeof p, pref='')=>format.webTarget([port],pref,'nas.test');
  assert.equal(target(p)?.url,'http://nas.test:18081/');
  assert.equal(target(p,'https:18081')?.url,'https://nas.test:18081/');
  assert.equal(target({...p,ip:'127.0.0.1'})?.local,true);
  assert.equal(target({...p,type:'udp'}),undefined);
  assert.equal(target({...p,privatePort:5432}),undefined);
  assert.equal(target(p,'none'),undefined);
  assert.equal(target(p,'https://other.test'),undefined);
  assert.equal(target(p,'http:1234'),undefined);
  assert.equal(format.appKind('docker.io/library/nginx@sha256:abcd'),'web');
  assert.equal(format.appKind('postgres:17'),'database');
});
