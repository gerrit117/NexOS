import test from 'node:test';
import assert from 'node:assert/strict';
import {readUnraid,supportedPool} from '../src/lib/unraid.ts';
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
test('Offer only complete supported groups for the ZFS check',()=>{
  const p={name:'tank',profile:'raidz1',width:4,groups:2,type:'luks:zfs',ids:Array.from({length:8},(_,k)=>String(k))};
  assert.ok(supportedPool(p));
  assert.ok(!supportedPool({...p,groups:1}));
  assert.ok(!supportedPool({...p,profile:'special'}));
  assert.ok(!supportedPool({...p,type:'btrfs'}));
});

import {location,templateLinks} from '../src/lib/templateLinks.ts';
test('Template paths only disclose share and known pool',async()=>{
  assert.deepEqual(location('/mnt/user/apps/private',[]),{share:'apps',pool:''});
  assert.deepEqual(location('/mnt/fast/VM storage/guest',['fast']),{share:'VM storage',pool:'fast'});
  for(const path of ['/mnt/user/','/mnt/fast','/mnt/user/../key','/mnt/user/apps/../../key','/mnt/user/$APP/data','/var/run','/mnt/disk1/x']){
    assert.equal(location(path,['fast']),undefined);
  }
  const dir='plugins/dockerMan/templates-user/';
  const result=await templateLinks([file(dir+'x.xml','<!DOCTYPE x>'),file(dir+'y.xml','<?xml-stylesheet href="remote"?>'),
    file(dir+'z.xml','<!ENTITY x>'),file('plugins/private.xml','')],[]);
  assert.equal(result.skipped,3);
  assert.deepEqual(result.links,[]);
});
