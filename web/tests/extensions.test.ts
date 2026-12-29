import test from 'node:test';
import assert from 'node:assert/strict';
import { extensionRows, type Extension } from '../src/lib/extensions.ts';

const docker: Extension = {name:'docker', title:'Docker', version:'0.1.0', apiVersion:1,
  permissions:[], message:'', state:'deaktiviert'};
const pkg = {name:'docker', installed:'1.0', candidate:'1.1', depends:'systemd', update:true};

test('Paket- und Erweiterungsversion bleiben beim Zusammenführen getrennt', () => {
  const rows = extensionRows([docker],[pkg]);
  assert.equal(rows.length,1);
  assert.equal(rows[0].plugin?.state,'deaktiviert');
  assert.equal(rows[0].pkg?.installed,'1.0');
  assert.equal(rows[0].plugin?.version,'0.1.0');
  assert.ok(rows[0].update);
});

test('Katalog unterscheidet verfügbare, unbekannte und manuell installierte Erweiterungen', () => {
  const rows = extensionRows([docker],[{...pkg,name:'beta',installed:'',update:false},{...pkg,name:'alpha'}]);
  assert.deepEqual(rows.map(row=>[row.name,row.installed]),[['alpha',true],['beta',false],['docker',true]]);
  assert.equal(rows[0].plugin,undefined);
  assert.equal(rows[2].pkg,undefined);
});
