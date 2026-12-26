import test from 'node:test';
import assert from 'node:assert/strict';
import {arrange,blank,compareCards,insertAt,automatic,type Layout} from '../plugins/docker/board.ts';

test('Ordner und Container behalten eine eindeutige Reihenfolge',()=>{
  assert.deepEqual(insertAt(['a','b','c'],'a',2),['b','c','a']);
  const d:Layout={revision:2,folders:[],cards:{a:{...blank(),alias:'App 2',pinned:true,favorite:true,tags:['LAN']},b:{...blank(),alias:'App 10'}}};
  assert.ok(compareCards(d,'a','b')<0);
  arrange(d,'a','Cloud',['b','c'],1);
  assert.deepEqual(['a','b','c'].sort((a,b)=>compareCards(d,a,b)),['b','a','c']);
  assert.deepEqual(d.cards.a,{alias:'App 2',folder:'Cloud',tags:['LAN'],icon:'',rank:2,pinned:true,favorite:true});
  arrange(d,'a','',[],0);
  assert.equal(d.cards.a.folder,'');
  assert.equal(d.cards.a.rank,1);
});
test('Zuweisung über den Image-Namen funktioniert mit Registry, Tags und Digest',()=>{
  assert.equal(automatic('ghcr.io/immich-app/immich-server:v1@sha256:a'),'📷');
  assert.equal(automatic('linuxserver/qbittorrent:latest'),'⬇️');
  assert.equal(automatic('example.test/unbekannt'),undefined);
});
