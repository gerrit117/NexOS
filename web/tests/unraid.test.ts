import test from 'node:test';
import assert from 'node:assert/strict';
import {readUnraid} from '../src/lib/unraid.ts';
function file(path:string,body:string){
  return {webkitRelativePath:'config/'+path,size:body.length,text:async()=>body};
}
const pool=file('pools/data.cfg','diskFsType="luks:zfs"\r\ndiskFsWidth=4\ndiskFsGroups=2\ndiskId="a"\ndiskId.1="b"\ndiskIdSlot.1="-"\nsecret=private');
test('Unraid extracts selected fields only',async()=>{
  const data=await readUnraid([pool,file('shares/apps.cfg','shareUseCache="only"\nshareCachePool="cache"'),
    file('docker.cfg','DOCKER_APP_CONFIG_PATH="/mnt/user/apps/private"'),
    file('domain.cfg','DOMAINDIR="/mnt/user/vms"'),
    {...file('keys/private',''),text:async()=>{throw Error('unexpected read')}}]);
  assert.deepEqual(data.pools[0].ids,['a','b']);
  assert.equal(data.pools[0].width,4);
  assert.equal(data.shares[0].primary,'cache');
  assert.equal(data.appdata,'apps');
  assert.equal(data.vm,'vms');
  assert.ok(!JSON.stringify(data).includes('private'));
});
test('Unraid rejects ambiguous sources',async()=>{
  await assert.rejects(readUnraid([pool,pool]));
  await assert.rejects(readUnraid([file('pools/data.cfg','diskId=a\ndiskId=b')]));
  await assert.rejects(readUnraid([{...pool,size:65537}]));
  await assert.rejects(readUnraid([file('disk.cfg','')]));
});
